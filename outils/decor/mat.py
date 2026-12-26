import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import map_coordinates,gaussian_filter,zoom,distance_transform_edt
O='/home/user/beton-vaison/jeu/img/'
# atlas de végétation
A=Image.new('RGBA',(2048,1024));P=dict(chene1=(0,0),chene2=(512,0),pin1=(1024,0),pin2=(1536,0),oliv=(0,512),cyp=(512,512),buis=(768,512),vigne=(1152,512),herbe=(768,800))
for n,p in P.items():A.paste(Image.open(f'web/a_{n}.png'),p)
a=np.asarray(A).copy();v=a[...,3]>120;i=distance_transform_edt(~v,return_distances=False,return_indices=True);a[...,:3]=a[...,:3][i[0],i[1]]
Image.fromarray(a).save(O+'vegetal.webp','WEBP',quality=80,exact=True,method=6)
# ciel : nuages de la photo, bords redessinés
R=np.random.default_rng(4)
def fbm(h,w,n0,o):
    t=np.zeros((h,w))
    for k in range(o):
        a=n0*2**k;g=R.standard_normal((max(2,a//2),a));g=np.concatenate([g,g[:,:2]],1);yy,xx=np.mgrid[0:h,0:w];t+=map_coordinates(g,[yy*(g.shape[0]-1)/h,xx*a/w],order=3,mode='nearest')*.55**k
    return t/t.std()
im=np.asarray(Image.open('web/sky.png').convert('RGB')).astype(float)[:512]/255;h,w,_=im.shape
dx,dy=fbm(h,w,48,6),fbm(h,w,48,6);el=np.linspace(1,0,h)[:,None];am=(3+7*el);yy,xx=np.mgrid[0:h,0:w]
o=np.stack([map_coordinates(im[...,c],[np.clip(yy+dy*am*.6,0,h-1),(xx+dx*am)%w],order=1,mode='nearest') for c in range(3)],-1)
nb=1-np.clip((o.max(2)-o.min(2))/(o.max(2)+1e-3)*1.7,0,1);d=fbm(h,w,96,5);o+= (nb*np.minimum(1,el*6)*d*.035)[...,None]
br=np.array([.80,.87,.92]);t=np.exp(-el*9)[...,None];o=o*(1-t)+br*t;g=o.mean(2,keepdims=True);o=g+(o-g)*.8
Image.fromarray((np.clip(o,0,1)*255).astype('u1')).save(O+'ciel.webp','WEBP',quality=82,method=6)
# matières : rouge = terre, vert = herbe, bleu = enrobé et béton (grain seul, moyenne 0,5)
def gr(f,s,k,cr=None):
    a=np.asarray(Image.open(f).convert('L').resize((s,s),Image.LANCZOS)).astype(float);a=np.tile(a,(1024//s,1024//s)) if s<1024 else a
    b=a-gaussian_filter(a,60,mode='wrap')*.85;return np.clip(.5+(b-b.mean())/b.std()*k,0,1)
r=gr('env/package/asset/forrest_ground_03_2k_jpg/forrest_ground_03_diff_2k.jpg',1024,.15);g=gr('ez/package/src/app/public/grass.jpg',1024,.17);b=gr('env/package/asset/rock_05_2k_jpg/rock_05_diff_2k.jpg',1024,.13);n=np.clip(R.standard_normal((1024,1024))*.06,-.2,.2);b=np.clip(b*.6+.2+gaussian_filter(n,.6,mode='wrap'),0,1)
Image.fromarray((np.stack([r,g,b],-1)*255).astype('u1')).save(O+'matieres.webp','WEBP',quality=78,method=6)
