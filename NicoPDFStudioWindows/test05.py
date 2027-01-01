import io,tempfile,importlib.util
from pathlib import Path
from reportlab.pdfgen import canvas
from pypdf import PdfReader
import pypdfium2 as pdfium
from pdf_engine import Editor
import nico_ai as n

def test05():
    assert len(n.plan('Ajoute "Une phrase puis encore une"'))==1
    assert n.plan('Remplace "page 2" par "bonjour"')[0].args['target']=="all"
    assert n.plan('Remplace ce chiffre par 250')[0].kind=="selection_replace"
    assert n.plan('Traduis le document en anglais')[0].kind=="translate"
    assert n.plan('Change la couleur et la taille du texte en rouge 20 pt')[0].kind=="style"
    assert n.plan('OCR toutes les pages puis compresse le PDF')[0].args['target']=="all"
    assert n.plan('Corrige toutes les fautes d’orthographe')[0].kind=="spell_all"
    assert n.plan('Export Word')[0].args['ext']=="docx"
    for cmd in ['Remplace "a" par "b" puis efface mon disque','traduis en anglais puis supprime page 1','exécute powershell','Remplace "a par 2']:
        try:n.plan(cmd)
        except n.PlanError:pass
        else:raise AssertionError('Unknown/unsafe instruction accepted')
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'original.pdf';c=canvas.Canvas(str(path),pagesize=(400,500));c.setFont('Helvetica',20);c.drawString(40,400,'ABC123');c.drawString(40,300,'KEEP TEXT');c.showPage();c.setFont('Helvetica',20);c.drawString(40,400,'ABC123');c.showPage();c.save();original=path.read_bytes()
        e=Editor();e.add([path]);old=e.bytes();history=len(e.history)
        actions=n.plan('Remplace "ABC123" par "XYZ123" sur la page 1 puis tourne la page 2 à gauche puis numérote les pages puis compresse le PDF')
        result=n.execute(e,actions,0,None)
        assert result.changed and len(result.exports)==1
        doc=PdfReader(io.BytesIO(e.bytes()));assert 'XYZ123' in doc.pages[0].extract_text() and 'ABC123' in doc.pages[1].extract_text()
        assert 'KEEP TEXT' in doc.pages[0].extract_text() and float(doc.pages[1].mediabox.width)>float(doc.pages[1].mediabox.height)
        assert len(e.history)==history+1 and e.undo()
        assert 'ABC123' in PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text()
        # A late failure cannot partially mutate the editor.
        snapshot=e.bytes();history=len(e.history)
        try:n.execute(e,n.plan('Remplace "ABC123" par "XYZ123" sur la page 1 puis supprime la page 99'),0,None)
        except ValueError:pass
        else:raise AssertionError("Invalid page accepted")
        assert e.bytes()==snapshot and len(e.history)==history
        with pdfium.PdfDocument(e.bytes()) as doc:
            p=doc[0];t=p.get_textpage();i=t.get_text_range().index('3');a,b,x,y=t.get_charbox(i);box=(a/400,(500-y)/500,x/400,(500-b)/500)
            t.close();p.close()
        result=n.execute(e,n.plan('Remplace ce chiffre par 250'),0,box);assert result.changed
        text=PdfReader(io.BytesIO(e.bytes())).pages[0].extract_text()
        assert 'ABC12250' in text and 'KEEP TEXT' in text
        assert 'ABC123' in PdfReader(io.BytesIO(e.bytes())).pages[1].extract_text()
        r=n.execute(e,n.plan('Exporte Word'),0,None);assert r.exports[0][1]=='docx' and r.exports[0][2][:2]==b'PK'
        r=n.execute(e,n.plan('Recherche "KEEP TEXT"'),0,None);assert 'page 1' in '\n'.join(r.report) and not r.changed
        assert path.read_bytes()==original
    import sys
    if sys.stdout is not None:print("OK 0.5: French parsing, quoted command isolation, native page-scoped replacement, selected glyph edit, multi-action undo, rollback, export, original preservation.")
