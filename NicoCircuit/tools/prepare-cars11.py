# Source GLB files are identified by an exact SHA-256 in data/car11-provenance.json.
# Requires Blender 4.x; produces intermediate meshes and material metadata.
import bpy,sys,os,json,math,struct,numpy as np
from pathlib import Path
from mathutils import Vector
from collections import defaultdict
ARGS=sys.argv[sys.argv.index('--')+1:]
if len(ARGS)<3:raise SystemExit('blender -b --python tools/prepare-cars11.py -- SOURCE_DIR OUTPUT_DIR charger skyline ...')
SRC=Path(ARGS[0]).resolve()
OUT=Path(ARGS[1]).resolve();OUT.mkdir(parents=True,exist_ok=True)
# source front axis (Blender coordinates); lengths in metres
cfg={'charger':(False,5.28),'skyline':(False,4.60),'supra':(False,4.51),'rx7':(False,4.28),'z350':(True,4.31),'challenge':(False,5.02),'mustang':(False,4.74),'nsx':(False,4.43),'lykan':(True,4.48)}
def readglb(p):
 b=p.read_bytes(); n=struct.unpack_from('<I',b,12)[0]; d=json.loads(b[20:20+n]); return d,b[28+n:]
def basis(v,axis): return v[:,[1,2,0]] if axis else v[:,[0,2,1]]*[-1,1,1]
def npco(ob):
 me=ob.data;a=np.empty((len(me.vertices),3),np.float32);me.vertices.foreach_get('co',a.ravel());M=np.array(ob.matrix_world);return a@M[:3,:3].T+M[:3,3]
def vec_bounds(ob,axis):a=basis(npco(ob),axis);return a.min(0),a.max(0)
def meshdata(ob,axis):
 me=ob.data
 me.calc_loop_triangles()
 verts=basis(npco(ob),axis)
 # corner normals are smooth across triangulated source seams.
 nor=np.empty((len(me.corner_normals),3),np.float32);me.corner_normals.foreach_get('vector',nor.ravel());M=np.array(ob.matrix_world)[:3,:3]
 nor=basis(nor@np.linalg.inv(M),axis);nor/=np.maximum(np.linalg.norm(nor,axis=1,keepdims=True),1e-8)
 tri=np.empty((len(me.loop_triangles),3),np.int32);me.loop_triangles.foreach_get('loops',tri.ravel())
 vi=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',vi)
 uv=np.zeros((len(me.loops),2),np.float32)
 if me.uv_layers.active:me.uv_layers.active.data.foreach_get('uv',uv.ravel())
 mats=np.empty(len(me.loop_triangles),np.int32);me.loop_triangles.foreach_get('material_index',mats)
 return verts, nor, tri, vi, uv, mats
def wheelgroup(k,ob,mat,center,extent):
 n=(ob.name+' '+mat+' '+(ob.parent.name if ob.parent else '')).lower()
 if k=='skyline': return ob.name in ('Object_13','Object_14')
 if k=='rx7': return ob.parent and ob.parent.name.startswith('Circle.0')
 if k=='nsx': return ob.parent and ob.parent.name.startswith('Circle.')
 if k=='supra': return ('mycar-wheel' in n or 'tire' in n or 'jantes' in n)
 if k=='mustang': return any(x in n for x in ('wheel','tread','sidewall')) and 'steering' not in n and 'axle' not in n
 if k=='z350': return any(x in n for x in ('pneu','jente','jante','roue av','roue ar')) and 'inerieur' not in n
 if k=='challenge': return ob.name in ('Object_2','Object_3','Object_4','Object_8','Object_11')
 if k=='lykan': return ob.name in ('Object_10','Object_12','Object_16','Object_18','Object_20','Object_22')
 return False
