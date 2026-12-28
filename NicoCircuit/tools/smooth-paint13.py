"""Smooth coincident paint normals, preserving sharp panel edges.
Original mesh vertices, indices, materials and UVs are untouched.
"""
import json,zlib
from pathlib import Path
import numpy as np
root=Path.cwd()/'web'
meta=json.loads((root/'tesla12-data.js').read_text().split('Object.assign(carMeshData11,')[1].strip().rstrip(');'))
for name, data in meta.items():
 path=root/'assets'/f'car11-{name}.mesh';raw=bytearray(zlib.decompress(path.read_bytes()))
 for p in data['parts']:
  if not data['materials'][p['mat']]['paint']:continue
  q=np.frombuffer(raw,'<i2',count=p['nv']*8,offset=p['off']).reshape(-1,8)
  xyz=q[:,:3].copy();n=q[:,3:6].astype(float)/32760
  normal=n/np.linalg.norm(n,axis=1,keepdims=True).clip(1e-8)
  _,inv=np.unique(xyz,axis=0,return_inverse=True)
  ordering=np.argsort(inv);starts=np.r_[0,np.flatnonzero(np.diff(inv[ordering]))+1,len(inv)]
  new=normal.copy()
  for a,b in zip(starts[:-1],starts[1:]):
   if b-a<2:continue
   ids=ordering[a:b];nn=normal[ids];similar=nn@nn.T>0.72
   # Only smooth compatible normals, retaining opposing faces and sharp edges.
   w=np.where(similar,np.maximum(0.,nn@nn.T)**4,0)
   v=w@nn;new[ids]=v/np.linalg.norm(v,axis=1,keepdims=True).clip(1e-8)
  q[:,3:6]=np.round(new.clip(-1,1)*32760).astype('<i2')
  print(name,p['mat'],'smoothed',len(xyz),'vertices')
 path.write_bytes(zlib.compress(raw,9))
