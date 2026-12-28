"""Denoise the Cycles light atlas without blurring across unused UV space."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter,binary_dilation
import sys,zlib
a=np.load(Path(sys.argv[1]));assert a.shape==(1024,1024,3) and np.isfinite(a).all()
# The source per-triangle UV buffer defines exact coverage. A 6px margin retains
# bake dilation while preventing black voids from contaminating chart interiors.
uv=np.frombuffer(zlib.decompress(Path('web/assets/gi14-y-uv.mesh').read_bytes()),'<u2').reshape(-1,3,2)/65535
m=Image.new('L',(1024,1024),0);d=ImageDraw.Draw(m)
for tri in uv:
 if np.max(tri)==0:continue
 d.polygon([(float(x*1023),float((1-y)*1023)) for x,y in tri],fill=255)
mask=binary_dilation(np.array(m)>0,iterations=5).astype(np.float32)
w=gaussian_filter(mask,2.1)
for k in range(3):a[:,:,k]=np.divide(gaussian_filter(a[:,:,k]*mask,2.1),np.maximum(w,1e-4))
# Sky tint is subtle, not blue leather. Preserve the bounced-light luminance.
lum=np.sum(a*np.array([.2126,.7152,.0722]),axis=2,keepdims=True)
a=.17*a+.83*lum
out=np.round(np.sqrt(a.clip(0,1.15)/1.15)*255).astype('uint8')
Image.fromarray(out).save('web/assets/gi14-y.webp',lossless=True,method=6)
print('atlas bytes',Path('web/assets/gi14-y.webp').stat().st_size)
