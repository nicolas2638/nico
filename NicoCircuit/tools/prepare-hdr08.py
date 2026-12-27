import bpy, numpy as np
from pathlib import Path
import sys
args=sys.argv[sys.argv.index('--')+1:]
src=Path(args[0]);dest=Path(args[1])
for name,file in [('forest','DayEnvironmentHDRI091_1K_HDR.exr'),('day','DaySkyHDRI069A_2K_HDR.exr')]:
 im=bpy.data.images.load(str(src/file),check_existing=False)
 im.scale(1024,512)
 a=np.empty(1024*512*4,dtype=np.float32); im.pixels.foreach_get(a)
 a=a.reshape(512,1024,4)[:,:,:3][::-1].copy()
 a=np.nan_to_num(a,nan=0,posinf=65504,neginf=0).clip(0,65504); v=a.max(axis=2); frac, exp=np.frexp(v); scale=frac*256/np.maximum(v,1e-32)
 rgb=np.clip(a*scale[:,:,None],0,255).astype('uint8'); ex=np.where(v>1e-32,exp+128,0).clip(0,255).astype('uint8')
 np.concatenate([rgb,ex[:,:,None]],axis=2).tofile(dest/(name+'.rgbe'))
 print(name, np.percentile(a,[1,50,90,99,99.9,100]))
