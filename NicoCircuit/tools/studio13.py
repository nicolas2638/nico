"""Generate a small original studio HDR lighting map, no external image."""
from pathlib import Path
import numpy as np
W,H=1024,512
u,v=np.meshgrid(np.linspace(-np.pi,np.pi,W,endpoint=False),np.linspace(np.pi/2,-np.pi/2,H))
def wrap(e):return (e+np.pi)%(2*np.pi)-np.pi
# Design light panels placed on a 360° studio dome.
rgb=np.stack([.105+.14*np.maximum(0,np.sin(v)),.12+.14*np.maximum(0,np.sin(v)),.15+.16*np.maximum(0,np.sin(v))],axis=2)
for az,el,w,h,lum,color in [(-.75,.61,.8,.27,5.5,[1,.94,.87]),(1.35,.49,.8,.34,4.2,[.87,.94,1]),(2.6,.37,.31,.59,3.8,[1,.98,.92]),(-2.2,.27,.25,.53,2.1,[.78,.85,1]),(0,1.15,1.55,.18,4.6,[1,1,1])]:
 l=np.exp(-((wrap(u-az)/w)**6+((v-el)/h)**6))*lum*.60
 rgb+=l[...,None]*np.array(color)
# RGBE mantissa/exponent encoding compatible with environment06.
mx=rgb.max(2);exp=np.floor(np.log2(mx)).astype(int)+1
rgbe=np.zeros((H,W,4),np.uint8);rgbe[:,:,:3]=np.floor(rgb/np.exp2(exp[...,None])*256).clip(0,255);rgbe[:,:,3]=(exp+128).clip(0,255)
Path('web/assets/studio13.rgbe').write_bytes(rgbe.tobytes())
