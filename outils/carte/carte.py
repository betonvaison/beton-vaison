"""Fabrique jeu/carte.js et jeu/photos.js : vraie carte autour de la centrale (14 km de côté).
Sources IGN (BD TOPO, RGE ALTI, BD ORTHO), Licence Ouverte Etalab 2.0. Voir LISEZMOI.md."""
import os,json,sys,math,gzip,base64,io,collections,struct
import numpy as np
from PIL import Image,ImageDraw,ImageEnhance
D,OUT=sys.argv[1],sys.argv[2];X0,Y0=map(float,open(D+'/o.txt').read().split());H=7000
lit=lambda n:json.load(open(f'{D}/{n}.json'));loc=lambda c:(c[0]-X0,Y0-c[1])
def polys(f):
    g=f['geometry'];return [g['coordinates']] if g['type']=='Polygon' else g['coordinates']
def simp(P,t):
    if len(P)<3:return P
    a,b=P[0],P[-1];L=math.hypot(b[0]-a[0],b[1]-a[1]);m,k=0,0
    for i in range(1,len(P)-1):
        p=P[i]
        if L<1e-6:d=math.hypot(p[0]-a[0],p[1]-a[1])
        else:
            u=max(0,min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/L/L));d=math.hypot(p[0]-a[0]-u*(b[0]-a[0]),p[1]-a[1]-u*(b[1]-a[1]))
        if len(p)>2 and L>1e-6:d=max(d,1.2*abs(p[2]-a[2]-u*(b[2]-a[2])))
        if d>m:m,k=d,i
    return [a,b] if m<t else simp(P[:k+1],t)[:-1]+simp(P[k:],t)
# vrai relief partout ; seul le tour immédiat de la centrale (modelée à la main sur un plateau à 205 m) est adouci
from scipy.ndimage import gaussian_filter
brut=np.load(D+'/alt.npy');n=701;_c=np.abs(np.arange(n)*20.-H);_m=np.hypot(_c[:,None],_c[None,:]);_t=np.clip((_m-170)/520,0,1);_t=_t*_t*(3-2*_t)
_l=gaussian_filter(brut,2.);_f=gaussian_filter(brut,.45);alt=205+(_l*(1-_t)+_f*_t-205)*(.3+.7*_t)
def sol(x,z,alt=alt):
    a=max(0,min(n-1.001,(x+H)/20));b=max(0,min(n-1.001,(z+H)/20));i,j=int(a),int(b);u,v=a-i,b-j
    return (alt[j,i]*(1-u)+alt[j,i+1]*u)*(1-v)+(alt[j+1,i]*(1-u)+alt[j+1,i+1]*u)*v
# ---------- couverture du sol, cases de 10 m : 1 bois, 2 vigne, 3 verger, 4 lande, 5 eau, 6 haie, 7 forêt claire
NC=1400;im=Image.new('L',(NC,NC),0);d=ImageDraw.Draw(im);K={'Bois':1,'Haie':6,'Lande ligneuse':4,'Vigne':2,'Verger':3,'Forêt ouverte':7};pc=lambda c:((c[0]-X0+H)/10-.5,(Y0-c[1]+H)/10-.5)
V=lit('zone_de_vegetation');V.sort(key=lambda f:{'Haie':2,'Vigne':0,'Verger':0}.get(f['properties']['nature'],1))
for f in V:
    k=K.get(f['properties']['nature'],1)
    for p in polys(f):
        t=Image.new('1',(NC,NC),0) if len(p)>1 else None
        if t is None:d.polygon([pc(c) for c in p[0]],k)
        else:
            e=ImageDraw.Draw(t);e.polygon([pc(c) for c in p[0]],1)
            for h in p[1:]:e.polygon([pc(c) for c in h],0)
            im.paste(k,(0,0),t)
for f in lit('surface_hydrographique'):
    for p in polys(f):d.polygon([pc(c) for c in p[0]],5)
couv=np.array(im)
# ---------- routes
noms=[''];idn={'':0}
def nom(s):
    s=s or ''
    if s not in idn:idn[s]=len(noms);noms.append(s)
    return idn[s]
