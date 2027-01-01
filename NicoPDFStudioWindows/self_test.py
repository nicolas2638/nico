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
    # 0.3: partial selection edits complete native block, style, search, images,
    # tables, form fields, page actions, and redo against real PDF fixtures.
    with tempfile.TemporaryDirectory() as td:
        from PIL import Image
        from pro_pdf import parse_table
        root=Path(td);source=root/'pro.pdf';c=canvas.Canvas(str(source),pagesize=(400,500));c.setFont('Helvetica',20);c.drawString(40,430,'ABC123');c.drawString(40,330,'ABC123');c.acroForm.textfield(name='Nom',x=40,y=110,width=140,height=25,value='Avant');c.showPage();c.drawString(40,430,'OTHER PAGE');c.showPage();c.save()
        original=source.read_bytes();e=Editor();e.add([source]);assert e.text_at(0,(.12,.10,.19,.16))=='ABC123'
        e.edit_object(0,(.12,.10,.19,.16),'ABC124','Times-Bold',18,'#224488',1,0)
        t=PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text();assert 'ABC124' in t and 'ABC123' in t
        assert e.undo() and 'ABC124' not in PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text()
        assert e.redo() and 'ABC124' in PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text()
        assert e.find('ABC123')==[(0,1)];n,k=e.replace_all('ABC123','XYZ123');assert n==1 and k==0
        assert 'XYZ123' in PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text()
        # Work with a fresh import for form preservation; PDFium edits can alter document-level data.
        form=Editor();form.add([source]);assert ('Nom','Avant') in form.form_fields();form.fill_form('Nom','Apres');assert ('Nom','Apres') in form.form_fields()
        e.stamp(0,(.1,.4,.7,.52),'text','Paragraphe A\nParagraphe B',size=10);assert 'Paragraphe A' in PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text()
        e.stamp(0,(.1,.52,.7,.68),'table',parse_table('A;B\n12;34'),size=10);assert '34' in PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text()
        img=Image.new('RGBA',(100,50),(0,128,255,255));e.stamp(1,(.2,.3,.5,.5),'image',img);r=PdfReader(io.BytesIO(e.bytes()));assert len(r.pages[1].images)>0
        e.remove_image(1,(.21,.31,.49,.49));r=PdfReader(io.BytesIO(e.bytes()));assert len(r.pages[1].images)==0 and 'OTHER PAGE' in r.pages[1].extract_text()
        e.stamp(1,(.1,.7,.4,.8),'link','https://example.com');assert '/Annots' in PdfReader(io.BytesIO(e.bytes())).pages[1]
        e.rebuild_region(0,(.05,.05,.80,.25),'text','Ligne A\nLigne B',size=12);r=PdfReader(io.BytesIO(e.bytes()));assert 'Ligne A' in r.pages[0].extract_text() and 'ABC124' not in r.pages[0].extract_text();assert 'OTHER PAGE' in r.pages[1].extract_text()
        e.duplicate(1);assert e.count==3;e.new_blank();assert e.count==4;e.image_page(img);assert e.count==5;e.crop(1,(.1,.1,.9,.9));assert float(PdfReader(io.BytesIO(e.bytes())).pages[1].cropbox.width)<400
        e.numbers();assert '5 / 5' in PdfReader(io.BytesIO(e.bytes())).pages[4].extract_text();assert len(PdfReader(io.BytesIO(e.compressed())).pages)==5
        assert 'OTHER PAGE' in e.text_export();assert source.read_bytes()==original
        e.redact(0,(.05,.05,.8,.25));assert not e.history and not e.future
    from test04 import test04
    test04()
    from test05 import test05
    test05()
    import sys
    if sys.stdout is not None:
        print('OK — PDF import, page order, rotation, preview, overlays, notes, undo, extraction, flattening, source preservation; native text edit, pixel redaction, replacement, AES-256/password and real OCR; 0.3 object editing, styles, search/replace, images, tables, forms, links, page tools and redo.')

if __name__=='__main__': test()
