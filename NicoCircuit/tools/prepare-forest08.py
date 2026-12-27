import json,numpy as np,pathlib,struct,io,zipfile
from PIL import Image
import argparse
cli=argparse.ArgumentParser(description='Préparer le maillage Poly Haven Tree Small 02 à partir des fichiers source CC0 et textures ambientCG')
cli.add_argument('tree_source',type=pathlib.Path);cli.add_argument('ambient_source',type=pathlib.Path);cli.add_argument('--output',type=pathlib.Path,default=pathlib.Path('web/assets'));args=cli.parse_args()
root=args.output;root.mkdir(parents=True,exist_ok=True);src=args.tree_source; g=json.load(open(src/'tree_small_02.gltf')); binary=(src/'tree_small_02.bin').read_bytes()
def data(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];dtype={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]
 return np.frombuffer(binary,dtype=dtype,offset=v.get('byteOffset',0)+a.get('byteOffset',0),count=a['count']*n).reshape(-1,n)
def savegeo(name,verts,norms,uv,indices):
 verts=np.array(verts,dtype='<f4');norms=np.array(norms,dtype='<f4');uv=np.array(uv,dtype='<f4');indices=np.array(indices,dtype='<u2').ravel()
 assert len(verts)<65536 and len(indices)%3==0 and indices.max()<len(verts)
 (root/(name+'.mesh')).write_bytes(struct.pack('<II',len(verts),len(indices))+verts.tobytes()+norms.tobytes()+uv.tobytes()+indices.tobytes())
 print(name,len(verts),len(indices)//3)
def cluster_mesh(prim,grid):
 pos=data(prim['attributes']['POSITION']); uv=data(prim['attributes']['TEXCOORD_0'] if prim['material']==2 else prim['attributes']['TEXCOORD_1']).copy()
 if prim['material']==0:uv=uv*np.array([3,.6])+np.array([0,.4])
 norm=data(prim['attributes']['NORMAL']);faces=data(prim['indices']).reshape(-1,3)
 # Geometry simplification by spatial clustering. Normals and source UVs averaged per cluster.
 # Spatial clustering averages UVs; fine source seams may be simplified.
 keys=np.floor(pos/grid+.5).astype(np.int32)
 _,inv,c=np.unique(keys,axis=0,return_inverse=True,return_counts=True)
 def avg(v):return np.stack([np.bincount(inv,weights=v[:,k],minlength=len(c))/c for k in range(v.shape[1])],axis=1)
 p=avg(pos);n=avg(norm);n/=np.maximum(1e-8,np.linalg.norm(n,axis=1,keepdims=True));t=avg(uv)
 f=inv[faces];f=f[(f[:,0]!=f[:,1])&(f[:,0]!=f[:,2])&(f[:,1]!=f[:,2])]
 a=np.sort(f,axis=1);_,pick=np.unique(a,axis=0,return_index=True);f=f[pick]
 # Geometric tree base and horizontal center, leaf positions use same coordinates.
 p[:,2]-=.67;p[:,1]+=.024
 t[:,1]=1-t[:,1]
 return p,n,t,f
for level,grid in [('near',.065),('mid',.115),('far',.24)]:
 for prim in (g['meshes'][0]['primitives'][0],g['meshes'][0]['primitives'][2]):
  p,n,u,f=cluster_mesh(prim,grid);savegeo('tree08-'+level+('-branch' if prim['material']==0 else '-trunk'),p,n,u,f)
# Derived clustered canopy based directly on original tree's leaf vertex distribution.
leaf=data(5).copy();leaf[:,2]-=.67;leaf[:,1]+=.024
rng=np.random.default_rng(20261228)
for label,grid,planes in [('near',.19,3),('mid',.35,2),('far',.60,2)]:
 key=np.floor(leaf/grid).astype(np.int16)
 _,inv,count=np.unique(key,axis=0,return_inverse=True,return_counts=True)
 means=np.stack([np.bincount(inv,weights=leaf[:,k])/count for k in range(3)],axis=1)[count>=16]
 verts=[];norms=[];uv=[];indices=[]
 for p in means:
  # Random orientation per original canopy cluster; geometry is distributed in true 3D, not a whole-tree billboard.
  rad=np.array([p[0],.35,p[2]]);rad/=max(.1,np.linalg.norm(rad))
  for j in range(planes):
   az=float(rng.uniform(0,2*np.pi))+j*2.094
   axis=np.array([np.cos(az),float(rng.uniform(-.25,.25)),np.sin(az)]);axis/=np.linalg.norm(axis)
   up=np.array([-.24*np.sin(az),.94,.24*np.cos(az)]);up/=np.linalg.norm(up)
   w=grid*float(rng.uniform(1.13,1.52));h=w*float(rng.uniform(.84,1.3))
   v0=len(verts)
   for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]:
    verts.append(p+axis*a*w*.5+up*b*h*.5);norms.append(rad)
   uv.extend([(0,0),(1,0),(1,1),(0,1)]);indices.extend([v0,v0+1,v0+2,v0,v0+2,v0+3])
 savegeo('tree08-'+label+'-leaves',verts,norms,uv,indices)
# Tree PBR textures derived from source and photo leaf alpha.
for file,out,quality in [('tree_small_02_diff_1k.jpg','tree08-trunk.jpg',81),('tree_small_02_branch_diff_1k.jpg','tree08-branch.jpg',82),('tree_small_02_branch_nor_gl_1k.jpg','tree08-bark-normal.jpg',72)]:
 im=Image.open(src/file).convert('RGB');im.thumbnail((768,768),Image.Resampling.LANCZOS);im.save(root/out,quality=quality,optimize=True)
color=Image.open(src/'tree_small_02_leaves_diff_1k.jpg').convert('RGB')
alpha=Image.open(src/'leaves_alpha.png');a=np.array(alpha,dtype=np.uint16);a=(a/257).astype(np.uint8)
color.putalpha(Image.fromarray(a,'L'))
# Source atlas has a packed uncropped opaque UV filler at right; crop a dense isolated cluster on left.
leafcard=color.crop((0,0,660,760));leafcard.thumbnail((512,640),Image.Resampling.LANCZOS);leafcard.save(root/'tree08-leaves.webp',quality=85,method=6)
# Real 1K source color and normal; roughness remains compact 512.
for asset,prefix in [('Asphalt003','asphalt'),('Grass001','grass'),('Leather026','leather'),('Wood090A','wood')]:
 with zipfile.ZipFile(args.ambient_source/(asset+'.zip')) as z:
  for term,suffix,quality in [('Color','color',76),('NormalGL','normal',73)]:
   name=next(n for n in z.namelist() if n.endswith('_'+term+'.jpg'));im=Image.open(io.BytesIO(z.read(name))).convert('RGB');im.thumbnail((1024,1024),Image.Resampling.LANCZOS);im.save(root/(prefix+'-'+suffix+'.jpg'),quality=quality,optimize=True)
