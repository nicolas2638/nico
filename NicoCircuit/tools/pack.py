from pathlib import Path
import json, base64, zipfile
web=Path('web')
s=(web/'index.html').read_text(encoding='utf-8')
code=['tracks','cars','profiles17','photo19','panda19','systems23','commands','sport07','wheel07','engine','models','car11-data','tesla12-data','tesla13','roof14-data','tesla14','cabin15','dash15','dolphin15','plaidWheels16','plaid16','exterior15','car11','photo06','visual08','realism09','spa10','coachwork','panels17','compact18','sport18','utility18','shape18','electric22','contours22','coach17','fascia17','formula17','trucks17','heroes17','cinema10','instruments','screens23','plaidCabin16','cockpit23','cabins17','interior','world','console','tesla12','studio15','app']
scripts='\n'.join((web/(name+'.js')).read_text(encoding='utf-8') for name in code)
assets={}
for a in sorted((web/'assets').iterdir()):
 if a.suffix in ('.jpg','.webp','.rgbe','.mesh'):
  b=base64.b64encode(a.read_bytes()).decode('ascii')
  assets[a.name]=b if a.suffix in ('.rgbe','.mesh') else 'data:image/'+('jpeg' if a.suffix=='.jpg' else 'webp')+';base64,'+b
for archive in ('car11-textures.zip','tesla12-textures.zip'):
 with zipfile.ZipFile(web/'assets'/archive) as car_textures:
  for name in car_textures.namelist():
   assert name.startswith('car11-') and name.endswith('.webp') and '/' not in name and '\\' not in name and name not in assets
   assets[name]='data:image/webp;base64,'+base64.b64encode(car_textures.read(name)).decode('ascii')
# pako is a vendored MIT/zlib-licensed, pinned inflater, no network at runtime.
inflate=(web/'pako-inflate.min.js').read_text(encoding='utf-8')
scripts='const pako11=(()=>{const module={exports:{}},exports=module.exports;\n'+inflate+'\n;return module.exports;})();\n'+scripts
license_data=Path('LICENCES.txt').read_text(encoding='utf-8')
s=s.replace('/*STYLE*/',(web/'style.css').read_text(encoding='utf-8')).replace('/*THREE*/',(web/'three.min.js').read_text(encoding='utf-8')).replace('/*GAME*/','"use strict";\nconst CREDITS='+json.dumps(license_data)+';\nconst PHOTO06_ASSETS='+json.dumps(assets,separators=(',',':'))+';\n'+scripts)
assert s.count('</script>')==2
Path('build').mkdir(exist_ok=True)
Path('build/index.html').write_bytes(s.encode('utf-8'))
