"""Vues aériennes détaillées : 3 km autour de la centrale (centre.png) et le parc (parc.png)."""
import io,concurrent.futures as F
from PIL import Image
from wms import *
def vue(d,n,t,nom,couche):
  p=2*d/n
  f=lambda ij:(ij,Image.open(io.BytesIO(wms(-d+ij[0]*p,d-(ij[1]+1)*p,-d+(ij[0]+1)*p,d-ij[1]*p,t,t,couche))))
  im=Image.new('RGB',(n*t,n*t))
  with F.ThreadPoolExecutor(6) as ex:
    for (i,j),a in ex.map(f,[(i,j) for i in range(n) for j in range(n)]):im.paste(a,(i*t,j*t))
  im.save(nom)
vue(1500,4,1024,'centre.png','ORTHOIMAGERY.ORTHOPHOTOS');vue(250,2,1024,'parc.png','HR.ORTHOIMAGERY.ORTHOPHOTOS')
