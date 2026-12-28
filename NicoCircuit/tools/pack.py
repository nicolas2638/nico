from pathlib import Path
import json, base64
web=Path('web')
s=(web/'index.html').read_text(encoding='utf-8')
code=['tracks','cars','systems23','commands','sport07','wheel07','engine','models','photo06','visual08','realism09','spa10','coachwork','cinema10','instruments','screens23','cockpit23','interior','world','console','app']
scripts='\n'.join((web/(name+'.js')).read_text(encoding='utf-8') for name in code)
assets={}
for a in sorted((web/'assets').iterdir()):
 if a.suffix in ('.jpg','.webp','.rgbe','.mesh'):
  b=base64.b64encode(a.read_bytes()).decode('ascii')
  assets[a.name]=b if a.suffix in ('.rgbe','.mesh') else 'data:image/'+('jpeg' if a.suffix=='.jpg' else 'webp')+';base64,'+b
license_data=Path('LICENCES.txt').read_text(encoding='utf-8')
s=s.replace('/*STYLE*/',(web/'style.css').read_text(encoding='utf-8')).replace('/*THREE*/',(web/'three.min.js').read_text(encoding='utf-8')).replace('/*GAME*/','"use strict";\nconst CREDITS='+json.dumps(license_data)+';\nconst PHOTO06_ASSETS='+json.dumps(assets,separators=(',',':'))+';\n'+scripts)
assert s.count('</script>')==2
Path('build').mkdir(exist_ok=True)
Path('build/index.html').write_bytes(s.encode('utf-8'))
