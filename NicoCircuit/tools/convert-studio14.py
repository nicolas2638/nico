"""Blender conversion of the credited 1K Poly Haven studio photo HDRI."""
import bpy,numpy as np,sys,hashlib
from pathlib import Path
src=Path(sys.argv[sys.argv.index('--')+1]);assert hashlib.sha256(src.read_bytes()).hexdigest()=='f6a989f89432eb4eee3191364a9c1ceed195c4ec3544173a3c04fd96cb91d0ba'
im=bpy.data.images.load(str(src));assert tuple(im.size)==(1024,512)
px=np.empty(1024*512*4,np.float32);im.pixels.foreach_get(px);rgb=px.reshape(512,1024,4)[::-1,:,:3]
rgb=np.nan_to_num(rgb,nan=0,posinf=64,neginf=0).clip(0,64)
# Match the daytime scene exposure to avoid blowing out dark car paint.
mx=rgb.max(2);print('HDR source',np.quantile(mx,[.1,.5,.9,.99,1]),flush=True)
rgb*=.75/max(.15,float(np.quantile(mx,.75)))
mx=rgb.max(2);exp=np.floor(np.log2(np.maximum(mx,1e-14))).astype(int)+1
rgbe=np.zeros((512,1024,4),np.uint8);rgbe[:,:,:3]=np.floor(rgb/np.exp2(exp[...,None])*256).clip(0,255);rgbe[:,:,3]=(exp+128).clip(0,255);rgbe[mx<1e-12]=0
Path('web/assets/studio14.rgbe').write_bytes(rgbe.tobytes())
