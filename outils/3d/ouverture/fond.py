import numpy as np,cv2
from PIL import Image,ImageFilter
D='/home/user/beton-vaison/img/';rng=np.random.default_rng(4)
def L(f):return cv2.imread(D+f+'.jpg').astype(np.float32)
def flouh(a,n):# flou de mouvement qui boucle
    n|=1;p=np.concatenate([a[:,-n:],a,a[:,:n]],1);p=cv2.blur(p,(n,1));p=cv2.blur(p,(n//2|1,1));return p[:,n:-n]
def miroir(a):return np.concatenate([a,a[:,::-1]],1)
def sauve(a,n,q=80):cv2.imwrite('f/%s.png'%n,np.clip(a,0,255).astype(np.uint8));Image.open('f/%s.png'%n).save('f/%s.webp'%n,quality=q,method=6)
# ciel
s=L('toupie-coucher')[0:318].copy();g=s.mean(2);m=np.zeros(g.shape,np.uint8)
for a,b,w in(((330,312),(675,193),17),((525,311),(675,255),9),((618,306),(675,282),9)):cv2.line(m,a,b,255,w)
s=cv2.inpaint(np.clip(s,0,255).astype(np.uint8),m,7,cv2.INPAINT_TELEA).astype(np.float32)
r=s[:, 312:];W=np.concatenate([r[:,::-1],r],1)[:,-675:]  # moitié droite et son miroir
yy,xx=np.mgrid[0:318,0:675].astype(np.float32);k=np.clip((yy-70)/60,0,1)*np.clip((345-xx)/40,0,1);s=s*(1-k[...,None])+W*k[...,None]
s=cv2.bilateralFilter(s,9,14,9);s=miroir(s);s=cv2.resize(s,(1800,900),interpolation=cv2.INTER_CUBIC);s=cv2.GaussianBlur(s,(0,0),2.2)
t=np.linspace(0,1,900)[:,None,None];s=s*np.array([1-.16*t[...,0:1]*0-.1,.98,1.03],object).reshape(1,1,3).astype(np.float32) if 0 else s
ch=np.array([150,196,248],np.float32);s=s*(1-.55*t**3)+ch*(.55*t**3);s*=(.80+.2*t);sauve(s,'ciel',78)
# collines : la vraie colline boisée, dans la brume du soir
c=L('toupie-terrain')[325:425,0:520];lum=c.mean(2);g=cv2.GaussianBlur(lum,(0,0),1.2);A=np.zeros(lum.shape,np.float32)
for x in range(520):
    col=g[:,x];y=int(np.argmax(col<110)) ;A[y:,x]=1
A=cv2.GaussianBlur(A,(0,0),1.1);c=c*1.25+6;c=c*np.array([.95,.95,1.12],np.float32);hz=np.array([150,170,205],np.float32);h=np.linspace(.42,.6,100)[:,None,None];c=c*(1-h)+hz*h
o=np.dstack([c,A*255]);o=miroir(o);o=np.concatenate([o,np.repeat(o[-1:],30,0)],0);o=cv2.resize(o,(2080,260),interpolation=cv2.INTER_CUBIC);o=cv2.GaussianBlur(o,(0,0),1.3);sauve(o,'collines',78)
# vignes et arbres qui défilent
v=L('pompe-vignes');a=v[462:540,232:474];b=v[424:540,500:675];
def bande(w,h):
    out=np.zeros((h,w,4),np.float32);x=0;return out
Wd=1400;H=230;o=np.zeros((H,Wd,4),np.float32)
va=cv2.resize(a,(700,120));vm=np.concatenate([va,va[:,::-1]],1)
o[110:230,:,:3]=vm;o[118:,:,3]=255
o[104:118,:,3]=np.linspace(0,255,14)[:,None];o[104:110,:,:3]=vm[:1]
for i in range(9):
    w=int(rng.integers(90,230));hh=int(rng.integers(60,118));x=int(i*Wd/9+rng.integers(0,60));p=cv2.resize(b[:95],(w,hh+20));Y,X=np.mgrid[0:hh+20,0:w].astype(np.float32);al=np.clip(1.6-1.6*(((X-w/2)/(w/2))**2+((Y-hh*.62)/(hh*.62))**2)**1.5,0,1);al[int(hh*.62):]=np.maximum(al[int(hh*.62):],0)
    for j in range(w):
        q=(x+j)%Wd;y0=118-hh;kk=al[:,j][:,None];o[y0:y0+hh+20,q,:3]=o[y0:y0+hh+20,q,:3]*(1-kk)+p[:,j]*kk;o[y0:y0+hh+20,q,3]=np.maximum(o[y0:y0+hh+20,q,3],al[:,j]*255)
# alpha prémultiplié avant le flou
pm=o.copy();pm[...,:3]*=pm[...,3:]/255;pm=flouh(pm,46);pm=cv2.GaussianBlur(pm,(0,0),1.2);al=np.maximum(pm[...,3:],1e-3)/255;pm[...,:3]/=al
pm[...,:3]=pm[...,:3]*np.array([.62,.80,1.02],np.float32)*.92+np.array([18,24,34],np.float32);sauve(pm,'vignes',78)
# route : enrobé qui file, herbe du bas-côté, ligne de rive
def bruit(h,w,fy,n):a=rng.normal(size=(h,w)).astype(np.float32);a=cv2.GaussianBlur(a,(0,0),sigmaX=1,sigmaY=fy);a=flouh(a,n);return (a-a.mean())/a.std()
H=520;Wd=1400;y=np.arange(H)[:,None];R=np.zeros((H,Wd,3),np.float32);base=np.array([88,92,104],np.float32)
br=bruit(H,Wd,.8,90)*5+bruit(H,Wd,3,240)*4;R[:]=base+br[...,None]
R*=(1.12-.32*np.linspace(0,1,H))[:,None,None]
he=np.array([52,92,108],np.float32)+(bruit(H,Wd,1.5,70)*13)[...,None]*np.array([.6,1,1],np.float32)
def lis(a,b,y):t=np.clip((y-a)/(b-a),0,1);return t*t*(3-2*t)
k=(1-lis(26,38,y+bruit(H,Wd,1,120)*2))[...,None];R=R*(1-k)+he*k
l=(lis(50,53,y)*(1-lis(58,61,y)))[...,None]*(.8+.05*bruit(H,Wd,1,160)[...,None]);R=R*(1-l)+np.array([205,218,228],np.float32)*l
he2=np.array([30,58,68],np.float32)+(bruit(H,Wd,4,160)*13)[...,None]*np.array([.5,1,1],np.float32);k=lis(330,380,y+bruit(H,Wd,2,200)*6)[...,None];R=R*(1-k)+he2*k
sauve(R,'route',74)
