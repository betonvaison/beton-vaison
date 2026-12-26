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
base,_=couche('toupie-base','toupie','base',E_,72,fondu=66)
# logo de la cuve : une seule image, que site.js fait tourner autour de l'axe (position = axe de la cuve en face du logo)
g=Image.open(os.path.join(os.path.dirname(R),'logo.png')).convert('RGBA');g=g.resize((340,round(340*g.height/g.width)),Image.LANCZOS);g.save(f'{OUT}/cuve-logo.webp',quality=82,method=6)
A=math.radians(12.2);sx=2.95-.81;k=W/9.9;lx,ly=px(6-sx*math.cos(A),0,1.93+sx*math.sin(A),W,H,k,4.42,1.98,e4);lw=1.62*k;lh=lw*g.height/g.width
cu=dict(t='cuve',f='cuve-logo.webp',x=round(100*(lx-lw/2)/W,3),y=round(100*(ly-lh/2)/H,3),w=round(100*lw/W,3),l=g.width,h=g.height)
D['toupie']=dict(ratio='1200/580',tour=round(2*math.pi*.52/9.9,4),couches=[base,cu]+roues('toupie-roue','toupie-roue',W,H,9.9,4.42,1.98,(1.45,2.83,5.35,7.35),-1.25,.52))
W,H=1200,640
base,_=couche('charg-base','charg','base',E_,72,fondu=50);br,_=couche('charg-bras','charg-bras','piece',E_);go,_=couche('charg-godet','charg-godet','piece',E_,76);ch,_=couche('charg-charge','charg-charge','charge',E_,76)
pv=lambda x,z,y:'{:.2f}% {:.2f}%'.format(*(100*v/n for v,n in zip(px(x,y,z,W,H,W/9,4.1,1.9,e4),(W,H))))
bras=dict(t='bras',o=pv(3.85,1.88,-.66),c=[br,dict(t='godet',o=pv(5.82,.6,-.66),c=[ch,go])])
av,_=couche('charg-avant','charg-aile','aile',E_)
D['charg']=dict(ratio='1200/640',tour=round(2*math.pi*.73/9,4),couches=[base,bras]+roues('charg-roue','charg-roue',W,H,9,4.1,1.9,(1.75,4.75),-1.22,.73)+[av])
bt=[net(Image.open(f'{R}/{n}.png').convert('RGBA')).getchannel('A').point(lambda a:255 if a>5 else 0).getbbox() for n in('tas','tas2')];bt=(min(b[0] for b in bt),min(b[1] for b in bt),max(b[2] for b in bt),max(b[3] for b in bt))
D['tas'],_=couche('tas','tas','tas',.7,72,bt);D['tas2'],_=couche('tas2','tas2','tas tas2',.7,72,bt)
C=[couche('mur-ombre','mur-ombre','ombre',.5,60,fondu=110)[0]]+[couche(f'bloc{k}',f'bloc{k}','pose',.8,76)[0] for k in range(9)]
D['mur']=dict(ratio='1000/613',couches=C)
json.dump(D,open(f'{OUT}/scenes.json','w'),indent=1)
