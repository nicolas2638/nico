"""Local text edits, OCR and irreversible raster redaction. No network calls."""
from __future__ import annotations
import csv, ctypes, io, os, shutil, subprocess, sys, tempfile
from pathlib import Path
import pypdfium2 as pdfium
import pypdfium2_raw as raw
from PIL import Image, ImageDraw
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader


def valid_box(box):
    if len(box)!=4 or not (0 <= box[0] < box[2] <= 1 and 0 <= box[1] < box[3] <= 1):
        raise ValueError('Trace une zone valide sur la page.')
    return box


def render_page(page, max_px=3000):
    w,h=page.get_size()
    if not (0<w<16000 and 0<h<16000): raise ValueError('Dimensions de page non prises en charge.')
    bitmap=page.render(scale=min(3.0,max_px/max(w,h)),draw_annots=True)
    try: return bitmap.to_pil().convert('RGB'),w,h
    finally: bitmap.close()


def paint(im,box,color):
    """Burn opaque pixels, including a one-pixel safety margin."""
    import math
    x1,y1,x2,y2=valid_box(box); w,h=im.size
    area=(max(0,math.floor(x1*w)-1),max(0,math.floor(y1*h)-1),min(w-1,math.ceil(x2*w)+1),min(h-1,math.ceil(y2*h)+1))
    ImageDraw.Draw(im).rectangle(area,fill=color)


def raster_pdf(data,index,box,replacement=None,size=12):
    """A new PDF graph containing only fresh pixel images; no source objects."""
    valid_box(box); out=io.BytesIO(); c=canvas.Canvas(out,pageCompression=1)
    with pdfium.PdfDocument(data) as doc:
        if len(doc)>40: raise ValueError('Maximum 40 pages pour la reconstruction sécurisée.')
        for i in range(len(doc)):
            page=doc[i]
            try:
                im,w,h=render_page(page)
                if i==index: paint(im,box,'white' if replacement is not None else 'black')
                c.setPageSize((w,h)); c.drawImage(ImageReader(im),0,0,w,h)
                if i==index and replacement is not None:
                    x1,y1,x2,y2=box; rw,rh=(x2-x1)*w,(y2-y1)*h
                    if '\n' in replacement or size+2>rh or c.stringWidth(replacement,'Helvetica',size)>rw-4:
                        raise ValueError('Le texte ne tient pas dans la zone : agrandis-la ou réduis la taille.')
                    c.setFont('Helvetica',size); c.drawString(x1*w+2,(1-y2)*h+(rh-size)/2,replacement)
                c.showPage()
            finally: page.close()
    c.save(); return out.getvalue()


