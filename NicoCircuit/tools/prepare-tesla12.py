# Source GLB files are identified by an exact SHA-256 in data/tesla12-provenance.json.
# Requires Blender 4.x; produces intermediate meshes and material metadata.
import bpy,sys,os,json,math,struct,numpy as np
from pathlib import Path
from mathutils import Vector
from collections import defaultdict
ARGS=sys.argv[sys.argv.index('--')+1:]
if len(ARGS)<3:raise SystemExit('blender -b --python tools/prepare-tesla12.py -- SOURCE_DIR OUTPUT_DIR charger skyline ...')
SRC=Path(ARGS[0]).resolve()
OUT=Path(ARGS[1]).resolve();OUT.mkdir(parents=True,exist_ok=True)
# source front axis (Blender coordinates); lengths in metres
cfg={'model-y-2021':(False,4.751),'model3':('reverseY',4.694),'models':(True,4.97)}
def readglb(p):
 b=p.read_bytes(); n=struct.unpack_from('<I',b,12)[0]; d=json.loads(b[20:20+n]); return d,b[28+n:]
def basis(v,axis): return v[:,[0,2,1]]*[1,1,-1] if axis=='reverseY' else v[:,[1,2,0]] if axis else v[:,[0,2,1]]*[-1,1,1]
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
 if k=='model-y-2021':return mat in ('wheels','tires')
 if k=='model3':return ob.name.lower().startswith('wheels')
 if k=='models':return mat in ('goma_roda','croma_roda')
 return False
