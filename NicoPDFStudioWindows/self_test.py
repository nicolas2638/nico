import io
import tempfile
from pathlib import Path
from pypdf import PdfReader
from reportlab.pdfgen import canvas
from pdf_engine import Editor, ranges

def test():
    with tempfile.TemporaryDirectory() as td:
        root=Path(td); source=root/'original.pdf'; c=canvas.Canvas(str(source),pagesize=(300,400))
        for s in ('FIRST','SECOND','THIRD'):
            c.drawString(40,350,s); c.showPage()
        c.save(); original=source.read_bytes()
        e=Editor(); e.add([source]); assert e.count==3
        assert ranges('1-2, 3, 1',3)==[0,1,2]
        e.move(2,0); assert 'THIRD' in PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text()
        e.rotate(0,90); im=e.preview(0); assert im.width>im.height
        e.overlay(0,(.05,.05,.6,.35),'text','NICO TEST'); assert 'NICO TEST' in PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text()
        e.overlay(0,(.1,.4,.7,.6),'cover','NEW'); assert 'NEW' in PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text()
        e.overlay(0,(.1,.65,.3,.85),'note','Note test'); assert '/Annots' in PdfReader(io.BytesIO(e.bytes())).pages[0]
        e.delete(1); assert e.count==2; assert e.undo() and e.count==3
        assert len(PdfReader(io.BytesIO(e.bytes([1,2]))).pages)==2
        flat=e.flatten(); assert len(PdfReader(io.BytesIO(flat)).pages)==3
        out=root/'copy.pdf'; e.save(out); assert out.is_file() and source.read_bytes()==original
        for target in (source,out):
            try: e.save(target)
            except (ValueError,FileExistsError): pass
            else: raise AssertionError('Original/existing PDF overwritten')
    # New features with actual PDF text and password-protection fixtures.
    with tempfile.TemporaryDirectory() as td:
        from pypdf import PdfWriter
        from advanced_pdf import raster_pdf, ocr_page
        root=Path(td); original=root/'sample.pdf'; c=canvas.Canvas(str(original),pagesize=(400,500))
        c.setFont('Helvetica',26); c.drawString(40,430,'ORIGINAL'); c.drawString(40,300,'SECRET123'); c.drawString(40,170,'KEEP THIS TEXT'); c.showPage(); c.save()
        original_bytes=original.read_bytes(); e=Editor(); e.add([original]); e.edit_text(0,(.05,.05,.80,.25),'NOUVEAU'); text=PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text()
        assert 'NOUVEAU' in text and 'ORIGINAL' not in text and 'KEEP THIS TEXT' in text
        e.redact(0,(.05,.30,.80,.48)); result=e.bytes(); r=PdfReader(io.BytesIO(result)); assert not r.pages[0].extract_text().strip(); assert b'SECRET123' not in result; assert not e.history; assert '/Annots' not in r.pages[0]
        # Inspect actual output pixels at the center of the redaction.
        image=e.preview(0,400,500); pix=image.convert('RGB').getpixel((int(image.width*.4),int(image.height*.39))); assert max(pix)<30,pix
        e2=Editor(); e2.add([original]); e2.reconstruct(0,(.05,.05,.85,.25),'REPLACEMENT',18); assert 'REPLACEMENT' in PdfReader(io.BytesIO(e2.bytes())).pages[0].extract_text()
        protected=root/'encrypted.pdf'; protected.write_bytes(e2.encrypted_bytes('correct-password')); assert PdfReader(protected).is_encrypted
        bad=Editor()
        try: bad.add([protected],lambda _: 'bad')
        except ValueError: pass
        else: raise AssertionError('Accepted wrong password')
        good=Editor(); good.add([protected],lambda _: 'correct-password'); assert not PdfReader(io.BytesIO(good.bytes())).is_encrypted
        scan=raster_pdf(original_bytes,0,(.05,.80,.10,.85)); recognized, words=ocr_page(scan,0,'eng'); assert 'ORIGINAL' in words.upper(),words
        assert 'ORIGINAL' in PdfReader(io.BytesIO(recognized)).pages[0].extract_text().upper()
        assert original.read_bytes()==original_bytes
    import sys
    if sys.stdout is not None:
        print('OK — PDF import, page order, rotation, preview, overlays, notes, undo, extraction, flattening, source preservation; native text edit, pixel redaction, replacement, AES-256/password and real OCR.')

if __name__=='__main__': test()