def direct_edit(data,index,box,replacement):
    """Edit one complete native PDFium text object; never hide text with an overlay."""
    valid_box(box)
    if not replacement.strip() or '\n' in replacement or len(replacement)>500:
        raise ValueError('Saisis une seule ligne de 1 à 500 caractères.')
    with pdfium.PdfDocument(data) as doc:
        page=doc[index]
        try:
            if page.get_rotation()!=0: raise ValueError('Tourne d’abord la page à 0° pour modifier un objet texte.')
            left,bottom,right,top=page.get_bbox(); w,h=right-left,top-bottom
            a,b,c,d=box; select=(left+a*w,bottom+(1-d)*h,left+c*w,bottom+(1-b)*h)
            textpage=page.get_textpage()
            try:
                overlap=[]
                for obj in page.get_objects(filter=[raw.FPDF_PAGEOBJ_TEXT],max_depth=1,textpage=textpage):
                    x0,y0,x1,y1=obj.get_bounds()
                    if x0>=select[2] or x1<=select[0] or y0>=select[3] or y1<=select[1]: continue
                    if x0<select[0]-1 or y0<select[1]-1 or x1>select[2]+1 or y1>select[3]+1:
                        raise ValueError('Sélectionne le bloc de texte entier, pas seulement une partie.')
                    overlap.append(obj)
                if len(overlap)!=1: raise ValueError('Sélectionne exactement un bloc de texte natif. Sinon utilise Reconstruire la zone.')
                obj=overlap[0]; old=obj.extract(); old_bounds=obj.get_bounds()
                if not old.strip(): raise ValueError('Aucun texte natif modifiable dans la zone.')
                encoded=replacement.encode('utf-16-le')+b'\0\0'; buffer=(ctypes.c_ushort*(len(encoded)//2)).from_buffer_copy(encoded)
                if not raw.FPDFText_SetText(obj,buffer): raise ValueError('Police PDF incompatible avec cette modification.')
                new_bounds=obj.get_bounds()
                if new_bounds[2]>select[2]+1 or new_bounds[3]>select[3]+1 or new_bounds[0]<select[0]-1 or new_bounds[1]<select[1]-1:
                    raise ValueError('Le nouveau texte dépasse la zone : agrandis la sélection.')
                page.gen_content()
            finally: textpage.close()
        finally: page.close()
        output=io.BytesIO(); doc.save(output,flags=raw.FPDF_NO_INCREMENTAL); result=output.getvalue()
    with pdfium.PdfDocument(result) as check:
        p=check[index]; t=p.get_textpage()
        try:
            found=[o.extract() for o in p.get_objects(filter=[raw.FPDF_PAGEOBJ_TEXT],max_depth=1,textpage=t)]
            if replacement not in found: raise ValueError('Cette police ne permet pas une écriture fidèle. Utilise Reconstruire la zone.')
        finally: t.close(); p.close()
    return result


def tesseract_cmd():
    bundled=Path(getattr(sys,'_MEIPASS',Path(__file__).parent))/'ocr'
    executable=bundled/'tesseract.exe'
    if executable.is_file(): return [str(executable),'--tessdata-dir',str(bundled/'tessdata')]
    path=shutil.which('tesseract')
    if path: return [path]
    raise ValueError('Moteur OCR local introuvable. Utilise l’EXE complet de Nico PDF Studio.')


def ocr_page(data,index,language='fra+eng'):
    if language not in ('fra+eng','eng','fra'): raise ValueError('Langue OCR inconnue.')
    with pdfium.PdfDocument(data) as doc:
        p=doc[index]
        try: im,w,h=render_page(p,max_px=3500)
        finally: p.close()
    with tempfile.TemporaryDirectory(prefix='nico-ocr-') as tmp:
        image=Path(tmp)/'page.png'; im.save(image)
        cmd=tesseract_cmd()+[str(image),'stdout','-l',language,'--psm','3','tsv']
        opts={'creationflags':subprocess.CREATE_NO_WINDOW} if os.name=='nt' else {}
        run=subprocess.run(cmd,capture_output=True,timeout=90,**opts)
        if run.returncode: raise ValueError('OCR indisponible pour cette langue. Vérifie le moteur et les modèles installés.')
        words=[]
        for row in csv.DictReader(io.StringIO(run.stdout.decode('utf-8',errors='replace')),delimiter='\t'):
            word=row.get('text','').strip()
            if not word: continue
            try:
                if float(row['conf'])<0: continue
                x,y,rw,rh=[int(row[k]) for k in ('left','top','width','height')]
                if rw>0 and rh>0: words.append((word,x,y,rw,rh))
            except (ValueError,KeyError): continue
    if not words: raise ValueError('Aucun texte détecté. Essaie une page plus nette ou une autre langue.')
    # Invisible searchable words on a fresh raster page; source PDF not embedded.
    layer=io.BytesIO(); c=canvas.Canvas(layer,pagesize=(w,h),pageCompression=1); c.drawImage(ImageReader(im),0,0,w,h)
    sx,sy=w/im.width,h/im.height
    for word,x,y,rw,rh in words:
        # Built-in Helvetica handles French/English Latin text.
        text=c.beginText(x*sx,h-(y+rh)*sy); text.setTextRenderMode(3); size=max(1,rh*sy*.9); text.setFont('Helvetica',size)
        tw=c.stringWidth(word,'Helvetica',size)
        if tw>0:text.setHorizScale(rw*sx/tw*100)
        text.textOut(word); c.drawText(text)
    c.showPage(); c.save(); old=PdfReader(io.BytesIO(data)); fresh=PdfReader(io.BytesIO(layer.getvalue())); output=PdfWriter()
    for i, p in enumerate(old.pages): output.add_page(fresh.pages[0] if i==index else p)
    result=io.BytesIO(); output.write(result)
    return result.getvalue(),' '.join(x[0] for x in words)
