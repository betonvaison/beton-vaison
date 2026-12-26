import io,concurrent.futures as F
from PIL import Image
from wms import *
def f(t):
  i,j=t;return t,Image.open(io.BytesIO(wms(-7000+i*3500,3500-j*3500,-3500+i*3500,7000-j*3500,1024,1024)))
im=Image.new('RGB',(4096,4096))
with F.ThreadPoolExecutor(6) as ex:
  for (i,j),a in ex.map(f,[(i,j) for i in range(4) for j in range(4)]):im.paste(a,(i*1024,j*1024))
im.save('photo.png');print(im.size)
