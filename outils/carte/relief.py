import numpy as np,concurrent.futures as F
from wms import *
C='ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES'
def bil(x0,y0,x1,y1,w,h):return np.frombuffer(wms(x0,y0,x1,y1,w,h,C,'image/x-bil;bits=32','normal'),'<f4').reshape(h,w)
def grille(H,p,n):# valeurs aux noeuds : pixels centrés sur les noeuds
  N=int(2*H/p)+1;out=np.zeros((N,N),'f4');jobs=[(i,j) for i in range(0,N,n) for j in range(0,N,n)]
  def f(t):
    i,j=t;w=min(n,N-i);h=min(n,N-j);x=-H+i*p-p/2;y=H-j*p+p/2;return i,j,bil(x,y-h*p,x+w*p,y,w,h)
  with F.ThreadPoolExecutor(6) as ex:
    for i,j,a in ex.map(f,jobs):out[j:j+a.shape[0],i:i+a.shape[1]]=a
  return out
a=grille(7000,20,701);np.save('alt.npy',a);print(a.shape,a.min(),a.max())
b=grille(36000,400,181);np.save('loin.npy',b);print(b.shape,b.min(),b.max(),np.unravel_index(b.argmax(),b.shape))
