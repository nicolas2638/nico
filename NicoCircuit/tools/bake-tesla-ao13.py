"""Bake short-range ambient occlusion on the exact game meshes using Blender BVH.
Run from NicoCircuit: blender -b --python tools/bake-tesla-ao13.py.
Output is one zlib-compressed unsigned byte per vertex in original part order.
No engine/runtime dependency on Blender, no external assets.
"""
import json, math, zlib
from pathlib import Path
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOT=Path.cwd()
assets=ROOT/'web/assets'
meta=json.loads((ROOT/'web/tesla12-data.js').read_text().split('Object.assign(carMeshData11,')[1].strip().rstrip(');'))
for name, data in meta.items():
 raw=zlib.decompress((assets/f'car11-{name}.mesh').read_bytes())
 parts=[];vs=[];faces=[];offset=0
 for part in data['parts']:
  n=part['nv'];q=np.frombuffer(raw,'<i2',count=n*8,offset=part['off']).reshape(-1,8)
  xyz=q[:,:3].astype(float)/4096;norm=q[:,3:6].astype(float)/32760
  idx=np.frombuffer(raw,'<u4',count=part['ni'],offset=part['off']+n*16).reshape(-1,3)
  parts.append((part,xyz,norm))
  # Transparent windows do not occlude light; the cabin and opaque body do.
  if not any(w in part['mat'].lower() for w in ('glass','vidre','mirror12','chrome_rear_lights')):
   vs.extend(tuple(x) for x in xyz);faces.extend(tuple(int(i)+offset for i in f) for f in idx);offset+=len(xyz)
 tree=BVHTree.FromPolygons(vs,faces,all_triangles=True)
 result=bytearray()
 for part,xyz,norm in parts:
  material=part['mat'].lower()
  # Local creases, contact areas, seams and cavities. Preserve bright paint
  # and avoid dark baked exterior lighting on reflective parts.
  skip=any(w in material for w in ('glass','vidre','chrome','mirror','headlight','light','lcd'))
  results=np.full(len(xyz),255,np.uint8)
  if not skip:
   is_inside=(name=='model-y-2021' and material=='interior') or any(w in material for w in ('inter','seat','steer','dvor','dashboard','plast','leather','carpet','alcantar'))
   distance=.20 if is_inside else .10
   # Nine fixed cosine-weighted directions, same world-space sample scheme.
   for i,(p,n) in enumerate(zip(xyz,norm)):
    no=Vector(n);l=no.length
    if l<.5:continue
    no.normalize()
    u=no.cross(Vector((0,0,1) if abs(no.z)<.82 else (1,0,0))).normalized();v=no.cross(u)
    pos=Vector(p)+no*.002
    occlusion=0.
    for j in range(9):
     a=j*2.39996323;r=math.sqrt((j+.5)/9)
     d=no*math.sqrt(1-r*r)+u*(r*math.cos(a))+v*(r*math.sin(a))
     loc,_,_,dist=tree.ray_cast(pos,d,distance)
     if loc is not None and dist>.0005:occlusion+=(1.-dist/distance)**.7
    f=1-(.72 if is_inside else .38)*occlusion/9
    results[i]=round(255*max(.30,f))
  result.extend(results.tobytes())
  print(name,material,'AO',int(results.min()),round(float(results.mean())),flush=True)
 out=assets/f'ao13-{name}.mesh';out.write_bytes(zlib.compress(result,9))
 print('AO',name,len(result),out.stat().st_size,flush=True)
