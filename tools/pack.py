from pathlib import Path
import json,base64,os
root=Path(__file__).resolve().parents[1]
src=root/'web'
def data(name):
 return 'data:image/svg+xml;base64,'+base64.b64encode((src/name).read_bytes()).decode()
out=root/'build'
out.mkdir(exist_ok=True)
fallback=(root/'catalogue.json')
cat=json.loads(fallback.read_text()) if fallback.exists() else {'schema':1,'items':[]}
def safejson(val):
 return json.dumps(val,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
s=(src/'index.html').read_text().replace('/*STYLE*/',(src/'style.css').read_text()).replace('/*APP*/',(src/'app.js').read_text()).replace('ICONURL',data('icon.svg')).replace('ARTURL',data('stack.svg')).replace('/*EMBED*/',safejson(cat))
(out/'Hub.html').write_text(s)
