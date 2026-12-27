"""Rebuild web/tracks.js from bacinger/f1-circuits, file hash in LICENCES.txt."""
import math, json, pathlib, sys
data = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
names = {'Spa Francorchamps':'Spa-Francorchamps', 'Scarperia e San Piero':'Mugello', 'Dix':'Watkins Glen','São Paulo':'Interlagos','Nürburg':'Nürburgring','Mexico City':'Mexico','Sochi':'Sotchi','Johannesburg':'Kyalami','Montreal':'Montréal','Singapore':'Singapour','Barcelona':'Barcelone','Jeddah':'Djeddah','Baku':'Bakou','Yas Marina':'Abou Dabi'}
order='be-1925 it-1922 mc-1929 jp-1962 it-1953 gb-1948 br-1940 nl-1948 es-1991 fr-1969'.split()
tracks=[]
for f in data['features']:
 p=f['properties']
 key=p['id']
 pts=f['geometry']['coordinates'][:-1]
 if key=='mc-1929':
  pts=pts[116:]+pts[:116]
 x0,y0=pts[0]
 coords=[]
 for x,y in pts:
  q=[round((x-x0)*1113200*math.cos(math.radians(y0))),round((y0-y)*1112000)]
  if not coords or math.dist(q,coords[-1])>9: coords.append(q)
 tracks.append(dict(id=key,name=names.get(p['Location'],p['Location']),full=p['Name'],length=p['length'],xy=coords))
tracks.sort(key=lambda t: order.index(t['id']) if t['id'] in order else 100)
pathlib.Path('web/tracks.js').write_text('const ROUTES='+json.dumps(tracks, ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
