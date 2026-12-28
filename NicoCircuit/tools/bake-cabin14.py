"""Generate a physically traced diffuse-light atlas for the static Y cabin.
Run Blender 4.x at the NicoCircuit root with -- --out /tmp/tesla14.
No direct-sun bake: sky irradiance and bounced diffuse light, not fixed specular.
"""
from pathlib import Path
import bpy, json, numpy as np, zlib, math, sys
root=Path.cwd();out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(exist_ok=True,parents=True)
asset=root/'web/assets'; meta=json.loads((root/'web/tesla12-data.js').read_text().split('Object.assign(carMeshData11,')[1].strip().rstrip(');'))['model-y-2021']
raw=zlib.decompress((asset/'car11-model-y-2021.mesh').read_bytes())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=24;scene.cycles.max_bounces=5;scene.cycles.diffuse_bounces=4;scene.cycles.glossy_bounces=0;scene.cycles.transmission_bounces=0;scene.render.threads_mode='FIXED';scene.render.threads=8
scene.view_settings.view_transform='Standard'
def mat(name,rgb):
 m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=.85
 return m
dark=mat('Black cabin reflectance',(.055,.058,.06));cream=mat('Headliner cloth',(.33,.31,.27));outside=mat('Opaque shell',(.15,.16,.17));rubber=mat('Rubber',(.026,.026,.026));wood=mat('Timber',(.22,.12,.064))
target=None; target_idx=None
for p in meta['parts']:
 if any(n in p['mat'] for n in ('glass','mirror12','chrome','calipers','brakedsk','alum','metal')) and p['mat']!='interior': continue
 q=np.frombuffer(raw,'<i2',count=p['nv']*8,offset=p['off']).reshape(-1,8)
 pos=q[:,:3].astype(float)/4096;idx=np.frombuffer(raw,'<u4',count=p['ni'],offset=p['off']+p['nv']*16).reshape(-1,3)
 # exact source corners, but weld equal coordinates for UV chart connectivity.
 unique,inv=np.unique(q[:,:3],axis=0,return_inverse=True)
 verts=unique.astype(float)/4096;verts=verts[:,[0,2,1]]*[1,-1,1]
 f=inv[idx]
 # Keep degenerate source triangles in the output map, omit zero-area faces from baking.
 invalid=(f[:,0]==f[:,1])|(f[:,0]==f[:,2])|(f[:,1]==f[:,2])
 keep=np.flatnonzero(~invalid);faces=f[keep];mesh=bpy.data.meshes.new(p['mat']+' geometry');mesh.from_pydata(verts.tolist(),[],faces.tolist());mesh.update()
 ob=bpy.data.objects.new(p['mat']+str(p['wheel']),mesh);scene.collection.objects.link(ob)
 iscab=p['mat']=='interior' and p['wheel']==0
 mesh.materials.append(dark if p['mat'] in ('interior','black','black2') else rubber if p['mat']=='tires' else outside)
 if iscab:
  target=ob;target_idx=keep;target_total=len(idx);mesh.materials.append(cream);mesh.materials.append(wood)
  ctr=pos[idx[keep]].mean(1)
  for poly,c in zip(mesh.polygons,ctr):
   if c[1]>1.28:poly.material_index=1
   elif .926<c[1]<1.007 and -.95<c[2]<-.39:poly.material_index=2
 for poly in mesh.polygons:poly.use_smooth=True
assert target is not None
# The map uses the authenticated game geometry. World uses already licensed HDR daylight,
# capped to avoid baking a hard fixed sun into the rotating live scene.
rgbe=np.fromfile(asset/'day.rgbe',np.uint8).reshape(512,1024,4)
f=np.exp2(rgbe[:,:,3].astype(np.float32)-136)
rgb=np.minimum((rgbe[:,:,:3].astype(np.float32)+.5)*f[:,:,None],6.)
rgb[rgbe[:,:,3]==0]=0
rgba=np.ones((512,1024,4),np.float32);rgba[:,:,:3]=rgb
im=bpy.data.images.new('Daylight sky',width=1024,height=512,float_buffer=True);im.pixels.foreach_set(rgba[::-1].ravel());im.update()
world=bpy.data.worlds.new('Soft daylight sky');world.use_nodes=True;scene.world=world
nt=world.node_tree;tex=nt.nodes.new('ShaderNodeTexEnvironment');tex.image=im;nt.links.new(tex.outputs['Color'],nt.nodes.get('Background').inputs['Color']);nt.nodes.get('Background').inputs['Strength'].default_value=3.0
bpy.ops.mesh.primitive_plane_add(size=32,location=(0,0,-.025));bpy.context.object.data.materials.append(mat('Road bounce',(.16,.16,.16)))
# Unique UV charts solely for the diffuse light atlas.
bpy.ops.object.select_all(action='DESELECT');target.select_set(True);bpy.context.view_layer.objects.active=target
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.005,area_weight=.1);bpy.ops.object.mode_set(mode='OBJECT')
uv=target.data.uv_layers.active.data;arr=np.empty(len(uv)*2,np.float32);uv.foreach_get('uv',arr);arr=arr.reshape(-1,3,2)
assert len(arr)==len(target_idx), (len(arr),len(target_idx))
uvall=np.zeros((target_total,3,2),np.float32);uvall[target_idx]=arr
# Quantized per-corner UVs; original triangles preserve exact vertex/index order.
uvraw=np.clip(np.round(uvall*65535),0,65535).astype('<u2').tobytes();(asset/'gi14-y-uv.mesh').write_bytes(zlib.compress(uvraw,9))
img=bpy.data.images.new('Y diffuse irradiance 1024',width=1024,height=1024,float_buffer=True,alpha=False);img.colorspace_settings.name='Non-Color'
for m in target.data.materials:
 t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=img;m.node_tree.nodes.active=t
scene.render.bake.use_pass_direct=True;scene.render.bake.use_pass_indirect=True;scene.render.bake.use_pass_color=False;scene.render.bake.margin=10
print('Baking diffuse sky and four diffuse bounces to 1024 atlas',flush=True)
bpy.ops.object.bake(type='DIFFUSE',target='IMAGE_TEXTURES',save_mode='INTERNAL',use_clear=True)
px=np.empty(1024*1024*4,np.float32);img.pixels.foreach_get(px);px=px.reshape(1024,1024,4)
np.save(out/'gi14-y.npy',px[::-1,:,:3]);print('BAKE DONE',np.quantile(px[:,:,:3],[0,.1,.25,.5,.75,.9,.99,1]),flush=True)
