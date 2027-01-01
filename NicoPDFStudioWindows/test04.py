import io, os, tempfile, importlib.util
from pathlib import Path
from PIL import Image,ImageDraw
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader
import studio04 as x

def test04():
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp);b=io.BytesIO();c=canvas.Canvas(b,pagesize=(400,500));c.setAuthor('Synthetic author');c.setFont('Helvetica',20);c.drawString(40,400,'ABC123');c.setFont('Helvetica',12);c.drawString(40,300,'Name');c.drawString(180,300,'Value');c.drawString(40,270,'Peter');c.drawString(180,270,'42')
        c.drawImage(ImageReader(Image.new('RGB',(50,50),'blue')),250,130,50,50);c.showPage();c.save();data=b.getvalue()
        font,size,color,_=x.font_info(data,0,(.1,.16,.3,.22));assert 'Helvetica' in font and size==20 and color=='#000000'
        assert 'Peter;42' in x.table_csv(data,0)
        changed=x.transform_image(data,0,(.62,.63,.76,.75),15,10,1.1);assert changed!=data and len(x.doc(changed).pages[0].images)==1
        assert 'ABC123' in x.doc(x.background(data,0,'#eeeecc')).pages[0].extract_text()
        assert 'ABC123' in x.doc(x.compressed(data)).pages[0].extract_text()
        assert not x.doc(x.compressed(data,'small')).pages[0].extract_text().strip()
        assert 'Aucune différence' in x.compare(data,data)
        assert 'pixels différents' in x.compare(data,changed)
        assert x.doc(x.metadata_clean(data)).metadata is None or 'Synthetic author' not in str(x.doc(x.metadata_clean(data)).metadata)
        assert x.jpeg(data,0).startswith(b'\xff\xd8')
        for kind in ('docx','xlsx','pptx'):
            p=root/('converted.'+kind);p.write_bytes(x.office_export(data,kind))
            result=x.office_import(p);assert len(x.doc(result).pages)>=1
            if kind=='docx':assert 'ABC123' in x.doc(result).pages[0].extract_text()
            if kind=='xlsx':assert 'Peter' in x.doc(result).pages[0].extract_text()
            if kind=='pptx':assert len(x.doc(result).pages[0].images)>0
        im=Image.new('RGB',(500,650),'#222222');draw=ImageDraw.Draw(im);draw.polygon([(65,65),(435,90),(400,590),(90,560)],fill='white');draw.text((120,150),'TEST',fill='black')
        scan=x.scan_photo(im);assert scan.width<500 and scan.height<650
        assert 'Peter' in x.extractive('Peter a signé le document. Le reste est vide.','Peter')
        rec=x.Recovery(root/'snapshots');p=rec.save(data);assert p.is_file();rec.delete(p);assert len(rec.list(True))==1;restored=rec.restore(rec.list(True)[0]);assert restored.read_bytes()==data;rec.clear();assert not rec.list()
        # Real OCR on mixed text/image pages; nothing rendered when all pages already have text.
        rr,n,txt=x.ocr_all(data,'eng');assert n==0 and rr==data
        from advanced_pdf import raster_pdf
        scanpdf=raster_pdf(data,0,(.01,.90,.04,.95));rr,n,txt=x.ocr_all(scanpdf,'eng');assert n==1 and ('ABC123' in txt.upper() or 'ABC123' in x.doc(rr).pages[0].extract_text().upper())
        if importlib.util.find_spec('spellchecker'):
            assert 'bonjor' in x.spell('bonjor','fr')
        elif os.getenv('NICO_FULL_TEST'):raise AssertionError('Spellchecker not packaged')
        if importlib.util.find_spec('pyhanko'):
            from cryptography import x509
            from cryptography.x509.oid import NameOID
            from cryptography.hazmat.primitives import hashes,serialization
            from cryptography.hazmat.primitives.serialization import pkcs12
            from cryptography.hazmat.primitives.asymmetric import rsa
            from datetime import datetime,timedelta,timezone
            key=rsa.generate_private_key(public_exponent=65537,key_size=2048)
            name=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,'Nico test fixture')])
            now=datetime.now(timezone.utc)
            cert=x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key()).serial_number(1).not_valid_before(now-timedelta(days=1)).not_valid_after(now+timedelta(days=1)).add_extension(x509.KeyUsage(digital_signature=True,content_commitment=True,key_encipherment=False,data_encipherment=False,key_agreement=False,key_cert_sign=False,crl_sign=False,encipher_only=False,decipher_only=False),critical=True).sign(key,hashes.SHA256())
            pfx=root/'fixture.p12';pfx.write_bytes(pkcs12.serialize_key_and_certificates(b'fixture',key,cert,None,serialization.BestAvailableEncryption(b'testpass')))
            signed=x.certificate_sign(data,pfx,'testpass');assert len(signed)>len(data)
            from pyhanko.pdf_utils.reader import PdfFileReader
            from pyhanko.sign.validation import validate_pdf_signature
            from pyhanko_certvalidator import ValidationContext
            from asn1crypto import x509 as asn1x509
            r=PdfFileReader(io.BytesIO(signed));assert len(r.embedded_signatures)==1
            status=validate_pdf_signature(r.embedded_signatures[0],signer_validation_context=ValidationContext(trust_roots=[asn1x509.Certificate.load(cert.public_bytes(serialization.Encoding.DER))],allow_fetching=False))
            assert status.intact and status.valid
        elif os.getenv('NICO_FULL_TEST'):raise AssertionError('Certificate signing not packaged')
    import sys
    if sys.stdout is not None:print('OK 0.4: font, table detection, image position, background, compression, visual compare, metadata, Office roundtrips, scanner, extracts, recovery; optional spell/signature when installed.')
