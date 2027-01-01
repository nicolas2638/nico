"""Local PDF copy editor. Never saves over an imported source."""
from __future__ import annotations

import io
import os
import re
import tempfile
from pathlib import Path

import pypdfium2 as pdfium
from pypdf import PdfReader, PdfWriter, Transformation
from pypdf.annotations import Text
from pypdf.constants import UserAccessPermissions as Access
from advanced_pdf import direct_edit, raster_pdf, ocr_page
import pro_pdf as pro
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas

MAX_PAGES = 500
MAX_FILE = 120 * 1024**2
MAX_TOTAL = 250 * 1024**2


def ranges(spec: str, count: int) -> list[int]:
    result: list[int] = []
    for token in spec.split(','):
        token = token.strip()
        if not re.fullmatch(r'\d+(?:\s*-\s*\d+)?', token):
            raise ValueError('Indique des pages comme 1-3, 5, 8-10.')
        parts = [int(x) for x in token.split('-')]
        first, last = parts[0], parts[-1]
        if not 1 <= first <= last <= count:
            raise ValueError(f'Pages autorisées : 1 à {count}.')
        result.extend(i-1 for i in range(first, last+1))
    return list(dict.fromkeys(result))


class Editor:
    def __init__(self):
        self.writer = PdfWriter()
        self.sources: set[Path] = set()
        self.readers = []
        self.total = 0
        self.history: list[bytes] = []
        self.future: list[bytes] = []

    @property
    def count(self):
        return len(self.writer.pages)

    def bytes(self, indices=None):
        if indices is None:
            return self._write(self.writer)
        output = PdfWriter()
        for i in indices:
            output.add_page(self.writer.pages[i])
        return self._write(output)

    @staticmethod
    def _write(writer):
        out = io.BytesIO()
        writer.write(out)
        return out.getvalue()

    def _checkpoint(self):
        data = self.bytes()
        # Bound undo memory, including large imported documents.
        self.future.clear()
        self.history = (self.history + [data])[-10:]
        while len(self.history) > 1 and sum(map(len, self.history)) > MAX_TOTAL:
            self.history.pop(0)

    def undo(self):
        if not self.history:
            return False
        self.future = (self.future + [self.bytes()])[-10:]
        self.writer = PdfWriter(clone_from=io.BytesIO(self.history.pop()))
        return True

    def redo(self):
        if not self.future:return False
        self.history=(self.history+[self.bytes()])[-10:]
        self.writer=PdfWriter(clone_from=io.BytesIO(self.future.pop()))
        return True

    def add(self, paths, password_provider=None):
        paths = [Path(p).resolve() for p in paths]
        size = sum(p.stat().st_size for p in paths)
        if self.total + size > MAX_TOTAL or any(p.stat().st_size > MAX_FILE for p in paths):
            raise ValueError('Limite : 120 Mio par PDF et 250 Mio au total.')
        readers = []
        for p in paths:
            reader = PdfReader(io.BytesIO(p.read_bytes()), strict=False)
            if reader.is_encrypted:
                password = password_provider(p.name) if password_provider else None
                if password is None: raise ValueError(f'Import annulé : {p.name}')
                result = reader.decrypt(password)
                if not result: raise ValueError(f'Mot de passe incorrect : {p.name}')
                required = Access.MODIFY | Access.EXTRACT | Access.ASSEMBLE_DOC | Access.ADD_OR_MODIFY
                if int(result) == 1 and (reader.user_access_permissions is None or reader.user_access_permissions & required != required):
                    raise ValueError('Le mot de passe utilisateur ne permet pas de modifier ce document. Utilise le mot de passe propriétaire autorisé.')
            readers.append(reader)
        if self.count + sum(len(r.pages) for r in readers) > MAX_PAGES:
            raise ValueError('Limite de 500 pages.')
        candidate = PdfWriter(clone_from=io.BytesIO(self.bytes())) if self.count else PdfWriter()
        for reader in readers:
            candidate.append(reader,import_outline=False)
        self._checkpoint()
        self.writer = candidate
        self.readers.extend(readers)
        self.sources.update(paths)
        self.total += size

    def move(self, i, j):
        if i == j or not 0 <= j < self.count:
            return
        self._checkpoint()
        order = list(range(self.count))
        order.insert(j, order.pop(i))
        self.writer = PdfWriter(clone_from=io.BytesIO(self.bytes(order)))

    def delete(self, i):
        if self.count <= 1:
            raise ValueError('Conserve au moins une page.')
        self._checkpoint()
        self.writer.remove_page(i)

    def rotate(self, i, angle):
        self._checkpoint()
        self.writer.pages[i].rotate(angle)

    def preview(self, i, max_w=850, max_h=900):
        data = self.bytes([i])
        with pdfium.PdfDocument(data) as document:
            page = document[0]
            try:
                w, h = page.get_size()
                scale = min(max_w / w, max_h / h, 2.0)
                bitmap = page.render(scale=scale, draw_annots=True)
                try:
                    return bitmap.to_pil().copy()
                finally:
                    bitmap.close()
            finally:
                page.close()

    def overlay(self, index, box, kind, value='', color='#202020', background='#FFFFFF', font_size=16):
        if kind not in ('text', 'cover', 'color', 'note'):
            raise ValueError('Type inconnu.')
        if len(box) != 4 or any(not 0 <= x <= 1 for x in box):
            raise ValueError('Zone hors page.')
        x1, y1, x2, y2 = box
        if x2 <= x1 or y2 <= y1:
            raise ValueError('Trace une zone plus grande.')
        if kind in ('text', 'cover', 'note') and not value.strip():
            raise ValueError('Saisis un texte.')
        self._checkpoint()
        page = self.writer.pages[index]
        page.transfer_rotation_to_content()
        crop = page.cropbox
        w, h = float(crop.width), float(crop.height)
        x, y = x1*w, (1-y2)*h
        rw, rh = (x2-x1)*w, (y2-y1)*h
        left, bottom = float(crop.left), float(crop.bottom)
        if kind == 'note':
            self.writer.add_annotation(index, Text(rect=(left+x, bottom+y, left+x+min(24,rw), bottom+y+min(24,rh)), text=value, open=False))
            return
        data = io.BytesIO()
        c = canvas.Canvas(data, pagesize=(w, h))
        if kind in ('cover', 'color'):
            c.setFillColor(HexColor(background))
            if kind == 'color':
                c.setFillAlpha(0.35)
            c.rect(x, y, rw, rh, stroke=0, fill=1)
        if kind in ('text', 'cover'):
            c.setFillColor(HexColor(color)); c.setFont('Helvetica', font_size)
            c.saveState()
            clip = c.beginPath(); clip.rect(x, y, rw, rh); c.clipPath(clip, stroke=0, fill=0)
            lines = []
            for paragraph in value.splitlines():
                line = ''
                for word in paragraph.split():
                    test = (line + ' ' + word).strip()
                    if line and c.stringWidth(test, 'Helvetica', font_size) > rw - 4:
                        lines.append(line); line = word
                    else:
                        line = test
                lines.append(line)
            ty = y + rh - font_size - 2
            for line in lines:
                if ty < y:
                    break
                c.drawString(x+2, ty, line); ty -= font_size*1.25
            c.restoreState()
        c.showPage(); c.save(); data.seek(0)
        stamp = PdfReader(data).pages[0]
        page.merge_transformed_page(stamp, Transformation().translate(left, bottom), over=True)

    def _replace(self,data,secure=False):
        candidate=PdfWriter(clone_from=io.BytesIO(data))
        if len(candidate.pages)!=self.count: raise ValueError('Nombre de pages inattendu.')
        if secure: self.history.clear(); self.future.clear(); self.readers.clear()
        else: self._checkpoint()
        self.writer=candidate

    def edit_text(self,index,box,text):
        self._replace(direct_edit(self.bytes(),index,box,text))

    def reconstruct(self,index,box,text,size):
        self._replace(pro.rebuild_region(self.bytes(),index,box,"text",text,size=size))

    def redact(self,index,box):
        self._replace(raster_pdf(self.bytes(),index,box),secure=True)

    def recognize(self,index,language):
        data,text=ocr_page(self.bytes(),index,language); self._replace(data); return text

    def text_at(self,index,box):return pro.text_at(self.bytes(),index,box)

    def edit_object(self,index,box,value,font=None,size=None,color=None,dx=0.,dy=0.):
        self._replace(pro._native_edit(self.bytes(),index,box,value,font,size,color,dx,dy))

    def find(self,query):return pro.find_text(self.bytes(),query)

    def replace_all(self,find,replacement):
        data,n,skipped=pro.replace_all(self.bytes(),find,replacement)
        if n:self._replace(data)
        return n,skipped

    def stamp(self,index,box,kind,value,font='Helvetica',size=12,color='#202020'):
        self._replace(pro.add_stamp(self.bytes(),index,box,kind,value,font,size,color))

    def rebuild_region(self,index,box,kind,value=None,font='Helvetica',size=12,color='#202020',background='#FFFFFF'):
        self._replace(pro.rebuild_region(self.bytes(),index,box,kind,value,font,size,color,background))

    def remove_image(self,index,box):self._replace(pro.remove_image(self.bytes(),index,box))

    def new_blank(self,width=595.28,height=841.89,index=None):
        if self.count>=MAX_PAGES:raise ValueError('Limite de 500 pages.')
        self._checkpoint();self.writer.insert_blank_page(width,height,self.count if index is None else index)

    def duplicate(self,index):
        if self.count>=MAX_PAGES:raise ValueError('Limite de 500 pages.')
        candidate=PdfWriter(clone_from=io.BytesIO(self.bytes()));reader=PdfReader(io.BytesIO(self.bytes([index])));candidate.insert_page(reader.pages[0],index+1);self._checkpoint();self.writer=candidate

    def image_page(self,img,index=None):
        if self.count>=MAX_PAGES:raise ValueError('Limite de 500 pages.')
        from reportlab.lib.utils import ImageReader
        data=io.BytesIO();w,h=img.size;scale=min(595/w,842/h);w,h=w*scale,h*scale
        c=canvas.Canvas(data,pagesize=(w,h),pageCompression=1);c.drawImage(ImageReader(img),0,0,w,h,mask='auto');c.showPage();c.save()
        self._checkpoint();self.writer.insert_page(PdfReader(io.BytesIO(data.getvalue())).pages[0],self.count if index is None else index)

    def crop(self,index,box):
        pro.valid_box(box);candidate=PdfWriter(clone_from=io.BytesIO(self.bytes()));p=candidate.pages[index];p.transfer_rotation_to_content();orig=p.cropbox;a,b,c,d=box;l,bot=float(orig.left),float(orig.bottom);w,h=float(orig.width),float(orig.height)
        p.cropbox.lower_left=(l+a*w,bot+(1-d)*h);p.cropbox.upper_right=(l+c*w,bot+(1-b)*h)
        self._checkpoint();self.writer=candidate

    def numbers(self):
        candidate=PdfWriter(clone_from=io.BytesIO(self.bytes()))
        for i,p in enumerate(candidate.pages):
            p.transfer_rotation_to_content();crop=p.cropbox;w,h=float(crop.width),float(crop.height);b=io.BytesIO();c=canvas.Canvas(b,pagesize=(w,h));c.setFont('Helvetica',10);c.drawCentredString(w/2,16,f'{i+1} / {self.count}');c.showPage();c.save();p.merge_transformed_page(PdfReader(io.BytesIO(b.getvalue())).pages[0],Transformation().translate(float(crop.left),float(crop.bottom)),over=True)
        self._checkpoint();self.writer=candidate

    def compressed(self):
        writer=PdfWriter(clone_from=io.BytesIO(self.bytes()))
        for p in writer.pages:p.compress_content_streams()
        writer.compress_identical_objects(remove_duplicates=True,remove_unreferenced=True);return self._write(writer)

    def text_export(self):return '\n\n'.join(f'--- Page {i+1} ---\n'+(p.extract_text() or '') for i,p in enumerate(PdfReader(io.BytesIO(self.bytes())).pages))

    def form_fields(self):
        fields=PdfReader(io.BytesIO(self.bytes())).get_fields() or {}
        return [(name,str(field.get('/V',''))) for name,field in fields.items() if field.get('/FT')=='/Tx']

    def fill_form(self,name,value):
        candidate=PdfWriter(clone_from=io.BytesIO(self.bytes()));fields=dict(self.form_fields())
        if name not in fields:raise ValueError('Ce champ texte n’est pas disponible.')
        candidate.update_page_form_field_values(None,{name:value},auto_regenerate=False)
        self._checkpoint();self.writer=candidate

    def encrypted_bytes(self,password):
        if len(password)<8: raise ValueError('Mot de passe : 8 caractères minimum.')
        output=PdfWriter(clone_from=io.BytesIO(self.bytes()))
        output.encrypt(password,algorithm='AES-256')
        return self._write(output)

    def flatten(self):
        if self.count > 40:
            raise ValueError('La copie image est limitée à 40 pages.')
        from reportlab.lib.utils import ImageReader
        out = io.BytesIO(); c = canvas.Canvas(out)
        with pdfium.PdfDocument(self.bytes()) as doc:
            for page in doc:
                try:
                    w, h = page.get_size()
                    bitmap = page.render(scale=min(2.0, 2500/max(w,h)), draw_annots=True)
                    try:
                        im = bitmap.to_pil().convert('RGB')
                    finally:
                        bitmap.close()
                    c.setPageSize((w,h)); c.drawImage(ImageReader(im), 0, 0, w, h); c.showPage()
                finally:
                    page.close()
        c.save(); return out.getvalue()

    def save(self, path, data=None):
        p = Path(path).resolve()
        if p in self.sources or any(p.exists() and os.path.samefile(p, s) for s in self.sources if s.exists()):
            raise ValueError('Choisis un nouveau fichier : les originaux sont protégés.')
        content = self.bytes() if data is None else data
        # Exclusive create, to avoid replacing another existing document accidentally.
        with tempfile.NamedTemporaryFile(dir=p.parent, prefix='.nico-', suffix='.tmp', delete=False) as f:
            temp = Path(f.name)
            try:
                f.write(content); f.flush(); os.fsync(f.fileno())
            except BaseException:
                temp.unlink(missing_ok=True); raise
        try:
            with p.open('xb') as f, temp.open('rb') as src:
                while chunk := src.read(1024*1024): f.write(chunk)
        finally:
            temp.unlink(missing_ok=True)
