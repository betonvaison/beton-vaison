"""Exporte les modèles pour le jeu 3D : SORTIE=../../jeu/modeles.js python jeu.py
Reprend toupie.py et charg.py en version légère (moins de facettes) ; ajoute la benne et le porteur de pompe."""
import sys,os,re,json,base64,math;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,bpy,c
from mathutils import Matrix
o0,t0=c.objet,c.tour
def objet(v,f,m,bev=0,lisse=False,seg=2,nom='o'):return o0(v,f,m,bev if bev>=.03 else 0,lisse,1,nom)
def tour(prof,m,axe='y',c=(0,0,0),n=64,b=True):
    if n==96:prof=prof[::1]
    return t0(prof,m,axe,c,{96:36,64:18}.get(n,8),b)
c.objet,c.tour=objet,tour
S=c.S;SORTIE={}
COUL={'blanc':(0xf1f2f0,.32,0),'cuve':(0xeff0ee,.3,0),'vert':(0x17803b,.33,0),'noir':(0x1b1f1d,.6,0),'gris':(0x5f6665,.5,.2),'alu':(0xc9cdce,.3,.8),'pneu':(0x191b1a,.9,0),'verre':(0x18272c,.06,.2),'orange':(0xff8a1a,.3,0),'jaune':(0xf7c225,.4,0),'rouge':(0xb8161a,.35,0),'phare':(0xf4f7fa,.1,.2),'grille':(0x9ea3a4,.4,.7),'acier':(0x8d9291,.45,.5),'vbenne':(0x12684c,.42,0),'sable':(0xcfa368,.95,0),'bv':'bv','bvl':'bv','ld':'logo','bvb':'bvb'}
def sources(f):
    s=open(f'{S}/{f}.py').read();s=re.sub(r'^import sys,os;.*$','from c import *',s,1,re.M);return s
def lance(src,mode):
    sys.argv=['x',mode,'1'];g={'__file__':f'{S}/x.py','__name__':'x'};exec(compile('import sys,os\n'+src,'x','exec'),g);return g
def miroir(objs,mini=-.4):
    """les modèles n'avaient qu'un flanc détaillé : on le recopie de l'autre côté"""
    bpy.context.view_layer.update();n=[]
    for o in objs:
        ys=[(o.matrix_world@v.co).y for v in o.data.vertices]
        if max(ys)<mini:
            k=o.copy();k.data=o.data.copy();k.matrix_world=Matrix.Scale(-1,4,(0,1,0))@o.matrix_world;bpy.context.collection.objects.link(k);k['mir']=1;n.append(k)
    return objs+n
