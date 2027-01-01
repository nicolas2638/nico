"""Advanced local PDF operations. Native PDFium edits and explicit raster fallback."""
from __future__ import annotations
import ctypes, io, csv, re
from pathlib import Path
import pypdfium2 as pdfium
import pypdfium2_raw as raw
from PIL import Image, ImageOps
from pypdf import PdfReader, PdfWriter, Transformation
from pypdf.annotations import Link
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase.pdfmetrics import stringWidth
from advanced_pdf import valid_box, render_page, paint

FONTS=('Helvetica','Helvetica-Bold','Helvetica-Oblique','Helvetica-BoldOblique','Times-Roman','Times-Bold','Times-Italic','Courier','Courier-Bold')


def native_box(page,box):
    if page.get_rotation()!=0: raise ValueError('Remets la page à 0° pour l’édition des objets.')
    l,b,r,t=page.get_bbox(); a,c,d,e=valid_box(box)
    return l+a*(r-l),b+(1-e)*(t-b),l+d*(r-l),b+(1-c)*(t-b)


def intersect(a,b):
    return max(a[0],b[0])<min(a[2],b[2]) and max(a[1],b[1])<min(a[3],b[3])


def hit(page,box,kind,textpage=None):
    zone=native_box(page,box)
    objects=[o for o in page.get_objects(filter=[kind],max_depth=1,textpage=textpage) if intersect(o.get_bounds(),zone)]
    if len(objects)!=1: raise ValueError('Sélectionne un seul objet, même une partie de celui-ci. Si le texte est scanné, utilise OCR ou Reconstruire la zone.')
    return objects[0]


def text_at(data,index,box):
    with pdfium.PdfDocument(data) as doc:
        page=doc[index]; textpage=page.get_textpage()
        try: return hit(page,box,raw.FPDF_PAGEOBJ_TEXT,textpage).extract()
        finally: textpage.close();page.close()


