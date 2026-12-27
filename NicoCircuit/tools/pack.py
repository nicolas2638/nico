from pathlib import Path
import json
web=Path('web')
s=(web/'index.html').read_text(encoding='utf-8')
code=['tracks','cars','systems23','commands','engine','models','coachwork','instruments','screens23','cockpit23','interior','world','console','app']
scripts='\n'.join((web/(name+'.js')).read_text(encoding='utf-8') for name in code)
license_data=Path('LICENCES.txt').read_text(encoding='utf-8')
s=s.replace('/*STYLE*/',(web/'style.css').read_text(encoding='utf-8')).replace('/*THREE*/',(web/'three.min.js').read_text(encoding='utf-8')).replace('/*GAME*/','"use strict";\nconst CREDITS='+json.dumps(license_data)+';\n'+scripts)
assert s.count('</script>')==2
Path('build').mkdir(exist_ok=True)
Path('build/index.html').write_bytes(s.encode('utf-8'))