def process(k):
 axis,L=cfg[k];p=SRC/(k+'.glb');d,glb_bin=readglb(p)
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(p));bpy.context.scene.frame_set(0)
 obs=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.polygons)>2
 and not(k=='model-y-2021' and o.name in ('37_interior_0','92_interior_0'))
 and not(k=='models' and o.name.startswith('Box020'))]
 # Join the source body primitives before simplification: the subdivided
 # shell was split into several index buffers, and independent decimation
 # would leave coincident seam surfaces and gaps.
 if k=='model-y-2021':
  shell=[o for o in obs if len(o.data.materials) and o.data.materials[0].name=='body']
  bpy.ops.object.select_all(action='DESELECT')
  for o in shell:o.select_set(True)
  bpy.context.view_layer.objects.active=shell[0]
  bpy.ops.object.join()
  bpy.context.scene.frame_set(0)
  obs=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.polygons)>2 and o.name not in ('37_interior_0','92_interior_0')]
 # Use actual transformed vertices, not rotated local AABBs.
 bounds=[vec_bounds(o,axis) for o in obs];lo=np.min([v[0] for v in bounds],0);hi=np.max([v[1] for v in bounds],0)
 if (hi-lo)[2] < (hi-lo)[0]:raise ValueError((k,lo,hi))
 scale=L/(hi[2]-lo[2]);offset=(lo+hi)/2;offset[1]=lo[1]
 print('NORMALIZE',k,lo,hi,(hi-lo)*scale,'meshes',len(obs),flush=True)
 total=sum(len(o.data.polygons) for o in obs);target={'model-y-2021':100000,'model3':105000,'models':80000}[k];ratio=min(1.,target/total)
 # Keep source detail where possible; preserve UVs, per-material boundaries and glass.
 for o in obs:
  if ratio<.98 and len(o.data.polygons)>180:
   bpy.context.view_layer.objects.active=o
   if o.data.users>1:o.data=o.data.copy()
   # The untextured Y source has disconnected duplicate vertices in some
   # wheel/brake and body parts; weld exact seams so decimation can act.
   if k=='model-y-2021' and len(o.data.polygons)>9000:
    import bmesh
    b=bmesh.new();b.from_mesh(o.data)
    co=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',co)
    span=max(1e-10,float(np.ptp(co.reshape(-1,3),axis=0).max()))
    bmesh.ops.remove_doubles(b,verts=list(b.verts),dist=span*0.000035)
    b.to_mesh(o.data);b.free();o.data.update()
   mod=o.modifiers.new('Mobile LOD','DECIMATE');mat=o.data.materials[0].name if len(o.data.materials) and o.data.materials[0] else ''
   priority=1.0
   if k=='model-y-2021':
    priority=7.6 if mat=='body' else 3.2 if mat=='interior' else .58 if mat in ('wheels','tires','brakedsk','calipers','calipers2','alum','metal') else 1
   elif k=='model3':
    priority=3.0 if mat=='primary' else 1.5 if mat.startswith('primary') or 'Seat_Leather' in mat or 'movsteer' in mat or mat=='LCDs.0' else .85
   mod.ratio=max(.012,min(1,max(120,ratio*priority*len(o.data.polygons))/len(o.data.polygons)))
   try:bpy.ops.object.modifier_apply(modifier=mod.name)
   except Exception as e:
    print('DECIMATE FAILED',o.name,str(e),flush=True);o.modifiers.remove(mod)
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
   # Keep the actual mirror face source mesh, rather than a floating plane.
   if (k=='model-y-2021' and ob.name in ('85_chrome_0','49_chrome_0')) or (k=='model3' and name=='mirror_inside.0'):
    center=(k=='model-y-2021' and ob.name=='49_chrome_0') or (k=='model3' and ob.name.startswith('mirror_inside_'))
    codes=np.zeros(len(idx),np.int8) if center else np.where(cs[:,0]<0,1,2)
    for code in np.unique(codes):
     ix=idx[codes==code];lp=tri[ix].reshape(-1);pos=v[vi[lp]];norm=n[lp];tex=uv[lp]
     alias=['mirror12_center','mirror12_left','mirror12_right'][code]
     rows=np.column_stack([np.round(pos*4096),np.round(norm*32760),np.round(np.clip(tex,-7.8,7.8)*4096)]).astype(np.int16)
     groups[(alias,0)].append(rows)
    continue
   wheels=wheelgroup(k,ob,name,cen,ext)
   # For atlas-bound Charger, select only tire-like connected islands via mesh edges.
   wg=np.zeros(len(idx),np.int8)
   if k=='model3' and (ob.name.startswith('movsteer_1.0_') or ob.name.startswith('aluminium_movsteer')):
    wg[:]=5
   elif k=='model-y-2021' and ob.name=='43_interior_0':
    # The source Y interior includes detached steering ring, spokes and buttons.
    # Split by connected components before creating the steering pivot.
    _,remap=np.unique(np.round(v*7000).astype(np.int32),axis=0,return_inverse=True)
    uf=np.arange(remap.max()+1)
    def find(i):
     while uf[i]!=i:uf[i]=uf[uf[i]];i=uf[i]
     return i
    for a0,b0,c0 in remap[vi[tri]]:
     r=find(a0);uf[find(b0)]=r;uf[find(c0)]=r
    labels=np.array([find(x) for x in remap])
    wl=set()
    for label in np.unique(labels):
     vv=v[labels==label];a=vv.min(0);b=vv.max(0);c=(a+b)/2;sz=b-a
     if -.56<c[0]<-.15 and .86<c[1]<1.13 and -.57<c[2]<-.28 and sz[0]<.46 and sz[1]<.43 and sz[2]<.24:wl.add(label)
    wg[np.isin(labels[vi[tri[idx,0]]],list(wl))]=5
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
  m=mats.get(('chrome' if k=='model-y-2021' else 'mirror_inside.0') if mat.startswith('mirror12_') else mat,{});pbr=m.get('pbrMetallicRoughness',{});c=pbr.get('baseColorFactor',[1,1,1,1]);col=c[:3];opacity=c[3]
  metal=pbr.get('metallicFactor',1);rough=pbr.get('roughnessFactor',1)
  paint=(k=='model-y-2021' and mat=='body') or (k=='model3' and mat in ('primary','primary.001','primary.002')) or (k=='models' and mat.startswith('metalic'))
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
  if mat.startswith('mirror12_'):
   pos=rows[:,:3].astype(float);lo=pos.min(0);hi=pos.max(0)
   rows[:,6:8]=np.round((pos[:,:2]-lo[:2])/np.maximum(hi[:2]-lo[:2],1)*4096).astype(np.int16)
  unique,inv=np.unique(rows,axis=0,return_inverse=True)
  nv=len(unique);ni=len(inv);ntri+=ni//3
  # all integer buffers, little endian, 4-byte alignment.
  off=len(out);out.extend(unique.astype('<i2').tobytes());out.extend(inv.astype('<u4').tobytes())
  entries.append({'mat':mat,'wheel':g,'nv':nv,'ni':ni,'off':off})
  if g:hubs[g].append(unique[:,:3].astype(float)/4096)
 piv={}
 for g,pts in hubs.items():
  a=np.concatenate(pts,axis=0);p=(a.min(0)+a.max(0))/2;piv[str(g)]=[float(x) for x in p]+[float((a.max(0)-a.min(0))[1]/2)]

 if '5' in piv:
  piv['5']= [-.356,1.015,-.37,.175] if k=='model-y-2021' else [-.419,.825,-.575,.175]
 (OUT/f'car11-{k}.mesh').write_bytes(out)
 meta={'sourceTris':total,'triangles':ntri,'dims':((hi-lo)*scale).tolist(),'parts':entries,'materials':materials,'hubs':piv}
 (SRC/f'{k}-mesh.json').write_text(json.dumps(meta,separators=(',',':')))
 print('OUTPUT',k,ntri,len(out),'hubs',piv,flush=True)
for k in ARGS[2:]:
 try:process(k)
 except Exception as e:
  import traceback; traceback.print_exc()