E=[]
for f in lit('troncon_de_route'):
    p=f['properties'];na=p['nature']
    if na not in('Route à 1 chaussée','Route à 2 chaussées','Rond-point','Bretelle','Route empierrée') or p['etat_de_l_objet']!='En service':continue
    g=f['geometry'];L=g['coordinates'] if g['type']=='LineString' else g['coordinates'][0];P=[(*loc(c),c[2] if len(c)>2 and c[2]>-100 else None) for c in L]
    if any(max(abs(q[0]),abs(q[1]))>H-150 for q in P):continue
    P=[(x,z,y if y is not None else sol(x,z)) for x,z,y in P]
    terre=na=='Route empierrée';imp=int(p['importance'] or 5);w=p['largeur_de_chaussee'] or (3 if terre else {1:7,2:7,3:6,4:5.5}.get(imp,4.5));s={'Sens direct':1,'Sens inverse':-1}.get(p['sens_de_circulation'],0)
    if s<0:P=P[::-1];s=1
    urb=bool(p['urbain']);rp=na=='Rond-point';pont=str(p['position_par_rapport_au_sol'])in'123';ll=30 if rp or(urb and imp>=5 and w<5) or terre else 50 if urb else 80
    if pont and any(abs(sol(x,z,brut)-y)>40 for x,z,y in P):pont=False
    P=[(x,z,sol(x,z)+(max(0,min(9,y-sol(x,z,brut))) if pont else 0)) for x,z,y in P]
    E.append(dict(P=P,w=max(3.4,min(13,w*(1.15 if rp else 1.35))),t=terre,imp=imp,s=s,rp=rp,pont=pont,l=ll,urb=urb,n=nom(p['cpx_numero']),v=nom(p['nom_voie_ban_gauche'] or p['nom_voie_ban_droite'])))
cle=lambda q:(round(q[0]*2),round(q[1]*2))
att=lambda e:(e['w'],e['t'],e['imp'],e['s'],e['rp'],e['pont'],e['l'],e['n'],e['v'])
def degres():
    G=collections.defaultdict(list)
    for i,e in enumerate(E):
        if e:G[cle(e['P'][0])].append(i);G[cle(e['P'][-1])].append(i)
    return G
G=degres()
for k in list(G):
    l=G[k]
    # tronçons bout à bout de mêmes caractéristiques : on les réunit
    if len(l)!=2 or l[0]==l[1]:continue
    a,b=E[l[0]],E[l[1]]
    if att(a)!=att(b):continue
    pa,pb=a['P'],b['P']
    if cle(pa[-1])!=k:
        if a['s']:
            if cle(pb[-1])!=k:continue
            a,b,pa,pb,l=b,a,pb,pa,l[::-1]
        else:pa=pa[::-1]
    if cle(pb[0])!=k:
        if b['s']:continue
        pb=pb[::-1]
    a['P']=pa+pb[1:];o=cle(pb[-1]);E[l[1]]=None;G[o]=[l[0] if i==l[1] else i for i in G[o]];G[cle(pa[0])]=[l[0] if i==l[1] else i for i in G[cle(pa[0])]]
E=[e for e in E if e and len(e['P'])>1]
# réseau relié au D938 uniquement
G=degres();st=[min((i for i,e in enumerate(E) if noms[e['n']]=='D938'),key=lambda i:min(math.hypot(q[0],q[1]) for q in E[i]['P']))];vu=set(st)
while st:
    e=E[st.pop()]
    for q in(e['P'][0],e['P'][-1]):
        for j in G[cle(q)]:
            if j not in vu:vu.add(j);st.append(j)
E=[e for i,e in enumerate(E) if i in vu]
def reech(P,p):
    o=[]
    for a,b in zip(P,P[1:]):
        m=max(1,int(math.hypot(b[0]-a[0],b[1]-a[1])/p));o+=[(a[0]+(b[0]-a[0])*i/m,a[1]+(b[1]-a[1])*i/m,i/m) for i in range(m)]
    return o+[(*P[-1][:2],0)]