def process(k):
 axis,L=cfg[k];p=SRC/(k+'.glb');d,glb_bin=readglb(p)
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(p));bpy.context.scene.frame_set(0)
 obs=[o for o in bpy.context.scene.objects if o.type=='MESH' and not(k=='lykan' and (o.name in ('Object_14','Icosphere') or len(o.data.polygons)<1))]
 # Use actual transformed vertices, not rotated local AABBs.
 bounds=[vec_bounds(o,axis) for o in obs];lo=np.min([v[0] for v in bounds],0);hi=np.max([v[1] for v in bounds],0)
 if (hi-lo)[2] < (hi-lo)[0]:raise ValueError((k,lo,hi))
 scale=L/(hi[2]-lo[2]);offset=(lo+hi)/2;offset[1]=lo[1]
 print('NORMALIZE',k,lo,hi,(hi-lo)*scale,'meshes',len(obs),flush=True)
 total=sum(len(o.data.polygons) for o in obs);target=55000;ratio=min(1.,target/total)
 # Keep source detail where possible; preserve UVs, per-material boundaries and glass.
 for o in obs:
  if ratio<.98 and len(o.data.polygons)>180:
   bpy.context.view_layer.objects.active=o;mod=o.modifiers.new('Mobile LOD','DECIMATE');mod.ratio=max(.02,min(1,max(180,ratio*len(o.data.polygons))/len(o.data.polygons)))
   try:bpy.ops.object.modifier_apply(modifier=mod.name)
   except: o.modifiers.remove(mod)
 # group triangles by material, with separate hubs wherever original parts can be identified.
 groups=defaultdict(list)
 for ob in obs:
  v,n,tri,vi,uv,ms=meshdata(ob,axis);v=(v-offset)*scale;pv=v[vi[tri]]
  cen=(v.min(0)+v.max(0))/2;ext=v.max(0)-v.min(0)
  for mid in np.unique(ms):
   mat=ob.data.materials[int(mid)];name=mat.name if mat else 'default'
   idx=np.where(ms==mid)[0]
   if len(idx)==0:continue
   pvs=pv[idx];cs=pvs.mean(1)
   wheels=wheelgroup(k,ob,name,cen,ext)
   # For atlas-bound Charger, select only tire-like connected islands via mesh edges.
   wg=np.zeros(len(idx),np.int8)
   if k=='charger' and ob.name.endswith('.001'):
    _,remap=np.unique(np.round(v*10000).astype(np.int32),axis=0,return_inverse=True)
    uf=np.arange(remap.max()+1)
    def find(i):
     while uf[i]!=i:uf[i]=uf[uf[i]];i=uf[i]
     return i
    for a0,b0,c0 in remap[vi[tri]]:
     r=find(a0);uf[find(b0)]=r;uf[find(c0)]=r
    labels=np.array([find(x) for x in remap])
    wl=set()
    for label in np.unique(labels):
     vv=v[labels==label];a=vv.min(0);b=vv.max(0);c=(a+b)/2
     if b[1]<.73 and b[2]-a[2]<.8 and min(abs(c[2]+1.664),abs(c[2]-1.234))<.17 and (abs(c[0])>.55 or b[0]-a[0]>1.4):wl.add(label)
    valid=np.isin(labels[vi[tri[idx,0]]],list(wl))&(np.abs(cs[:,0])>.49)
    wg[valid]=1+(cs[valid,0]>0).astype(np.int8)+2*(cs[valid,2]>0).astype(np.int8)
   elif k=='charger' and ob.name=='Dodge Charger RT_Texture_0':
    valid=(np.abs(cs[:,0])>.65)&(np.abs(cs[:,1]-.333)<.10)&((np.abs(cs[:,2]+1.664)<.11)|(np.abs(cs[:,2]-1.234)<.11))
    wg[valid]=1+(cs[valid,0]>0).astype(np.int8)+2*(cs[valid,2]>0).astype(np.int8)
   elif wheels:
    # Each source wheel material can contain all four corners; split by quadrant.
    valid=(np.abs(cs[:,0])>(hi[0]-lo[0])*scale*.22)&(cs[:,1]<(hi[1]-lo[1])*scale*.64)&(np.abs(cs[:,2])>L*.12)
    wg[valid]=1+(cs[valid,0]>0).astype(np.int8)+2*(cs[valid,2]>0).astype(np.int8)
   for g in np.unique(wg):
    ix=idx[wg==g];lp=tri[ix].reshape(-1);pos=v[vi[lp]];norm=n[lp];tex=uv[lp]
    rows=np.column_stack([np.round(pos*4096),np.round(norm*32760),np.round(np.clip(tex,-7.8,7.8)*4096)]).astype(np.int16)
    groups[(name,int(g))].append(rows)
 # derive exported material parameters and texture references from the original author GLTF.
 mats={m.get('name','default'):m for m in d.get('materials',[])}
 images={};materials={}
 def img(tix,role):
  tid=d['textures'][tix]['source'];key=f'car11-{k}-{tid}-{role}.webp'
  if key not in images:
   im=d['images'][tid];v=d['bufferViews'][im['bufferView']];data=glb_bin[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
   (SRC/(key+'.source')).write_bytes(data);images[key]=1
  return key
 for (mat,g) in groups:
  if mat in materials:continue
  m=mats.get(mat,{});pbr=m.get('pbrMetallicRoughness',{});c=pbr.get('baseColorFactor',[1,1,1,1]);col=c[:3];opacity=c[3]
  metal=pbr.get('metallicFactor',1);rough=pbr.get('roughnessFactor',1)
  paint=(k=='skyline' and mat=='Material.001') or (k=='rx7' and mat=='Material.007') or (k=='supra' and mat in ('car_paint_nardo','carro')) or (k=='z350' and mat=='Lack') or (k=='challenge' and mat=='pCube157SG') or (k=='nsx' and mat=='Material.003') or (k=='mustang' and mat in ('Door','Bonnet','Sideskirt','BumperFront','Vent','Tailgate','BumperRear','Body')) or (k=='lykan' and mat=='Material.001')
  spec={'rgb':col,'a':opacity,'metal':metal,'rough':rough,'paint':paint,'alpha':m.get('alphaMode','OPAQUE'),'cut':m.get('alphaCutoff',.5),'double':m.get('doubleSided',False)}
  if 'baseColorTexture' in pbr:spec['map']=img(pbr['baseColorTexture']['index'],'base')
  if 'metallicRoughnessTexture' in pbr:spec['mr']=img(pbr['metallicRoughnessTexture']['index'],'mr')
  if 'normalTexture' in m:spec['normal']=img(m['normalTexture']['index'],'normal')
  if 'emissiveTexture' in m:spec['em']=img(m['emissiveTexture']['index'],'base')
  if m.get('emissiveFactor'):spec['emit']=m['emissiveFactor']
  materials[mat]=spec
 out=bytearray();entries=[];hubs=defaultdict(list);ntri=0
 for (mat,g),rows in groups.items():
  rows=np.concatenate(rows,axis=0)
  unique,inv=np.unique(rows,axis=0,return_inverse=True)
  nv=len(unique);ni=len(inv);ntri+=ni//3
  # all integer buffers, little endian, 4-byte alignment.
  off=len(out);out.extend(unique.astype('<i2').tobytes());out.extend(inv.astype('<u4').tobytes())
  entries.append({'mat':mat,'wheel':g,'nv':nv,'ni':ni,'off':off})
  if g:hubs[g].append(unique[:,:3].astype(float)/4096)
 piv={}
 for g,pts in hubs.items():
  a=np.concatenate(pts,axis=0);p=(a.min(0)+a.max(0))/2;piv[str(g)]=[float(x) for x in p]+[float((a.max(0)-a.min(0))[1]/2)]
 if k=='charger':
  piv={str(g):[(-1 if g%2 else 1)*(.78 if g<3 else .79),.333,-1.664 if g<3 else 1.234,.333] for g in hubs}
 (OUT/f'car11-{k}.mesh').write_bytes(out)
 meta={'sourceTris':total,'triangles':ntri,'dims':((hi-lo)*scale).tolist(),'parts':entries,'materials':materials,'hubs':piv}
 (SRC/f'{k}-mesh.json').write_text(json.dumps(meta,separators=(',',':')))
 print('OUTPUT',k,ntri,len(out),'hubs',piv,flush=True)
for k in ARGS[2:]:
 try:process(k)
 except Exception as e:
  import traceback; traceback.print_exc()
