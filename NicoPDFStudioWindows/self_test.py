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
    import sys
    if sys.stdout is not None:
        print('OK — PDF import, page order, rotation, preview, overlays, notes, undo, extraction, flattening, source preservation.')

if __name__=='__main__': test()
