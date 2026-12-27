"""Personnage réaliste du jeu (corps MakeHuman, CC0) : tenue de chantier, gilet et casque. Écrit jeu/humain.js."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
import bpy,bmesh,base64
from mathutils import Vector,noise
SOL=-V[15328:18002,1].min()+.004;OE=cb('joint-l-eye');DY=OE[1]-.809;DZ=OE[2]-.127;HA=cb('joint-l-upper-leg');CR=HA[1]-.112;EP=cb('joint-l-shoulder')[1]-.574;CH=cb('joint-l-ankle')[1]+.748;print('ecarts',DY,DZ,CR,EP,CH)
bpy.ops.wm.read_factory_settings(use_empty=True);scn=bpy.context.scene;R={}
def objet(nom,v,f,w=None):
    m=bpy.data.meshes.new(nom);m.from_pydata([tuple(p) for p in v],[],f);o=bpy.data.objects.new(nom,m);scn.collection.objects.link(o)
    if w is not None:
        for k in range(16):
            g=o.vertex_groups.new(name=str(k))
            for i in np.nonzero(w[:,k]>.004)[0]:g.add([int(i)],float(w[i,k]),'REPLACE')
    return o
def partie(nom,garde,src=None):
    """faces de la base dont tous les sommets sont gardés"""
    fs=[f for f in (src or F) if all(garde[i] for i in f)];ids=sorted({i for f in fs for i in f});mp={i:k for k,i in enumerate(ids)}
    return objet(nom,V[ids],[[mp[i] for i in f] for f in fs],P[ids])
def mod(o,t,**k):
    m=o.modifiers.new(t,t)
    for a,b in k.items():setattr(m,a,b)
    bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=m.name)
def normales(o):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
def pousse(o,f):
    o.data.update();N=[v.normal.copy() for v in o.data.vertices]
    for v,n in zip(o.data.vertices,N):v.co=v.co+n*f(v.co)
def plis(o,a,e):
    o.data.update()
    for v in o.data.vertices:v.co=v.co+v.normal*a*noise.noise(Vector((v.co.x*e,v.co.y*e*.55,v.co.z*e)))
def coupe(o,y,haut=True):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,y,0),plane_no=(0,-1 if haut else 1,0),clear_outer=True);bm.to_mesh(o.data);bm.free()
def rigide(o):
    for v in o.data.vertices:
        t=sum(g.weight for g in v.groups if 10<=int(o.vertex_groups[g.group].name))
        if t:
            for g in v.groups:
                if int(o.vertex_groups[g.group].name)>=10:g.weight=0
            o.vertex_groups['0'].add([v.index],t,'ADD')
def reduit(o,n):
    t=sum(len(p.vertices)-2 for p in o.data.polygons)
    if t>n:mod(o,'DECIMATE',ratio=n/t)
lim=lambda x,a,b:max(a,min(b,x));dx=lambda a,b,x:(lambda t:t*t*(3-2*t))(lim((x-a)/(b-a),0,1))
ids=np.arange(len(V));Y=V[:,1];tr=np.array([(15328<=i<18002) for i in ids]);corps=ids<13380;main=P[:,6]+P[:,9];pied=P[:,12]+P[:,15];tete=P[:,3];brs=P[:,4]+P[:,5]+P[:,7]+P[:,8]+main;jamb=P[:,10:16].sum(1)
# tête et cou, sans l'intérieur de la bouche
o=partie('peau',corps&(Y>.6+EP)&(brs<.5)&(np.abs(V[:,0])<.115));mod(o,'WELD',merge_threshold=.0004);reduit(o,2300);R['peau']=o
for c in('l','r'):R['oeil'+c]=partie('oeil'+c,(ids>=G[f'helper-{c}-eye'][0][0])&(ids<=G[f'helper-{c}-eye'][0][1]));reduit(R['oeil'+c],70)
# mains gantées
o=partie('gants',corps&(main>.55));pousse(o,lambda p:.0035);mod(o,'SMOOTH',factor=.5,iterations=3);reduit(o,700);R['gants']=o
# haut à manches longues, ourlet droit sur les hanches
o=partie('haut',tr&(Y>-.03+CR)&(Y<.665+EP)&(jamb<.97));normales(o);mod(o,'SMOOTH',factor=.5,iterations=5);pousse(o,lambda p:.014+.006*dx(.2,.45,abs(p.x)))
def ampleur(o,A,B,R0,R1,s,a0=0,a1=1):
    A=Vector(A);B=Vector(B);d=(B-A);L=d.length;d=d/L
    for v in o.data.vertices:
        p=v.co
        if p.x*s<.005:continue
        t=(p-A).dot(d)/L
        if a0<=t<=a1:
            q=p-A-d*(t*L);r_=q.length;m=R0+(R1-R0)*lim(t,0,1);f=dx(a0,a0+.18,t)
            if 0<r_<m:v.co=p+q*(m/r_-1)*f
for c,sg in(('l',1),('r',-1)):
    e,k,h=[cb(f'joint-{c}-{n}') for n in('shoulder','elbow','hand')];w=.9 if FE else 1;ampleur(o,e,k,.064*w,.058*w,sg,.25,1.05);ampleur(o,k,h,.058*w,.043*w,sg,-.05,1.2)
coupe(o,.045+CR);rigide(o);mod(o,'SUBSURF',levels=1);plis(o,.013,12);mod(o,'SMOOTH',factor=.5,iterations=2);reduit(o,1400);R['haut']=o
# pantalon droit, un peu ample, qui casse sur la chaussure
o=partie('pantalon',tr&(Y<.215+CR)&(Y>-.775+CH)&(brs<.5));normales(o);mod(o,'SMOOTH',factor=.5,iterations=8);pousse(o,lambda p:.012)
for c,sg in(('l',1),('r',-1)):
    e,k,h=[cb(f'joint-{c}-{n}') for n in('upper-leg','knee','ankle')];w=.9 if FE else 1;ampleur(o,e,k,.098*w,.079*w,sg,.25,1.02);ampleur(o,k,h,.079*w,.077*w,sg,-.02,1.3)
mod(o,'SUBSURF',levels=1);plis(o,.014,10);plis(o,.01,22);mod(o,'SMOOTH',factor=.5,iterations=2);reduit(o,1600);R['pantalon']=o
# chaussures de sécurité : enveloppe lisse du pied, semelle épaisse
for s,k in((1,12),(-1,15)):
    q=V[corps&(P[:,k]>.5)&(Y<-.68+CH)];bm=bmesh.new()
    for p in q:bm.verts.new(p)
    r=bmesh.ops.convex_hull(bm,input=bm.verts[:]);me=bpy.data.meshes.new('c');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('c',me);scn.collection.objects.link(o)
    for v in list(o.data.vertices):pass
    mod(o,'REMESH',mode='VOXEL',voxel_size=.012);mod(o,'SMOOTH',factor=.6,iterations=5);pousse(o,lambda p:.008 if FE else .02)
    for v in o.data.vertices:
        v.co.y=max(v.co.y,-SOL+.004)
    reduit(o,300);g=o.vertex_groups.new(name=str(k));g.add(list(range(len(o.data.vertices))),1,'REPLACE');R['botte'+str(k)]=o
# gilet : tombe droit depuis la poitrine, ouvert aux bras
cou=lambda p:0
o=partie('gilet',tr&(Y>-.03+CR)&(Y<.655+EP)&(brs<.55)&(jamb<.97)&~((Y>.585+EP)&(np.abs(V[:,0])<.072)&(V[:,2]>-.02))&~((Y>.625+EP)&(np.abs(V[:,0])<.072)));normales(o);mod(o,'SMOOTH',factor=.5,iterations=10);pousse(o,lambda p:.034);rigide(o);mod(o,'SUBSURF',levels=1)
B={}
A=lambda p:int((np.arctan2(p.x,p.z+.01)+np.pi)/(2*np.pi)*48)%48
rad=lambda p:(p.x**2+(p.z+.01)**2)**.5
for v in o.data.vertices:
    if .3<v.co.y<.47:B[A(v.co)]=max(B.get(A(v.co),0),rad(v.co))
for v in o.data.vertices:
    p=v.co
    if p.y<.4:
        r=rad(p);k=max(B.get((A(p)+i)%48,0) for i in(-1,0,1))*.96
        if k>r:
            t=dx(.42,.25,p.y);q=(r+(k-r)*t)/r;p.x*=q;p.z=(p.z+.01)*q-.01
coupe(o,.03+CR);plis(o,.007,9);mod(o,'SMOOTH',factor=.5,iterations=3);reduit(o,1000);mod(o,'SOLIDIFY',thickness=.007,offset=-1);R['gilet']=o
# cheveux courts : cuir chevelu légèrement gonflé
fr_=lambda x,y,z:y>.862-.0*z if z>.1 else (y>.80 if z>.045 else y>.74+.25*max(0,z)) 
fr=lambda x,y,z:fr_(x,y-DY,z-DZ)
ch=np.array([corps[i] and Y[i]>.72+DY-.03*FE and fr(*V[i]) and not(abs(V[i][0])>.074 and Y[i]<.835+DY and V[i][2]>-.0) for i in ids]);o=partie('cheveux',ch);pousse(o,lambda p:.009+.006*dx(.84,.9,p.y));
if FE:
    # carré mi-long : volume autour de la tête et mèches jusqu'aux épaules
    yb=.80+DY
    for v in o.data.vertices:
        p=v.co;d=.014*dx(.72+DY,.9+DY,p.y);p.x*=1.09+d*3;p.z=(p.z-.02)*1.08+.018-d*.4;p.y+=d*.6
        if p.y<yb and p.z<.06+DZ:p.y=yb-(yb-p.y)*1.9;p.x*=1.06
    mod(o,'SMOOTH',factor=.5,iterations=3);mod(o,'SUBSURF',levels=1);plis(o,.006,45);mod(o,'SOLIDIFY',thickness=.006,offset=-1);reduit(o,1100)
else:
    plis(o,.007,60);reduit(o,560)
R['cheveux']=o
# casque de chantier : coque, nervures, visière
T=V[corps&(Y>.83+DY)];cx=0;cz=(T[:,2].max()+T[:,2].min())/2;rx=T[:,0].max()+.026;rz=(T[:,2].max()-T[:,2].min())/2+.03;y0=.862+DY;h=T[:,1].max()-y0+.034;v=[];f=[];n=36;m=9
def cq(a,t,e=0):
    c_,s_=np.cos(t),np.sin(t);k=1+e;ner=.006*np.exp(-((np.cos(a)*c_*rx)/.012)**2)*(1-c_**4)+.004*np.exp(-((abs(np.cos(a)*c_*rx)-.04)/.008)**2)*(1-c_**4)
    return[cx+rx*k*np.cos(a)*c_**.8,y0+h*k*s_**.92+ner,cz+rz*k*np.sin(a)*c_**.8]
for j in range(m):
    for i in range(n):v.append(cq(2*np.pi*i/n,np.pi/2*j/m))
v.append(cq(0,np.pi/2))
for j in range(m-1):
    for i in range(n):f.append([j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n])
for i in range(n):f.append([(m-1)*n+i,m*n,(m-1)*n+(i+1)%n])
b0=len(v)
for e,d in((0,.0),(1,-.004),(1,-.009),(0,-.007)):
    for i in range(n):
        a=2*np.pi*i/n;av=max(0,np.sin(a))**1.6;L=e*(.011+.043*av);v.append([cx+(rx+L*.8)*np.cos(a),y0+d-e*.012*av,cz+(rz+L)*np.sin(a)])
for j in range(3):
    for i in range(n):f.append([b0+j*n+i,b0+j*n+(i+1)%n,b0+(j+1)*n+(i+1)%n,b0+(j+1)*n+i])
w=np.zeros((len(v),16));w[:,3]=1;o=objet('casque',v,f,w);normales(o);R['casque']=o
if FE:[R.pop(k) for k in('gilet','casque')]
print('casque avant',cz+rz,y0,h)
# ---------- export
def b(a):return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
S={};tot=0;yl=cb('joint-l-eye')
for nom,o in R.items():
    me=o.data;normales(o) if nom not in('peau','oeill','oeilr') else None;me.update();me.calc_loop_triangles();vs=me.vertices;N=len(vs);co=np.array([v.co for v in vs]);no=np.array([v.normal for v in vs]);W4=np.zeros((N,16))
    for v in vs:
        for g in v.groups:W4[v.index,int(o.vertex_groups[g.group].name)]=g.weight
    if W4.sum()<1e-6:W4[:,3]=1
    if nom.startswith('oeil') or nom=='cheveux':W4[:]=0;W4[:,3]=1
    ix=np.argsort(-W4,1)[:,:4];wt=np.take_along_axis(W4,ix,1);wt/=np.maximum(wt.sum(1,keepdims=True),1e-6);q=np.round(wt*255).astype(int);q[:,0]+=255-q.sum(1)
    # nuance par sommet : 0 normal, 1 lèvres, 2 sourcils, 3 joues rasées, 4 iris, 5 pupille
    nu=np.zeros(N,int)
    if nom=='peau':
        for i,(x,y,z) in enumerate(co-np.array([0,DY,DZ])):
            if abs(y-(.7665))<.0085 and abs(x)<.025-.25*abs(y-.7665) and z>.115:nu[i]=1
            elif ((.8275<y<.8345 and .015<abs(x)<.042) if FE else (.824<y<.838 and .012<abs(x)<.047)) and z>.095:nu[i]=2
            elif not FE and (y<.79 and y>.715 and z>.03 and (abs(x)>.03 or y<.755 or .775<y<.785)):nu[i]=3
    if nom.startswith('oeil'):
        c0=co.mean(0);zm=co[:,2].max()
        for i,(x,y,z) in enumerate(co):
            d=np.hypot(x-c0[0],y-c0[1])
            nu[i]=0 if z<c0[2] or d>.0068 else 5 if d<.003 else 4
    X=np.stack([co[:,2],co[:,1]+SOL,-co[:,0]],1);M=np.stack([no[:,2],no[:,1],-no[:,0]],1);t=np.array([l.vertices for l in me.loop_triangles])
    k='botte' if nom.startswith('botte') else 'oeil' if nom.startswith('oeil') else nom
    S.setdefault(k,[]).append((X,M,ix,q,nu,t));tot+=len(t);print(nom,N,'sommets',len(t),'triangles')
out={}
for k,l in S.items():
    d=0;T=[]
    for q in l:T.append(q[5]+d);d+=len(q[0])
    c=lambda i:np.concatenate([q[i] for q in l]);out[k]={'p':b(np.round(c(0)*10000).astype('<i2')) if c(0).max()<3.2 else 0,'n':b(np.pad(np.round(c(1)*127),((0,0),(0,1))).astype('i1')),'o':b(c(2).astype('u1')),'w':b(c(3).astype('u1')),'c':b(c(4).astype('u1')),'i':b(np.concatenate(T).astype('<u2'))}
JJ=np.stack([J[:,2],J[:,1]+SOL,-J[:,0]],1);PAR=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14]
open(sys.argv[1],'w').write('"use strict";\n/* Personnages : corps MakeHuman (CC0), habillé et allégé par outils/3d/humain.py */\nconst '+('HUMAINE' if FE else 'HUMAIN')+'='+json.dumps({'os':OS,'par':PAR,'j':np.round(JJ,4).tolist(),'m':out},separators=(',',':'))+';\n');print('total',tot,os.path.getsize(sys.argv[1]))