# ---------- profil en long : on lisse les altitudes sur tout le réseau (déblais et remblais), sans marche aux carrefours
def lisse():
    import scipy.sparse as sp;from scipy.sparse.linalg import spsolve
    pas=6.;ix={};h0=[];w=[];T=[];bouts=collections.defaultdict(list)
    def pt(k,h,p):
        if k not in ix:ix[k]=len(h0);h0.append(h);w.append(p)
        return ix[k]
    for i,e in enumerate(E):
        P=e['P'];s=[0]
        for a,b in zip(P,P[1:]):s.append(s[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
        P=e['P']=[p if abs(p[2]-sol(p[0],p[1]))<12 else (p[0],p[1],sol(p[0],p[1])) for p in P];n=max(2,round(s[-1]/pas));t=np.linspace(0,s[-1],n+1);q=np.stack([np.interp(t,s,[p[c] for p in P]) for c in range(3)],1);ids=[]
        for j in range(n+1):
            c=dedans(q[j][0],q[j][1]);ids.append(pt(cle(P[0]) if j==0 else cle(P[-1]) if j==n else ('s',i,j),205. if c else q[j][2],1e4 if c else 1.))
        T.append((q,ids,s[-1]/n));bouts[cle(P[0])].append((i,ids[1],q[1]-q[0]));bouts[cle(P[-1])].append((i,ids[-2],q[-2]-q[-1]))
    r,c,v=[],[],[];n=0
    def d2(a,b,d,f):
        nonlocal n
        r.extend([n]*3);c.extend([a,b,d]);v.extend([f,-2*f,f]);n+=1
    for q,ids,l in T:
        for a,b,d in zip(ids,ids[1:],ids[2:]):d2(a,b,d,1.)
    for k,l in bouts.items():
        for x in range(len(l)):
            for y in range(x):
                A,B_=l[x][2],l[y][2];co=(A[0]*B_[0]+A[1]*B_[1])/(math.hypot(*A[:2])*math.hypot(*B_[:2])+1e-9)
                if co<-.6:d2(l[x][1],ix[k],l[y][1],1.)
        ax=max(((A[2][:2]@B_[2][:2])*-1,i,j) for i,A in enumerate(l) for j,B_ in enumerate(l) if i<j)[1:] if len(l)>2 else ()
        for x in range(len(l)):
            if len(l)>2 and x not in ax:r.extend([n,n]);c.extend([l[x][1],ix[k]]);v.extend([.4,-.4]);n+=1 # petit palier où une rue débouche
    # deux routes côte à côte (carrefours, bretelles, contre-allées) gardent la même hauteur : pas de marche entre elles
    from scipy.spatial import cKDTree
    X=[];K=[]
    for i,(q,ids,l) in enumerate(T):
        for j in range(len(ids)):X.append(q[j][:2]);K.append((i,j))
    X=np.array(X);H0=np.array(h0);nc=0;kt=cKDTree(X)
    for (i,j),p,vs in zip(K,X,kt.query_ball_point(X,22)):
        if E[i]['pont']:continue
        mieux={}
        for o in vs:
            i2,j2=K[o]
            if i2==i or E[i2]['pont']:continue
            q=T[i2][0]
            for m in(j2-1,j2):
                if m<0 or m+1>=len(q):continue
                A,B_=q[m][:2],q[m+1][:2];D_=B_-A;t=min(1,max(0,((p-A)@D_)/(D_@D_+1e-9)));d=math.hypot(*(p-A-D_*t))
                if d<20 and(i2 not in mieux or d<mieux[i2][0]):mieux[i2]=(d,m,t)
        for i2,(d,m,t) in mieux.items():
            a,b,g=T[i][1][j],T[i2][1][m],T[i2][1][m+1]
            if a in(b,g) or abs(H0[a]-H0[b])>4:continue
            f=.09*(1-d/20);r.extend([n]*3);c.extend([a,b,g]);v.extend([f,-f*(1-t),-f*t]);n+=1;nc+=1
    print('routes voisines accordées',nc)
    M=sp.csr_matrix((v,(r,c)),(n,len(h0)));W=sp.diags(w);h=spsolve((W+LISSE*(M.T@M)).tocsc(),np.array(w)*np.array(h0));d=np.abs(h-np.array(h0));print('lissage : écart médian',round(np.median(d),2),'p95',round(np.quantile(d,.95),2),'max',round(d.max(),1))
    for e,(q,ids,l) in zip(E,T):
        s=[0]
        for a,b in zip(e['P'],e['P'][1:]):s.append(s[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
        t=np.arange(len(ids))*l;z=h[ids];e['P']=[(p[0],p[1],float(np.interp(u,t,z))) for p,u in zip(e['P'],s)];m=max(1,round(24/l));add=[(float(np.interp(t[j],s,[p[0] for p in e['P']])),float(np.interp(t[j],s,[p[1] for p in e['P']])),float(z[j]),float(t[j])) for j in range(m,len(ids)-1,m)]
        P=simp(e['P'],.35);sp_=[s[e['P'].index(p)] for p in P];tout=sorted([(*p,u) for p,u in zip(P,sp_)]+[a for a in add if min(abs(a[3]-u) for u in sp_)>8],key=lambda a:a[3]);e['P']=[a[:3] for a in tout]
LISSE=float(os.environ.get('LISSE',15000)) # raideur : environ 420 m de longueur d'onde, chaussée sans cassure ; le terrain autour garde son vrai relief
COUR=[(-75+a*.11875,-105+b*.11875) for a,b in [(360,-150),(1250,-150),(1330,330),(1500,520),(1650,660),(1650,1120),(1150,1110),(1000,970),(905,905),(1010,892),(770,752),(640,600),(500,440),(440,200)]]
def dedans(x,z):
    c=math.hypot(x-48,z-1)<9
    for (a,b),(d,e) in zip(COUR,COUR[1:]+COUR[:1]):
        if (b>z)!=(e>z) and x<(d-a)*(z-b)/(e-b)+a:c=not c if math.hypot(x-48,z-1)>=9 else c
    return c
lisse()
# ---------- limitations réelles là où elles sont relevées
OSM=lit('osm')
from scipy.spatial import cKDTree
_LK=cKDTree([l[:2] for l in OSM['lim']]);_n=0
for e in E:
    if e['t']:continue
    d,i=_LK.query([q[:2] for q in reech(e['P'],15)]);v=[OSM['lim'][k][2] for a,k in zip(d,i) if a<14]
    if len(v)*2>=len(d):e['l']=collections.Counter(v).most_common(1)[0][0];_n+=1
print('limitations relevées sur',_n,'tronçons')
# ---------- bâtiments
Image.MAX_IMAGE_PIXELS=None;_PH=[(1500,np.asarray(Image.open(D+'/centre.png').convert('RGB'))),(7000,np.asarray(Image.open(D+'/photo.png').convert('RGB')))]
def teinte_toit(x,z,w,d,r):# couleur du toit lue sur la vue aérienne
    h,A=_PH[0] if max(abs(x),abs(z))<1460 else _PH[1];n=A.shape[0];c,s=math.cos(r),math.sin(r);o=[]
    for u in(-.32,-.16,0,.16,.32):
        for v in(-.3,-.15,.15,.3):
            a,b=x+u*w*c-v*d*s,z+u*w*s+v*d*c;i,j=int((a+h)/2/h*n),int((b+h)/2/h*n)
            if 0<=i<n and 0<=j<n:o.append(A[j,i])
    o=sorted(map(tuple,o),key=lambda c:int(c[0])+int(c[1])+int(c[2]));o=np.array(o[len(o)//3:]);return np.median(o,0)
import os,pickle
_CP=D+'/pans.pkl';_cp=pickle.load(open(_CP,'rb')) if os.path.exists(_CP) else {}
def pans(P):# avec mémoire : c'est le calcul le plus long
    k=str([(round(a,1),round(b,1)) for a,b in P])
    if k not in _cp:_cp[k]=pans_(P)
    return _cp[k]
def pans_(P):# découpe un plan en L, en T... en rectangles qui se recoupent : un toit à deux pans chacun
    r=rect(P);t=r[5];c,s=math.cos(t),math.sin(t);U=[(x*c+z*s,-x*s+z*c) for x,z in P];u0,v0=min(a for a,_ in U),min(b for _,b in U);W,H_=max(a for a,_ in U)-u0,max(b for _,b in U)-v0;p=max(.5,max(W,H_)/70);n,m=max(2,int(W/p)),max(2,int(H_/p))
    im=Image.new('1',(n,m));ImageDraw.Draw(im).polygon([((a-u0)/p-.5,(b-v0)/p-.5) for a,b in U],1);G=np.array(im);reste=G.copy();o=[];tot=G.sum()
    for _ in range(4):
        if reste.sum()<tot*.07 or tot<4:break
        best=None;hg=np.zeros(n,int)
        for j in range(m):# plus grand rectangle plein, compté sur ce qui n'est pas encore couvert
            hg=np.where(G[j],hg+1,0);cs=None
            for i in range(n):
                if not hg[i]:continue
                k=i;mh=hg[i]
                while k<n and hg[k]:
                    mh=min(mh,hg[k]);k+=1
                    if best and mh*(k-i)<best[0]*.6:continue
                    g=reste[j-mh+1:j+1,i:k].sum()
                    if best is None or g>best[0]:best=(g,i,j-mh+1,k,j+1)
        if not best or best[0]<tot*.05:break
        _,a,b,k,l=best;reste[b:l,a:k]=0;w,d=(k-a)*p,(l-b)*p;x,z=u0+(a+k)/2*p,v0+(b+l)/2*p;cx,cz=x*c-z*s,x*s+z*c
        if min(w,d)<1.6:continue
        o.append((cx,cz,w,d,t) if w>=d else (cx,cz,d,w,t+math.pi/2))
    return o
def rect(P):# plus petit rectangle : (aire, cx, cz, long, large, angle)
    best=None
    for (ax,az),(bx,bz) in zip(P,P[1:]+P[:1]):
        L=math.hypot(bx-ax,bz-az)
        if L<.5:continue
        c,s=(bx-ax)/L,(bz-az)/L;u=[x*c+z*s for x,z in P];v=[-x*s+z*c for x,z in P];w,h=max(u)-min(u),max(v)-min(v)
        if best is None or w*h<best[0]:mu,mv=(max(u)+min(u))/2,(max(v)+min(v))/2;best=(w*h,mu*c-mv*s,mu*s+mv*c,w,h,math.atan2(s,c))
    if best and best[3]<best[4]:a,x,z,w,h,t=best;best=(a,x,z,h,w,t+math.pi/2)
    return best
B=[]
for f in lit('batiment'):
    p=f['properties'];r=polys(f)[0][0];P=[loc(c) for c in r];x=sum(q[0] for q in P)/len(P);z=sum(q[1] for q in P)/len(P)
    if max(abs(x),abs(z))>H-160 or p['etat_de_l_objet']!='En service':continue
    if -34<x<130 and -112<z<100:continue # le dépôt est modelé à part (jeu/monde.js)
    P=simp([(a,b) for a,b in P],.45)[:-1]
    if len(P)<3:continue
    A=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1]))/2
    if abs(A)<11:continue
    if A<0:P=P[::-1];A=-A
    na=p['nature'];k=2 if na in('Eglise','Chapelle') else 3 if na in('Tour, donjon','Château','Arène ou théâtre antique','Monument') else 4 if na=='Serre' else 1 if na.startswith('Indus') or na in('Silo','Tribune') or p['construction_legere'] else 0
    B.append([x,z,P,A,min(40,p['hauteur'] or 4),k,p])
print('routes',len(E),'bâtiments',len(B))
# routes élargies pour le jeu, sauf là où une façade est trop près
KB=cKDTree([q for b in B for q in [p[:2] for p in reech([(*p,0) for p in b[2]+b[2][:1]],2)]])
for e in E:
    d=KB.query([q[:2] for q in reech(e['P'],3)])[0].min();e['w']=max(min(e['w'],2*(d-.7)),e['w']/(1.15 if e['rp'] else 1.35),3)
# ---------- chantiers : terrains libres au bord d'une vraie route
RP=np.array([(x,z,i) for i,e in enumerate(E) for x,z,_ in reech(e['P'],6)]);BP=np.array([(x,z) for b in B for x,z in b[2]]+[(b[0],b[1]) for b in B])
def terrain(cx,cz,r,pente,R=1500):
    best=None
    for i,e in enumerate(E):
        if e['t'] or e['rp'] or e['pont'] or e['s'] or e['w']<4 or e['imp']<4:continue
        q=np.array(e['P'])
        if np.hypot(q[:,0]-cx,q[:,1]-cz).min()>R:continue
        S=reech(e['P'],8)
        for j in range(2,len(S)-2,2):
            x,z=S[j][:2];dx,dz=S[j+1][0]-S[j-1][0],S[j+1][1]-S[j-1][1];L=math.hypot(dx,dz) or 1
            for s in(1,-1):
                u=(-dz/L*s,dx/L*s);o=r+e['w']/2+1.500;px,pz=x+u[0]*o,z+u[1]*o;sc=math.hypot(px-cx,pz-cz)
                if best and sc>=best[0]:continue
                if any(math.hypot(px-l['p'][0],pz-l['p'][1])<300 for l in LIEUX.values() if 'p' in l) or math.hypot(px,pz)<300:continue
                if np.hypot(BP[:,0]-px,BP[:,1]-pz).min()<r+7:continue
                if np.hypot(RP[:,0]-px,RP[:,1]-pz).min()<r+1:continue
                a,b=int((px+H)/10),int((pz+H)/10);c=couv[b-4:b+5,a-4:a+5]
                if np.isin(c,(1,5,7)).sum()>4:continue
                g=lambda a,b:sol(px+u[0]*a-u[1]*b,pz+u[1]*a+u[0]*b,brut);t=(g(28,0)-g(-28,0))/56;q=(g(0,28)-g(0,-28))/56;cr=abs(g(28,0)+g(-28,0)-2*g(0,0))
                if (abs(t)>.022 if not pente else not .075<t<.125) or abs(q)>.035 or cr>2 or abs(g(-o+2,0)-g(-28,0))>1.6:continue
                best=(sc,px,pz,u,i,x,z,t)
    return best
LIEUX=dict(depot=dict())
VILLES=json.load(open(D+'/villes.json'))
CH=dict(s1=('Vaison-la-Romaine',300,-1500,29,0),s2=('Saint-Romain-en-Viennois',0,250,29,0),s3=('Crestet',0,-300,29,1),s4=('Villedieu',0,300,33,0),s5=('Roaix',300,100,33,0),s6=('Vaison-la-Romaine',-70,1500,32,0),s7=('Entrechaux',0,0,29,1),s8=('Séguret',300,0,30,0),s9=('Puyméras',0,300,33,0))
def coupe(i,x,z):# nouveau carrefour au point (x,z) du tronçon i
    e=E[i];S=e['P'];k=min(range(len(S)-1),key=lambda k:abs(math.hypot(x-S[k][0],z-S[k][1])+math.hypot(x-S[k+1][0],z-S[k+1][1])-math.hypot(S[k+1][0]-S[k][0],S[k+1][1]-S[k][1])));a,b=S[k],S[k+1];L=math.hypot(b[0]-a[0],b[1]-a[1]);t=math.hypot(x-a[0],z-a[1])/L;q=(x,z,a[2]+(b[2]-a[2])*t);f=dict(e);f['P']=[q]+S[k+1:];e['P']=S[:k+1]+[q];E.append(f);return q
def acces(k,r,b,ville):
    _,px,pz,u,i,x,z,t=b;q=coupe(i,x,z);fin=(px-u[0]*(r-7),pz-u[1]*(r-7),0);y=q[2]-.1;fin=(fin[0],fin[1],y+t*0);E.append(dict(P=[q,fin],w=6,t=True,imp=5,s=0,rp=False,pont=False,l=30,urb=False,n=0,v=0,lieu=k))
    LIEUX[k]=dict(p=[round(px,1),round(pz,1)],r=r,t=round(t if t>.05 else 0,3),y=round(y+(t*(r-7) if t>.05 else 0),2),u=[round(u[0],4),round(u[1],4)],v=ville)
for k,(v,dx,dz,r,p) in CH.items():
    x,z=VILLES[v];b=terrain(x+dx,z+dz,r,p,2600 if p else 1600)
    if not b:print('rien pour',k,v);continue
    acces(k,r,b,v);print(k,v,[round(a) for a in b[1:3]],'à',round(b[0]),'m, pente',round(b[7],3))
# ---------- dépôt : bout de la vraie entrée
for i,e in enumerate(E):
    for q in(e['P'][0],e['P'][-1]):
        if math.hypot(q[0]-48,q[1]-1)<3:dep=(i,q)
print('entrée du dépôt',dep,E[dep[0]]['P'])
# ---------- carrefours
ND=[];ix={}
def noeud(q):
    k=cle(q)
    if k not in ix:ix[k]=len(ND);ND.append([q[0],q[1]])
    return ix[k]
for e in E:e['a'],e['b']=noeud(e['P'][0]),noeud(e['P'][-1])
LIEUX['depot'].update(i=ix[cle(dep[1])])
for i,e in enumerate(E):
    if e.get('lieu'):LIEUX[e['lieu']]['i']=e['b']
# ronds-points : centre et rayon de l'îlot
RD=[i for i,e in enumerate(E) if e['rp']];vu=set();ILOTS=[];deg=collections.defaultdict(list)
for i in RD:deg[E[i]['a']].append(i);deg[E[i]['b']].append(i)
for i in RD:
    if i in vu:continue
    st,co=[i],[];vu.add(i)
    while st:
        j=st.pop();co.append(j)
        for q in(E[j]['a'],E[j]['b']):
            for k in deg[q]:
                if k not in vu:vu.add(k);st.append(k)
    P=[q for j in co for q in reech(E[j]['P'],1.5)];x=(max(p[0] for p in P)+min(p[0] for p in P))/2;z=(max(p[1] for p in P)+min(p[1] for p in P))/2;R=[math.hypot(p[0]-x,p[1]-z) for p in P];w=max(E[j]['w'] for j in co)
    if min(R)>3 and max(R)<60:ILOTS.append([round(x,1),round(z,1),round(max(1.500,sum(R)/len(R)-w/2-.6),1),round(sum(R)/len(R),1)])
print('ronds-points',len(ILOTS),[i for i in ILOTS if math.hypot(i[0]-2000,i[1])<1800])
# entrées d'agglomération
PAN=[];par=collections.defaultdict(list)
for i,e in enumerate(E):par[e['a']].append((i,1));par[e['b']].append((i,-1))
for k,l in par.items():
    u=[t for t in l if E[t[0]]['urb'] and E[t[0]]['imp']<5];r=[t for t in l if not E[t[0]]['urb'] and E[t[0]]['imp']<5 and not E[t[0]]['rp']]
    if u and r:
        x,z=ND[k];v,dv=min(((v,math.hypot(x-c[0],z-c[1])) for v,c in VILLES.items()),key=lambda t:t[1])
        if dv<2600:
            for i,s in r:PAN.append([i,s,v])
print('panneaux',len(PAN),collections.Counter(p[2] for p in PAN))
# ---------- écriture : blocs binaires compressés
buf=[];meta={}
def bloc(nom,a):
    a=np.ascontiguousarray(a);b=a.tobytes();buf.append(b+b'\0'*(-len(b)%4));meta[nom]=[a.dtype.str[1:],len(a.reshape(-1))]
A=np.round(alt*10).astype('i4');bloc('alt',np.concatenate([A[:,:1],np.diff(A,axis=1)],1).astype('i2'))
F=np.round(np.load(D+'/loin.npy')).astype('i4');bloc('loin',np.concatenate([F[:,:1],np.diff(F,axis=1)],1).astype('i2'));bloc('couv',couv)
et=[];pt=[]
for e in E:
    P=e['P'];et.append([e['a'],e['b'],len(P),round(e['w']*10),e['t']*1+e['s']*2+e['rp']*4+e['pont']*8+e['urb']*16+(e['imp']<<5),e['l'],e['n'],e['v']])
    prev=None
    for q in P:pt.append([round(q[0]*4),round(q[1]*4),round(q[2]*40)])
bloc('rt',np.array(et).T.astype('i2'));bloc('pts',np.array(pt).T.astype('i2'));print('points de route',len(pt),'carrefours',len(ND));bloc('nd',np.round(np.array(ND)*4).T.astype('i2'))
B.sort(key=lambda b:(int((b[1]+H)//250),int((b[0]+H)//250)))
R=[];Q=[];from shapely.geometry import Polygon;from shapely import STRtree
_G=[Polygon(b[2]).buffer(0) for b in B];_S=STRtree(_G);_st=collections.Counter()
def fiche(i,r):# type de maison, étages, toit : fiche IGN, sinon d'après la taille et le voisinage
    x,z,P,A,h,k,p=B[i];g=_G[i].buffer(.7);vois=[j for j in _S.query(g) if j!=i and _G[j].area>25 and _G[j].intersects(g)];dense=len(_S.query(_G[i].buffer(16)));u=p['usage_1'];n=p['nombre_d_etages'] or max(1,min(6,round((h-.3)/2.75)));m=(p['materiaux_des_murs'] or '')[:1];t=(p['materiaux_de_la_toiture'] or '')[:1];lo=p['nombre_de_logements'] or 0
    st=6 if A<46 or u=='Annexe' else 4 if u=='Commercial et services' and A>60 else 3 if (n>=4 and A>170) or lo>5 else 2 if vois and dense>7 else 0 if n==1 or h<4.6 else 1
    if n*2.35>h:n=max(1,int(h/2.35))
    a,b=p['altitude_minimale_toit'],p['altitude_maximale_toit'];rh=0 if not a or not b else max(0,b-a);plat=t=='4' or (k==0 and st in(3,4) and a and b and b-a<.9 and A>300);_st[st]+=1
    c=np.clip(teinte_toit(*r[1:6]),0,255);col=(int(c[0])>>3)<<11|(int(c[1])>>2)<<5|int(c[2])>>3
    v=st|(1 if m=='1' else 0)<<3|(1 if plat else 0)<<4|min(7,n)<<5|min(63,round(rh*8))<<8
    return [col-65536 if col>32767 else col,v]
libre=lambda x,z:all(math.hypot(x-l['p'][0],z-l['p'][1])>l['r']+6 for l in LIEUX.values() if 'p' in l)
for _i,(x,z,P,Ar,h,k,_p) in enumerate(B):
    if not libre(x,z):continue
    r=rect(P)
    if Ar/r[0]>.8 or len(P)<5:R.append([round(r[1]*4),round(r[2]*4),round(r[3]*10),round(r[4]*10),round((r[5]%math.pi)*1000),round(h*10)*8+k,*fiche(_i,r)])
    else:Q.append((round(h*10)*8+k,[(round(a*4),round(b*4)) for a,b in P],fiche(_i,r),[(round(a*4),round(b*4),round(c*10),round(d*10),round((t%math.pi)*1000)) for a,b,c,d,t in pans(P)] if k!=3 else []))
bloc('rect',np.array(R).T.astype('i2'));bloc('poly',np.array([v for h,P,f,T in Q for v in [len(P),h]+f+[len(T)]+[c for p in P for c in p]+[c for p in T for c in p]]).astype('i2'));pickle.dump(_cp,open(_CP,'wb'));print('rectangles',len(R),'polygones',len(Q),'pans',sum(len(q[3]) for q in Q),_st)
for l in LIEUX.values():l.setdefault('v','Vaison-la-Romaine')
# ---------- signalisation : rattachée au tronçon, à la fraction du trajet et au sens concerné
_pp=[(x,z,i,k) for i,e in enumerate(E) if not e['t'] or e.get('imp',5)<5 for k,(x,z,_) in enumerate(reech(e['P'],2))];_pk=cKDTree([q[:2] for q in _pp]);_lg=[len(reech(e['P'],2))-1 for e in E];EQ=[];_vu=collections.defaultdict(list)
for t,x,z,cap in OSM['eq']:
    d,i=_pk.query((x,z))
    if d>(11 if t in('bus','lampe') else 7):continue
    _,_,i,k=_pp[i];S=reech(E[i]['P'],2);n=len(S)-1;a,b=S[max(0,k-1)],S[min(n,k+1)];se=0
    if cap is not None:se=1 if (b[0]-a[0])*math.cos(cap)+(b[1]-a[1])*math.sin(cap)>0 else -1
    elif t in('stop','cede','feu'):se=1 if k>n/2 else -1
    if t in('bus','lampe'):se=1 if (b[0]-a[0])*(z-S[k][1])-(b[1]-a[1])*(x-S[k][0])>0 else -1
    if t in('stop','cede') and (k if se<0 else n-k)*2>30:continue
    if E[i]['s'] and se<0:se=1
    if any(math.hypot(x-u,z-v)<(2 if t=='lampe' else 7) and w==se for u,v,w in _vu[t]):continue
    _vu[t].append((x,z,se));EQ.append([['feu','stop','cede','passage','dos','bus','lampe'].index(t),i,round(k/n*1000),se])
print('signalisation',collections.Counter(q[0] for q in EQ))
_rk=cKDTree([q[:2] for q in _pp]);LG=[]
for l in OSM['lignes']:
    q=[(l[i]/2,l[i+1]/2) for i in range(1,len(l),2)]
    if max(abs(v) for p in q for v in p)<H-200 and min(_rk.query(p)[0] for p in q)<45 and not any(-34<x<130 and -112<z<100 for x,z in q):LG.append(l)
print('haies et murs',len(LG))
# ---------- directions des ronds-points : par où passe le chemin le plus court vers chaque ville
import heapq
VX=dict(VILLES);VX={k:tuple(v) for k,v in VX.items() if max(map(abs,v))<H};VX.update({'Nyons':(1500,-6900),'Orange':(-6500,500),'Avignon':(-6800,4500),'Carpentras':(3700,6900),'Buis-les-Baronnies':(6900,500),'Mont Ventoux':(4800,6700)})
_nk=cKDTree(ND);_ad=collections.defaultdict(list)
for i,e in enumerate(E):
    if e['t']:continue
    L=sum(math.hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(e['P'],e['P'][1:]));c=L/e['l']*(1 if e['imp']<=3 else 1.35 if e['imp']==4 else 2.2);_ad[e['b']].append((e['a'],c,i))
    if not e['s']:_ad[e['a']].append((e['b'],c,i))
DV={}
for v,p in VX.items():
    cand=[i for i in _nk.query(p,60)[1] if any(E[j]['imp']<=3+(v in VILLES)*2 for _,_,j in _ad[i])] or [_nk.query(p)[1]];d={cand[0]:0};T=[(0,cand[0])]
    while T:
        a,n=heapq.heappop(T)
        if a>d[n]:continue
        for m,c,i in _ad[n]:
            if a+c<d.get(m,1e9):d[m]=a+c;heapq.heappush(T,(a+c,m))
    DV[v]=d
_rn=collections.defaultdict(list);DIR=[]
for i in RD:_rn[E[i]['a']];_rn[E[i]['b']]
def groupe(n):# nœuds du même anneau
    g={n};st=[n]
    while st:
        a=st.pop()
        for i in RD:
            if a in(E[i]['a'],E[i]['b']):
                for b in(E[i]['a'],E[i]['b']):
                    if b not in g:g.add(b);st.append(b)
    return g
_fait=set()
for n in list(_rn):
    if n in _fait:continue
    g=groupe(n);_fait|=g;S=[(m,i) for m in g for i,e in enumerate(E) if not e['rp'] and not e['t'] and (e['a']==m or (e['b']==m and not e['s']))];pris=collections.defaultdict(list)
    for v,d in DV.items():
        c=min(((d.get(E[i]['b'] if E[i]['a']==m else E[i]['a'],1e9)+sum(math.hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(E[i]['P'],E[i]['P'][1:]))/E[i]['l'],m,i) for m,i in S),default=None)
        if c and c[0]<1e8:pris[c[1],c[2]].append((c[0],v))
    for m,i in S:
        l=[v for _,v in sorted(pris[m,i])];gr=[v for v in l if v in('Nyons','Orange','Avignon','Carpentras','Vaison-la-Romaine')];l=(l[:1]+[v for v in gr if v not in l[:1]])[:2]
        DIR.append([m,i,l])
print('directions',len(DIR),[(ND[a],noms[E[b]['n']],c) for a,b,c in DIR if math.hypot(*ND[a])<700])
meta=dict(blocs=meta,noms=noms,ilots=ILOTS,lieux=LIEUX,villes=VILLES,panneaux=PAN,eq=EQ,lignes=LG,dir=DIR)
z=gzip.compress(b''.join(buf),9);print('carte',len(z)//1024,'Ko')
open(OUT+'/carte.js','w').write('/* Données IGN (BD TOPO, RGE ALTI), Licence Ouverte 2.0. Fabriqué par outils/carte/carte.py */\nconst CARTE='+json.dumps(meta,default=float,ensure_ascii=False,separators=(',',':'))+';CARTE.gz="'+base64.b64encode(z).decode()+'";\n')
# ---------- vue aérienne, éclaircie, en quatre images (inchangée : ajouter « photos » pour la refaire)
if 'photos' not in sys.argv:sys.exit()
def teinte(im):
    a=np.asarray(im).astype('f4')/255;a=np.clip(a,0,1)**.72;m=a.mean(2,keepdims=True);a=np.clip(m+(a-m)*1.35,0,1);a=a*np.array([1.04,1.0,.9]);return Image.fromarray((np.clip(a,0,1)*255).astype('u1'))
def webp(im,q):b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);return b.getvalue()
im=teinte(Image.open(D+'/photo.png').convert('RGB').resize((3072,3072),Image.LANCZOS))
o=[webp(im.crop((i*1536,j*1536,i*1536+1536,j*1536+1536)),52) for j in range(2) for i in range(2)]
o.append(webp(teinte(Image.open(D+'/centre.png').convert('RGB').resize((2560,2560),Image.LANCZOS)),50));o.append(webp(teinte(Image.open(D+'/parc.png').convert('RGB')),62)) # 3 km autour, puis le parc
print('photo',[len(b)//1024 for b in o]);open(OUT+'/photos.js','w').write('/* BD ORTHO, IGN, Licence Ouverte 2.0 */\nconst PHOTOS='+json.dumps(['data:image/webp;base64,'+base64.b64encode(b).decode() for b in o])+';\n')
