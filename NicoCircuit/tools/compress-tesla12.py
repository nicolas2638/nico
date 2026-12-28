"""Pack only the three freshly generated Tesla intermediate meshes.
Usage: python tools/compress-tesla12.py SOURCE_DIR RAW_MESH_DIR PROJECT_WEB_DIR
The existing distributed resources are already compressed.
"""
import json,sys,zlib,zipfile,io
from pathlib import Path
from PIL import Image
src,raw,web=(Path(x).resolve() for x in sys.argv[1:4])
m={}
for k in ('model-y-2021','model3','models'):
    m[k]=json.loads((src/(k+'-mesh.json')).read_text())
    f='car11-'+k+'.mesh';(web/'assets'/f).write_bytes(zlib.compress((raw/f).read_bytes(),9))
items={spec[key] for v in m.values() for spec in v['materials'].values()
       for key in ('map','mr','normal','em') if key in spec}
with zipfile.ZipFile(web/'assets'/'tesla12-textures.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for key in sorted(items):
        role=key.rsplit('-',1)[-1].split('.')[0];img=Image.open(src/(key+'.source'))
        if role=='base':
            img=img.convert('RGBA' if ('A' in img.getbands() or 'transparency' in img.info) else 'RGB')
            img.thumbnail((1024,1024));q=92
        else:
            img=img.convert('RGB');img.thumbnail((512,512));q=93
        b=io.BytesIO();img.save(b,'WEBP',quality=q,method=4);z.writestr(key,b.getvalue())
(web/'tesla12-data.js').write_text('Object.assign(carMeshData11,'+json.dumps(m,separators=(',',':'))+');\n')
