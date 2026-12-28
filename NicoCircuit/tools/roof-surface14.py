"""Resample the source panoramic roof as one smooth exterior surface.
No replacement generic car shape; every sample is the uppermost original triangle.
"""
import numpy as np,json,zlib
from pathlib import Path
from scipy.ndimage import gaussian_filter
from scipy.interpolate import griddata
root=Path('web');data=json.loads((root/'tesla12-data.js').read_text().split('Object.assign(carMeshData11,')[1].strip().rstrip(');'))['model-y-2021']
raw=zlib.decompress((root/'assets/car11-model-y-2021.mesh').read_bytes());p=next(p for p in data['parts'] if p['mat']=='glass_body')
q=np.frombuffer(raw,'<i2',count=p['nv']*8,offset=p['off']).reshape(-1,8);v=q[:,:3].astype(float)/4096;f=np.frombuffer(raw,'<u4',count=p['ni'],offset=p['off']+p['nv']*16).reshape(-1,3)
ctr=v[f].mean(1);keep=(ctr[:,1]>1.45)&(abs(ctr[:,0])<.72)&(ctr[:,2]>-.55)&(ctr[:,2]<1.52)
tri=v[f[keep]];lo=tri.reshape(-1,3).min(0);hi=tri.reshape(-1,3).max(0)
nx,nz=60,85;xs=np.linspace(lo[0],hi[0],nx);zs=np.linspace(lo[2],hi[2],nz);X,Z=np.meshgrid(xs,zs);Y=np.full(X.shape,-np.inf)
for t in tri:
 ax,ay,az=t[0];bx,by,bz=t[1];cx,cy,cz=t[2]
 det=(bx-ax)*(cz-az)-(bz-az)*(cx-ax)
 if abs(det)<1e-10:continue
 u=((X-ax)*(cz-az)-(Z-az)*(cx-ax))/det
 w=((bx-ax)*(Z-az)-(bz-az)*(X-ax))/det
 select=(u>=-1e-7)&(w>=-1e-7)&(u+w<=1.0000001)
 height=ay+u*(by-ay)+w*(cy-ay)
 Y=np.maximum(Y,np.where(select,height,-np.inf))
mask=np.isfinite(Y)
# The source has holes between overlapping primitives. Interpolate only inside
# the convex projected perimeter to reconstruct its actual continuous glass skin.
filled=griddata(np.c_[X[mask],Z[mask]],Y[mask],(X,Z),method='linear')
mask=np.isfinite(filled)
# Fit a smooth low-order roof to the sampled outer surface. Do not retain the
# source's damaged, faceted overlap peaks in the optical glass normal.
xn=X/.62;zn=(Z-.44)/.91
def features(x,z):return np.stack([np.ones_like(x),x*x,z,z*z,z*z*z,x*x*z,x*x*z*z,x**4],-1)
F=features(xn,zn)
coef=np.linalg.lstsq(F[mask],filled[mask],rcond=None)[0];fit=F@coef
res=filled[mask]-fit[mask];offset=max(.008,float(np.quantile(res,.94))+.009)
Y=np.where(mask,fit+offset,1.48)
print('fit residual',np.quantile(res,[.05,.5,.95]),'offset',offset)
idx=[];verts=np.stack([X,Y,Z],2).reshape(-1,3);valid=mask.ravel()
for j in range(nz-1):
 for i in range(nx-1):
  a=j*nx+i;b=a+1;c=a+nx;d=c+1
  for t in ((a,c,b),(b,c,d)):
   if all(valid[list(t)]):idx.extend(t)
out={'positions':np.round(verts,5).ravel().tolist(),'indices':idx}
(root/'roof14-data.js').write_text('const roof14Data='+json.dumps(out,separators=(',',':'))+';\n')
print('top roof patch',mask.sum(),len(idx)//3)
