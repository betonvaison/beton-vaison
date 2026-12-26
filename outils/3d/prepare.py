"""Découpe les rendus 3D (dossier r/), fabrique les webp et scenes.json dans src/anim/."""
import json,math,os,sys
from PIL import Image,ImageChops
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'r');OUT=sys.argv[1]
def net(i,fondu=0):
    """Retire le voile presque transparent autour des ombres ; fondu = largeur (px) où l'ombre s'efface vers les bords."""
    W,H=i.size;a=i.getchannel('A').point(lambda v:max(0,round((v-14)*255/241)))
    if fondu:
        m=Image.new('L',(W,H),255);px=m.load()
        for x in range(W):
            for y in range(H):
                d=min(x,W-1-x,y,H-1-y)
                if d<fondu:px[x,y]=round(255*d/fondu)
        a=ImageChops.multiply(a,m)
    i.putalpha(a);return i
def couche(nom,sortie,t,ech,q=80,box=None,fondu=0):
    i=net(Image.open(f'{R}/{nom}.png').convert('RGBA'),fondu);W,H=i.size;b=box or i.getchannel('A').point(lambda a:255 if a>5 else 0).getbbox()
    b=(max(0,b[0]-1),max(0,b[1]-1),min(W,b[2]+1),min(H,b[3]+1));c=i.crop(b);c=c.resize((round(c.width*ech),round(c.height*ech)),Image.LANCZOS)
    c.save(f'{OUT}/{sortie}.webp',quality=q,method=6,alpha_quality=85);p=lambda v,n:round(100*v/n,3)
    return dict(t=t,f=sortie+'.webp',x=p(b[0],W),y=p(b[1],H),w=p(b[2]-b[0],W),l=c.width,h=c.height),b
E_=.8;D={}
def px(x,y,z,W,H,k,cx,cz,e):return W/2+(x-cx)*k,H/2-((z-cz)*math.cos(e)+y*math.sin(e))*k
e4=math.radians(4)
def roues(nom,sortie,W,H,larg,cx,cz,xs,y,R_):
    k=W/larg;cxp,cyp=px(xs[-1],y,R_,W,H,k,cx,cz,e4);r=R_*k+4
    c,b=couche(nom,sortie,'roue',E_,82,(int(cxp-r),int(cyp-r),int(cxp-r)+int(2*r),int(cyp-r)+int(2*r)))
    o='s';c['s']=f'transform-origin:{100*(cxp-b[0])/(b[2]-b[0]):.2f}% {100*(cyp-b[1])/(b[3]-b[1]):.2f}%'
    return [dict(c,x=round(c['x']+100*(x-xs[-1])*k/W,3)) for x in xs]
W,H=1200,580
base,_=couche('toupie-base','toupie','base',E_,fondu=66)
im=[Image.open(f'{R}/cuve{k:02d}.png').convert('RGBA') for k in range(20)];bb=[i.getchannel('A').point(lambda a:255 if a>5 else 0).getbbox() for i in im]
b=(min(x[0] for x in bb),min(x[1] for x in bb),max(x[2] for x in bb),max(x[3] for x in bb));l,h=round((b[2]-b[0])*E_),round((b[3]-b[1])*E_)
S=Image.new('RGBA',(l,h*20))
for k,i in enumerate(im):S.paste(i.crop(b).resize((l,h),Image.LANCZOS),(0,h*k))
S.save(f'{OUT}/cuve.webp',quality=68,method=6,alpha_quality=80)
cu=dict(t='cuve',f='cuve.webp',x=round(100*b[0]/W,3),y=round(100*b[1]/H,3),w=round(100*(b[2]-b[0])/W,3),l=l,h=h,n=20)
D['toupie']=dict(ratio='1200/580',tour=round(2*math.pi*.52/9.9,4),couches=[base,cu]+roues('toupie-roue','toupie-roue',W,H,9.9,4.42,1.98,(1.45,2.83,5.35,7.35),-1.25,.52))
W,H=1200,640
base,_=couche('charg-base','charg','base',E_);br,b=couche('charg-bras','charg-bras','bras',E_);x,y=px(3.85,-.66,1.88,W,H,W/9,4.1,1.9,e4)
br['s']=f'transform-origin:{100*(x-b[0])/(b[2]-b[0]):.2f}% {100*(y-b[1])/(b[3]-b[1]):.2f}%'
av,_=couche('charg-avant','charg-aile','aile',E_)
D['charg']=dict(ratio='1200/640',tour=round(2*math.pi*.73/9,4),couches=[base,br]+roues('charg-roue','charg-roue',W,H,9,4.1,1.9,(1.75,4.75),-1.22,.73)+[av])
D['tas'],_=couche('tas','tas','tas',.7,72)
C=[couche('mur-ombre','mur-ombre','ombre',.5,60,fondu=110)[0]]+[couche(f'bloc{k}',f'bloc{k}','pose',1,74)[0] for k in range(9)]
D['mur']=dict(ratio='1000/613',couches=C)
json.dump(D,open(f'{OUT}/scenes.json','w'),indent=1)
