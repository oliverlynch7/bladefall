from pathlib import Path
import sys
import os
source=Path(__file__).resolve().parent
w=Path(os.getenv('SCULPT_CACHE',source/'cache'))
w.mkdir(parents=True,exist_ok=True)
sys.path.insert(0,str(w/'mesh-libs'))
import numpy as np, fast_simplification as fast
from skimage.measure import marching_cubes
from scipy.spatial.transform import Rotation
from scipy.ndimage import map_coordinates
import json,gzip,base64
def rgb(c):
 return np.array([int(c[i:i+2],16) for i in (0,2,4)],dtype=np.float32)
def sat(t):return np.clip(t,0.,1.)
def ss(a,b,t):
 q=sat((t-a)/(b-a))
 return q*q*(3-2*q)
def mix(l,r,w):return l+(r-l)*w
class Field:
 def __init__(self,lo,hi,dx):
  self.lo=np.array(lo,dtype='f');self.dx=dx
  self.axes=[np.arange(x,y+dx*.9,dx,dtype='f') for x,y in zip(lo,hi)]
  shape=tuple(len(a) for a in self.axes)
  self.d=np.full(shape,dx*18,dtype='f');self.c=np.zeros((*shape,3),np.uint8)
 def form(self,c,p,s,k=.05,rot=(0,0,0),power=2,cut=False,mirror=False,pin=0,basis=None):
  p=np.array(p);s=np.array(s);m=Rotation.from_euler('xyz',rot,degrees=True).as_matrix() if basis is None else basis
  extent=abs(m)@s+max(k,.038)+self.dx*4
  ix=tuple(slice(*np.searchsorted(a,[v-e,v+e]))for a,v,e in zip(self.axes,p,extent))
  f=self.d[ix];color=self.c[ix]
  x,y,z=np.ix_(*[a[b]-np.float32(v) for v,a,b in zip(p,self.axes,ix)])
  m=m.astype('f')
  def axis(i):return (x*m[0,i]+y*m[1,i]+z*m[2,i])/np.float32(s[i])
  u,v,h=axis(0),axis(1),axis(2)
  if pin:
   r=np.clip(1+pin*v,.38,1.7);u=u/r;h=h/r
  if power==2:dist=(np.sqrt(u*u+v*v+h*h)-1)*np.float32(s.min())
  else:dist=((abs(u)**power+abs(v)**power+abs(h)**power)**(1./power)-1)*np.float32(s.min())
  if cut:dist=-dist
  a=sat(.5+.5*(f-dist)/max(k,1e-5)*(-1 if cut else 1))
  f[:]=mix(f,dist,a)+(1 if cut else -1)*k*a*(1-a)
  if c:color[:]=mix(color,rgb(c),a[...,None])
  if mirror:
   A=np.diag([-1,1,1])
   self.form(c,A@p,s,k,power=power,cut=cut,pin=pin,basis=A@m@A)
 def link(self,c,a,b,r,k=.05,mirror=False,pin=0,ext=0):
  a=np.array(a);b=np.array(b);unit=(b-a)/np.linalg.norm(b-a);n=np.cross(unit,(0,0,1))
  if np.linalg.norm(n)<.01:n=np.cross(unit,(1,0,0))
  n/=np.linalg.norm(n);m=np.array([n,unit,np.cross(n,unit)]).T
  w1,w2=r if isinstance(r,tuple) else (r,r)
  self.form(c,(a+b)/2,(w1,np.linalg.norm(b-a)/2+ext,w2),k,pin=pin,basis=m,mirror=mirror)
 def pack(self,path,faces,paint):
  dx=self.dx
  v,f,n,_=marching_cubes(self.d,level=0.,allow_degenerate=False)
  v,f=fast.simplify(np.ascontiguousarray(v,dtype='d'),np.ascontiguousarray(f,dtype=np.int32),target_count=min(len(f)-2,faces),agg=5)
  v=v.astype('f');f=f[:,::-1].copy()
  fs=v[f];norm=np.cross(fs[:,1]-fs[:,0],fs[:,2]-fs[:,0]);vn=np.zeros_like(v)
  for i in range(3):np.add.at(vn,f[:,i],norm)
  vn/=np.maximum(.00001,np.linalg.norm(vn,axis=1,keepdims=True))
  def sample(grid,pts):return map_coordinates(grid,pts.T,order=1,mode='nearest',output='f')
  if sample(self.d,v+vn*1.5).mean()<0:vn=-vn;f=f[:,::-1]
  col=np.column_stack([sample(self.c[...,i],v)for i in range(3)])
  ao=0
  for d,wt in [(2.5,.18),(5,.2),(10,.23),(16,.17)]:
   ao+=wt*sat(1-sample(self.d,v+vn*d)/(dx*d))
  pos=v*dx+self.lo
  col=paint(pos,vn,col)
  col*=((1-.74*ao)*(.946+vn[:,1]*.058))[:,None]
  col=np.clip(col,0,255).astype('u1')
  data=np.round(pos*5100).astype('<i2').tobytes()+col.tobytes()+f.astype('<u2').tobytes()
  print(path,len(v),len(f),np.round(pos.min(0),2),np.round(pos.max(0),2))
  link=w/(path+'.json')
  link.write_text(json.dumps({'n':len(v),'mesh':base64.b64encode(gzip.compress(data,6,mtime=0)).decode('ascii')}))
