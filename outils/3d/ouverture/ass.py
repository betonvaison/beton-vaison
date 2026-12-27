from PIL import Image,ImageFilter
import numpy as np,glob,os
J='/home/user/beton-vaison/jeu/img/ouv/';os.makedirs(J,exist_ok=True)
for n in('ciel','collines','vignes','route'):os.system(f'cp f/{n}.webp {J}')
b=Image.open('b4/r/base.png').convert('RGBA');w,h=b.size;a=np.array(b).astype(np.float32);k=w/1200
# l'ombre au sol s'efface avant les bords de l'image
x=np.arange(w)/k;f=np.clip((x-30)/60,0,1)*np.clip((1185-x)/50,0,1);y=np.arange(h)[:,None]/k;fy=np.clip((579-y)/22,0,1);m=np.where(y>492,f[None]*fy,1);a[...,3]*=m
b=Image.fromarray(a.astype(np.uint8));b.resize((1400,int(1400*h/w)),3).save(J+'camion.webp',quality=86,method=6)
# roue lancée : flou de rotation
r=Image.open('b4/r/roue.png').convert('RGBA');q=np.array(r).astype(np.float32);q[...,:3]*=q[...,3:]/255;c=(r.width/2,r.height/2);ac=0;n=24
for i in range(n):ac=ac+np.array(Image.fromarray(q.astype(np.uint8)).rotate((i-n/2)*1.0,3,center=c)).astype(np.float32)
ac/=n;ac[...,:3]/=np.maximum(ac[...,3:]/255,1e-3);Image.fromarray(np.clip(ac,0,255).astype(np.uint8)).resize((164,164),3).save(J+'roue.webp',quality=88,method=6)
# cuve : 72 images, une demi-tour
fs=sorted(glob.glob('b4/r/c*.png'));print(len(fs));F=[Image.open(p).convert('RGBA') for p in fs];W,H=F[0].size;print(W,H);W2,H2=W//2*2,H//2*2
o=Image.new('RGBA',(W2*9,H2*8))
for i,p in enumerate(F):o.paste(p.crop((0,0,W2,H2)),(i%9*W2,i//9*H2))
o.save(J+'cuve.webp',quality=80,method=4);print(o.size)
# reflet sur la route humide
t=b.copy();d=F[0].resize((int(636*k),int(318*k)),3);t.alpha_composite(d,(int(165*k),int(78*k)));t=t.crop((0,0,w,int(530*k))).transpose(1).resize((560,int(560*530/1200)),3).filter(ImageFilter.GaussianBlur(4));z=np.array(t).astype(np.float32);z[...,3]*=np.linspace(.30,.02,z.shape[0])[:,None];Image.fromarray(z.astype(np.uint8)).save(J+'reflet.webp',quality=70)
