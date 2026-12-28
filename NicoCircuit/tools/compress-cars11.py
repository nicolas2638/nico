"""Repack the output of prepare-cars11.py; run once on raw intermediate meshes.
Usage: python tools/compress-cars11.py SOURCE_DIR OUTPUT_ASSETS_DIR
Requires Pillow; the existing game assets are already compressed.
"""
import json,sys,zlib,zipfile,io,struct
from pathlib import Path
from PIL import Image
src,out=(Path(p).resolve() for p in sys.argv[1:3])
m={}
for p in src.glob('*-mesh.json'):
    k=p.name.removesuffix('-mesh.json');m[k]=json.loads(p.read_text());f=out/('car11-'+k+'.mesh')
    f.write_bytes(zlib.compress(f.read_bytes(),9))
    for mat in m[k]['materials'].values():
        if mat['alpha']=='BLEND' and mat['a']>.5:mat['a']=min(.75,mat['a'])
items={spec[key] for v in m.values() for spec in v['materials'].values()
       for key in ('map','mr','normal','em') if key in spec}
with zipfile.ZipFile(out/'car11-textures.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for key in sorted(items):
        k=key.split('-')[1];role=key.split('-')[3].split('.')[0]
        img=Image.open(src/(key+'.source'))
        if role=='base':
            img=img.convert('RGBA' if ('A' in img.getbands() or 'transparency' in img.info) else 'RGB')
            img.thumbnail((1024,1024));q=92
        else:
            img=img.convert('RGB');img.thumbnail((512,512));q=93
        b=io.BytesIO();img.save(b,'WEBP',quality=q,method=4);z.writestr(key,b.getvalue())
(out.parent/'car11-data.js').write_text('const carMeshData11='+json.dumps(m,separators=(',',':'))+';\n')