def groupe(nom,objs,org=(0,0,0),inv=None):
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();R={}
    for o in objs:
        if o.type!='MESH':continue
        e=o.evaluated_get(dg);me=e.to_mesh();me.calc_loop_triangles();M=o.matrix_world if inv is None else inv@o.matrix_world;Nm=M.to_3x3().inverted().transposed();fl=M.determinant()<0
        uv=me.uv_layers.active;cn=me.corner_normals
        for t in me.loop_triangles:
            mn=o.data.materials[min(t.material_index,len(o.data.materials)-1)].name.split('.')[0];L=R.setdefault(mn,([],[],[]));tex=isinstance(COUL[mn],str);l=list(t.loops)
            if fl:l.reverse()
            for k in l:
                p=M@me.vertices[me.loops[k].vertex_index].co;n=(Nm@cn[k].vector).normalized();L[0].append((p.x-org[0],p.z-org[2],-(p.y-org[1])));L[1].append((n.x,n.z,-n.y))
                u=uv.data[k].uv if uv else (0,0);L[2].append(((1-u[0]) if tex and o.get('mir') else u[0],u[1]))
        e.to_mesh_clear()
    G=[];b=lambda a:base64.b64encode(a.tobytes()).decode()
    for mn,(P,N,U) in R.items():
        P=np.round(np.array(P)*1000).astype('<i2');N=np.round(np.array(N)*127).astype('i1');U=np.round(np.clip(np.array(U),0,1)*65535).astype('<u2')
        A=np.concatenate([P.astype('i4'),N.astype('i4'),U.astype('i4')],1);q,ix=np.unique(A,axis=0,return_inverse=True);ix=ix.reshape(-1);C=COUL[mn];d={'m':C if isinstance(C,str) else list(C),'p':b(q[:,:3].astype('<i2')),'n':b(np.pad(q[:,3:6],((0,0),(0,1))).astype('i1')),'i':b(ix.astype('<u2' if len(q)<65535 else '<u4')),'l':int(len(q)>=65535)}
        if isinstance(C,str):d['u']=b(q[:,6:8].astype('<u2'))
        G.append(d)
    SORTIE[nom]=G;print(nom,sum(len(v[0])//3 for v in R.values()),'triangles',flush=True)
mesh=lambda:[o for o in bpy.context.scene.objects if o.type=='MESH' and o.name[:3]!='sol']
O=(2.14,0,0)
# --- toupie
src=sources('toupie').replace("range(44)","range(0)").replace("def pose_logo","#",0)
g=lance(src,'export');sl=g['G'];rx=[r for r in g['roues']]
corps=[o for o in g['autres'] if not (o.data.materials and o.data.materials[0].name.startswith('pneu') and o not in sum(rx,[]))]
def echelle(o):
    bpy.context.view_layer.update();q=[o.matrix_world@v.co for v in o.data.vertices]
    return o.data.materials[0].name.startswith('alu') and all(.5<p.x<.95 and -1.16<p.y<-.55 and p.z>.95 for p in q)
# l'échelle d'accès à la trémie est à gauche, côté conducteur, et seulement là
ECH=[o for o in corps if echelle(o)];assert len(ECH)==11,len(ECH)
groupe('toupie',[o for o in miroir(corps) if o not in ECH],O)
cu=g['cu'];bpy.context.view_layer.update();groupe('cuve',g['cuv'],inv=cu.matrix_world.inverted())
groupe('roue',rx[0],(1.45,-1.25,.52));groupe('roueav',rx[3],(7.35,-1.25,.52))
# --- porteur seul (châssis + cabine), pour la benne et la pompe
i=src.index('# goulottes de rallonge');j=src.index('# cabine :');k=src.index('# cadre arrière, trémie');porteur=src[:i]+src[j:k]+"\nautres=[o for o in bpy.context.scene.objects if o.type=='MESH' and not any(o in r for r in roues)]\n"
g=lance(porteur,'export');B,P=g['boite'],g['profil'];vert,blanc,noir,gris,alu=(g[x] for x in('vert','blanc','noir','gris','alu'))
corps=[o for o in g['autres'] if not o.data.materials[0].name.startswith('pneu')];groupe('porteur',miroir(corps),O)
av=set(bpy.context.scene.objects)
# benne de livraison d'après la photo du client : ridelles lisses vert foncé, casquette, porte arrière (pivot en (.75, 1.2))
vb=c.mat('vbenne',(.01,.15,.08),.4);z0,z1=1.28,2.66;x0,x1=.35,6.5
B(x0,x1,-1.22,1.22,z0,z0+.1,gris,0)
for y in(-1.26,1.18):B(x0,x1,y,y+.08,z0,z1,vb,0)
for y in(-1.29,1.2):B(x0-.03,x1+.02,y,y+.09,z1,z1+.08,vb,0)
B(x1-.08,x1,-1.26,1.26,z0,z1+.42,vb,0);P([(x1-.05,z1+.36),(x1+.62,z1+.52),(x1+.62,z1+.6),(x1-.05,z1+.44)],-1.2,1.2,vb,0);B(x0-.08,x0+.02,-1.27,1.27,z0-.05,z1+.1,vb,0)
for y in(-1.3,1.24):
    for x in(x0-.05,x1-.12):B(x,x+.16,y,y+.06,z0-.1,z1+.12,vb,0)
    for x in(1.5,3.0,4.6):B(x,x+.12,y,y+.05,z0-.12,z0+.12,noir,0)
B(1.0,6.3,-.55,-.42,1.12,1.28,noir,0);B(1.0,6.3,.42,.55,1.12,1.28,noir,0)
im=c.image('ld2',S+'/bvb.png');im.name='bvb';l=1.75;d=c.decal(2.62,1.62,l,l*.4482,-1.27,im);nv=[o for o in bpy.context.scene.objects if o not in av]
kk=d.copy();kk.data=d.data.copy();kk.matrix_world=Matrix.Scale(-1,4,(0,1,0));kk['mir']=1;bpy.context.collection.objects.link(kk);nv.append(kk)
groupe('benne',nv,(.75,0,1.2))
# --- pompe : carrosserie blanche à filet vert, trémie arrière, tourelle, stabilisateurs verts
def lot(nom,f):
    av=set(bpy.context.scene.objects);f();groupe(nom,[o for o in bpy.context.scene.objects if o not in av],O)
def tourelle(x):
    P([(x-.55,1.1),(x+.55,1.1),(x+.38,2.6),(x-.38,2.6)],-.6,.6,blanc,.04);c.tour([(2.6,.55),(2.75,.55),(2.8,.4),(3.45,.36)],blanc,'z',c=(x,0,0),n=64);B(x-.3,x+.3,-.34,.34,3.3,3.62,blanc,.03)
def pompe():
    B(1.55,5.6,-1.2,1.2,1.12,2.15,blanc,.04)
    for y in(-1.215,1.2):B(1.55,5.6,y,y+.015,1.38,1.52,vert,0);B(4.0,4.03,y-.004,y+.015,1.15,2.1,gris,0);B(2.75,2.78,y-.004,y+.015,1.15,2.1,gris,0);B(1.8,2.5,y-.004,y+.015,1.65,2.0,noir,0)
    P([(.2,.95),(1.2,.95),(1.45,1.7),(-.05,1.7)],-.85,.85,gris,0);B(-.12,1.5,-.92,.92,1.7,1.77,noir,0);tourelle(6.1)
def pumi():
    tourelle(6.15);c.tour([(-.95,.26),(-.9,.32),(.9,.32),(.95,.26)],blanc,'y',c=(5.45,0,2.75),n=64)
    for y in(-1.12,.98):B(3.7,5.6,y,y+.14,1.12,1.55,gris,0)
def pieds():
    for s in(-1,1):
        B(5.75,6.0,min(s*.6,s*2.35),max(s*.6,s*2.35),1.12,1.4,vert,0);B(5.76,5.99,s*2.35-.12,s*2.35+.12,.1,1.62,vert,0);B(5.55,6.2,s*2.35-.32,s*2.35+.32,0,.1,gris,0);B(5.755,5.995,s*2.35-.125,s*2.35+.125,.75,.95,c.mat('rouge',(.6,.02,.02),.4),0)
lot('pompec',pompe);lot('pumic',pumi);lot('pieds',pieds)
# arrière de la Pumi : même trémie et goulotte que la toupie, sans le support avant de cuve
g=lance(src[:i]+src[src.index('# cadre arrière, trémie'):src.index('autres=[o for')]+"\n",'export');T_=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials and not o.data.materials[0].name.startswith('pneu')]
ECH=[o for o in T_ if echelle(o)];assert len(ECH)==11,len(ECH);T_=[o for o in miroir(ECH) if o not in ECH]+[o for o in T_ if o not in ECH]
bpy.context.view_layer.update();groupe('tremie',[o for o in T_ if max((o.matrix_world@v.co).z for v in o.data.vertices)>1.7 and max((o.matrix_world@v.co).x for v in o.data.vertices)<1.7],O)
# cuve de la Pumi : bandes vertes et blanches en hélice
PR=[(0,.3),(.06,.68),(.2,.93),(.45,1.03),(1.0,1.12),(1.5,1.2),(2.1,1.2),(2.75,1.18),(3.5,1.0),(4.35,.8),(5.0,.6)];n=36;MB=c.mat('cuve',(.9,.9,.9),.3);MV=c.mat('vert',(0,.3,.1),.3);v=[(-a,r*math.cos(2*math.pi*(q+t*1.2)/n),r*math.sin(2*math.pi*(q+t*1.2)/n)) for t,(a,r) in enumerate(PR) for q in range(n)];F={0:[],1:[]}
for t in range(len(PR)-1):
    for q in range(n):F[1 if 1<=t and (q//4)%3==0 else 0].append((t*n+q,t*n+(q+1)%n,(t+1)*n+(q+1)%n,(t+1)*n+q))
def seul(fs,m):
    me=bpy.data.meshes.new('c');me.from_pydata(v,[],fs);me.materials.append(m);me.shade_smooth();o=bpy.data.objects.new('c',me);bpy.context.collection.objects.link(o);return o
import bmesh
tot=seul(F[0]+F[1],MB);bm=bmesh.new();bm.from_mesh(tot.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(tot.data);bm.free();tot.data.materials.append(MV)
for q,pg in enumerate(tot.data.polygons):pg.material_index=int(q>=len(F[0]))
groupe('cuvep',[tot])
# --- chargeuse
s=sources('charg').replace("range(26)","range(13)").replace('math.pi/26','math.pi/13').replace('nx=90,ny=60','nx=12,ny=8')
g=lance(s,'export');R_=g['R_'];br=g['bras'];fond=[o for o in g['fond'] if not(o.data.materials[0].name.startswith('pneu'))]+g['avant'];C=(3.25,0,0)
groupe('charg',miroir(fond),C);groupe('croue',g['roues'][0],(1.75,-1.22,.73));a,b_=g['ngd'],g['ngs']
groupe('bras',br[:a],(3.85,0,1.88));groupe('godet',br[a:b_],(5.82,0,.6));groupe('charge',br[b_:],(5.82,0,.6))
open(sys.argv[1] if 0 else os.environ['SORTIE'],'w').write('/* fabriqué par outils/3d/jeu.py, ne pas modifier à la main */\nconst MODELES='+json.dumps(SORTIE,separators=(',',':'))+';\n')