def _buffer(text):
    b=text.encode('utf-16-le')+b'\0\0';return (ctypes.c_ushort*(len(b)//2)).from_buffer_copy(b)


def _save_doc(doc):
    out=io.BytesIO();doc.save(out,flags=raw.FPDF_NO_INCREMENTAL);return out.getvalue()


def _native_edit(data,index,box,text,font=None,size=None,color=None,dx=0.,dy=0.):
    if len(text)>4000 or '\n' in text or '\r' in text: raise ValueError('Un objet texte est une ligne (max. 4000 caractères). Pour les paragraphes utilise Reconstruction.')
    with pdfium.PdfDocument(data) as doc:
        page=doc[index]; tp=page.get_textpage()
        try:
            obj=hit(page,box,raw.FPDF_PAGEOBJ_TEXT,tp); original=obj.extract(); old=obj.get_bounds(); matrix=obj.get_matrix(); original_size=obj.get_font_size()
        finally: tp.close()
        try:
            if not text:
                page.remove_obj(obj);obj.close()
            elif font is not None:
                if font not in FONTS or size is None or not 4<=size<=200:raise ValueError('Police ou taille non valide.')
                handle=raw.FPDFPageObj_NewTextObj(doc,font.encode(),size)
                if not handle:raise ValueError('Police non disponible.')
                new=pdfium.PdfObject(handle,pdf=doc)
                if not raw.FPDFText_SetText(new,_buffer(text)):new.close();raise ValueError('Texte incompatible avec la police.')
                new.set_matrix(matrix);page.insert_obj(new);page.remove_obj(obj);obj.close();obj=new
            elif not raw.FPDFText_SetText(obj,_buffer(text)):raise ValueError('Police d’origine incompatible.')
            if text:
                if font is None and size is not None and 4<=size<=200:
                    factor=size/original_size; raw.FPDFPageObj_Transform(obj,factor,0,0,factor,old[0]*(1-factor),old[1]*(1-factor))
                if font is None and size is None and not dx and not dy:
                    nb=obj.get_bounds();width=nb[2]-nb[0];old_width=old[2]-old[0]
                    if width>old_width+1 and old_width>0:
                        factor=old_width/width
                        if factor<0.5:raise ValueError('Texte trop long pour le bloc. Choisis une autre taille ou une zone plus grande.')
                        raw.FPDFPageObj_Transform(obj,factor,0,0,1,old[0]*(1-factor),0)
                if color:
                    rgb=tuple(bytes.fromhex(color.lstrip('#')));raw.FPDFPageObj_SetFillColor(obj,*rgb,255)
                # PDF coordinates: positive user Y means upward; move in points.
                if dx or dy:raw.FPDFPageObj_Transform(obj,1,0,0,1,dx,dy)
                l,b,r,t=page.get_bbox();a,c,d,e=obj.get_bounds()
                if a<l-1 or c<b-1 or d>r+1 or e>t+1:raise ValueError('Le texte dépasserait la page. Réduis la taille ou déplace-le.')
            page.gen_content()
        finally:page.close()
        result=_save_doc(doc)
    # Verify the edited text is actually extractible, not a visual overlay.
    if text:
        with pdfium.PdfDocument(result) as checked:
            p=checked[index];t=p.get_textpage()
            try:
                if not any(o.extract()==text for o in p.get_objects(filter=[raw.FPDF_PAGEOBJ_TEXT],max_depth=1,textpage=t)):raise ValueError('Écriture non fidèle avec cette police; essaie une autre police.')
            finally:t.close();p.close()
    return result


def find_text(data,query):
    if not query.strip():raise ValueError('Saisis un texte à rechercher.')
    reader=PdfReader(io.BytesIO(data)); out=[]
    for i,p in enumerate(reader.pages):
        n=(p.extract_text() or '').count(query)
        if n:out.append((i,n))
    return out


def replace_all(data,find,replacement,indices=None):
    if not find or '\n' in find or '\n' in replacement or len(find)>500 or len(replacement)>500:raise ValueError('Recherche et remplacement sur une ligne (500 caractères maximum).')
    if find==replacement:return data,0,0
    # One transaction over all native top-level objects, no rasterization or cross-object matching.
    changed=0;skipped=0;checks=[]
    with pdfium.PdfDocument(data) as doc:
        for i in (range(len(doc)) if indices is None else indices):
            p=doc[i]; t=p.get_textpage(); plans=[]
            try:
                for obj in p.get_objects(filter=[raw.FPDF_PAGEOBJ_TEXT],max_depth=1,textpage=t):
                    old=obj.extract();n=old.count(find)
                    if n:plans.append((obj,old,old.replace(find,replacement),n,obj.get_bounds()))
            finally:t.close()
            try:
                local=0
                for obj,old,new,n,bounds in plans:
                    if not new:
                        p.remove_obj(obj);obj.close();changed+=n;local+=n;continue
                    if not raw.FPDFText_SetText(obj,_buffer(new)):
                        skipped+=n;continue
                    nb=obj.get_bounds();w=nb[2]-nb[0];ow=bounds[2]-bounds[0]
                    # Keep position and fit the original horizontal allocation when possible.
                    if w>ow+1 and w>0:
                        factor=ow/w
                        if factor<0.5:
                            raw.FPDFText_SetText(obj,_buffer(old));skipped+=n;continue
                        raw.FPDFPageObj_Transform(obj,factor,0,0,1,bounds[0]*(1-factor),0)
                    checks.append((i,new));changed+=n;local+=n
                if local:p.gen_content()
            finally:p.close()
        if not changed:return data,0,skipped
        result=_save_doc(doc)
    with pdfium.PdfDocument(result) as check:
        by_page={}
        for i,expected in checks:by_page.setdefault(i,[]).append(expected)
        for i,expected in by_page.items():
            p=check[i];t=p.get_textpage()
            try:
                actual=[o.extract() for o in p.get_objects(filter=[raw.FPDF_PAGEOBJ_TEXT],max_depth=1,textpage=t)]
                if any(s not in actual for s in expected):raise ValueError('Police incompatible : aucun remplacement n’a été enregistré. Essaie une police différente sur le bloc concerné.')
            finally:t.close();p.close()
    return result,changed,skipped


def _replace_page(data,index,fresh):
    # Retain all other pages as PDF vectors. Imported page assembly may affect document-level features.
    original=PdfReader(io.BytesIO(data));one=PdfReader(io.BytesIO(fresh));out=PdfWriter()
    for i in range(len(original.pages)):out.append(one if i==index else original,pages=[0 if i==index else i],import_outline=False)
    b=io.BytesIO();out.write(b);return b.getvalue()


def _draw_lines(c,text,x,y,w,h,font,size,color):
    if font not in FONTS or not 4<=size<=100:raise ValueError('Police ou taille invalide.')
    c.setFont(font,size);c.setFillColor(HexColor(color));lines=[]
    for paragraph in text.split('\n'):
        line=''
        for word in paragraph.split(' '):
            if stringWidth(word,font,size)>w-4:raise ValueError('Un mot dépasse la zone : agrandis-la ou réduis la taille.')
            candidate=(line+' '+word).lstrip()
            if line and stringWidth(candidate,font,size)>w-4:lines.append(line);line=word
            else:line=candidate
        lines.append(line)
    leading=size*1.22
    if len(lines)*leading+3>h:raise ValueError('Le texte ne tient pas dans la zone : agrandis-la ou réduis la taille.')
    for i,line in enumerate(lines):c.drawString(x+2,y+h-size-2-i*leading,line)


def rebuild_region(data,index,box,kind,value=None,font='Helvetica',size=12,color='#202020',background='#FFFFFF'):
    """Erase selected pixels and add fresh content on one page only."""
    valid_box(box)
    with pdfium.PdfDocument(data) as doc:
        p=doc[index]
        try:im,w,h=render_page(p,max_px=3500)
        finally:p.close()
    paint(im,box,background);a,b,c,d=box;x=a*w;y=(1-d)*h;rw=(c-a)*w;rh=(d-b)*h
    out=io.BytesIO();cv=canvas.Canvas(out,pagesize=(w,h),pageCompression=1);cv.drawImage(ImageReader(im),0,0,w,h)
    if kind=='text' and value:_draw_lines(cv,value,x,y,rw,rh,font,size,color)
    elif kind=='table':_draw_table(cv,value,x,y,rw,rh,size)
    elif kind=='image':_draw_image(cv,value,x,y,rw,rh)
    elif kind!='erase':raise ValueError('Opération inconnue.')
    cv.showPage();cv.save();return _replace_page(data,index,out.getvalue())


def read_image(path):
    path=Path(path)
    if path.stat().st_size>30*1024**2:raise ValueError('Image : 30 Mio maximum.')
    with Image.open(path) as src:
        if src.width*src.height>30_000_000:raise ValueError('Image : 30 mégapixels maximum.')
        return ImageOps.exif_transpose(src).convert('RGBA')


def _draw_image(c,img,x,y,w,h):
    if not isinstance(img,Image.Image):raise ValueError('Image invalide.')
    iw,ih=img.size;scale=min(w/iw,h/ih); nw,nh=iw*scale,ih*scale
    c.drawImage(ImageReader(img),x+(w-nw)/2,y+(h-nh)/2,nw,nh,mask='auto')


def parse_table(value):
    # Semicolon-separated cells, line breaks for rows, CSV quoting supported.
    rows=list(csv.reader(io.StringIO(value),delimiter=';'))
    if not rows or len(rows)>40 or not 1<=len(rows[0])<=12 or any(len(r)!=len(rows[0]) for r in rows):raise ValueError('Tableau régulier de 1–40 lignes et 1–12 colonnes, séparées par ;')
    return rows


def _draw_table(c,rows,x,y,w,h,size):
    nr,nc=len(rows),len(rows[0]);rh=h/nr;cw=w/nc
    if rh<size+4:raise ValueError('Les lignes du tableau sont trop petites.')
    c.setStrokeColor(HexColor('#45566d'));c.setLineWidth(.7)
    for i,row in enumerate(rows):
        for j,value in enumerate(row):
            px=x+j*cw;py=y+h-(i+1)*rh
            c.setFillColor(HexColor('#e6edf7' if i==0 else '#FFFFFF'));c.rect(px,py,cw,rh,fill=1,stroke=1)
            if stringWidth(value,'Helvetica-Bold' if i==0 else 'Helvetica',size)>cw-6:raise ValueError('Une cellule dépasse sa largeur. Agrandis le tableau ou réduis le texte.')
            c.setFillColor(HexColor('#14243d'));c.setFont('Helvetica-Bold' if i==0 else 'Helvetica',size);c.drawString(px+3,py+(rh-size)*.5,value)


def add_stamp(data,index,box,kind,value,font='Helvetica',size=12,color='#202020'):
    valid_box(box);out=PdfWriter(clone_from=io.BytesIO(data));p=out.pages[index];p.transfer_rotation_to_content();crop=p.cropbox
    w,h=float(crop.width),float(crop.height);a,b,c,d=box;x=a*w;y=(1-d)*h;rw=(c-a)*w;rh=(d-b)*h
    if kind=='link':
        if not re.match(r'^https?://[^\s]+$',value,re.I):raise ValueError('Adresse http(s) requise.')
        out.add_annotation(index,Link(rect=(float(crop.left)+x,float(crop.bottom)+y,float(crop.left)+x+rw,float(crop.bottom)+y+rh),url=value))
    else:
        mem=io.BytesIO();cv=canvas.Canvas(mem,pagesize=(w,h),pageCompression=1)
        if kind=='image':_draw_image(cv,value,x,y,rw,rh)
        elif kind=='table':_draw_table(cv,value,x,y,rw,rh,size)
        elif kind=='text':_draw_lines(cv,value,x,y,rw,rh,font,size,color)
        else:raise ValueError('Outil inconnu.')
        cv.showPage();cv.save();p.merge_transformed_page(PdfReader(io.BytesIO(mem.getvalue())).pages[0],Transformation().translate(float(crop.left),float(crop.bottom)),over=True)
    b=io.BytesIO();out.write(b);return b.getvalue()


def remove_image(data,index,box):
    with pdfium.PdfDocument(data) as doc:
        p=doc[index]
        try:
            obj=hit(p,box,raw.FPDF_PAGEOBJ_IMAGE);p.remove_obj(obj);obj.close();p.gen_content()
        finally:p.close()
        return _save_doc(doc)
