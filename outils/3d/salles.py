"""Intérieurs du jeu, d'après les photos du client : l'accueil du bureau et le hangar. Lumière calculée une fois pour toutes (Cycles)."""
import bpy,sys,os,json,math,base64,numpy as np
quoi,SOR=sys.argv[1],sys.argv[2];ICI=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;OB=[];M={}
def mat(n,c,em=0,img=None):
    if n in M:return M[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*[(v/255)**2.2 for v in bytes.fromhex(c[1:])],1);b.inputs['Roughness'].default_value=.8
    if em:b.inputs['Emission Color'].default_value=(1,.97,.92,1);b.inputs['Emission Strength'].default_value=em
    m['c']=c;m['em']=em;M[n]=m;return m
def boite(x0,x1,y0,y1,z0,z1,m,ex=1.):
    v=[(x,y,z) for z in(z0,z1) for x,y in((x0,y0),(x1,y0),(x1,y1),(x0,y1))];f=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    return objet(v,f,m)
def objet(v,f,m):
    me=bpy.data.meshes.new('o');me.from_pydata(v,[],f);me.materials.append(m);o=bpy.data.objects.new('o',me);sc.collection.objects.link(o);OB.append(o);return o
def quad(p,m):return objet(p,[(0,1,2,3)],m)
def poutre(a,b,l,h,m):
    """barre rectangulaire de a à b : largeur l (horizontale), hauteur h"""
    a,b=np.array(a,float),np.array(b,float);d=(b-a)/np.linalg.norm(b-a);s=np.cross(d,(0,0,1) if abs(d[2])<.95 else (1,0,0));s/=np.linalg.norm(s);u=np.cross(s,d);v=[tuple(p+s*i*l/2+u*j*h/2) for p in(a,b) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]
    return objet(v,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],m)
def cyl(x,y,z0,z1,r,m,n=14,r2=None):
    r2=r if r2 is None else r2;v=[(x+(r if k==0 else r2)*math.cos(i*2*math.pi/n),y+(r if k==0 else r2)*math.sin(i*2*math.pi/n),z) for k,z in enumerate((z0,z1)) for i in range(n)];return objet(v,[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m)
def mur(axe,c,a0,a1,z1,trous,m,sens):
    """paroi verticale percée ; axe 'x' : y=c, le long de x ; axe 'y' : x=c, le long de y"""
    A=sorted({a0,a1,*[t[0] for t in trous],*[t[1] for t in trous]});Z=sorted({0,z1,*[t[2] for t in trous],*[t[3] for t in trous]})
    for i in range(len(A)-1):
        for j in range(len(Z)-1):
            am,zm=(A[i]+A[i+1])/2,(Z[j]+Z[j+1])/2
            if any(t[0]<am<t[1] and t[2]<zm<t[3] for t in trous):continue
            P=[(A[i],Z[j]),(A[i+1],Z[j]),(A[i+1],Z[j+1]),(A[i],Z[j+1])];P=[(p,c,z) if axe=='x' else (c,p,z) for p,z in P];quad(P if sens else P[::-1],m)
def lampe(x,y,z,l,w,e,d=(0,0,-1)):
    a=bpy.data.lights.new('l','AREA');a.shape='RECTANGLE';a.size=l;a.size_y=w;a.energy=e;o=bpy.data.objects.new('l',a);o.location=(x,y,z);from mathutils import Vector;o.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
monde=bpy.data.worlds.new('w');sc.world=monde;monde.use_nodes=True;bg=monde.node_tree.nodes['Background']
if quoi=='bureau':
    X,Y,H=5.2,5.0,2.7;bg.inputs[0].default_value=(.75,.86,1,1);bg.inputs[1].default_value=1.6
    bl=mat('blanc','#ece9e4');ch=mat('chene','#b09470');pl=mat('plan','#e8e6e2');gr=mat('placard','#cbc4bd');no=mat('noir','#17181a');alu=mat('alu','#f0f1f1');so=mat('sol','#b5aca1');pf=mat('plafond','#eeeeec');led=mat('led','#ffffff',2.6);vf=mat('verriere','#6f7470');tr=mat('ombre','#3a3835');gi=mat('gris','#33383b');vt=mat('vert','#0b7a38');fe=mat('feuille','#3f7a34');ec=mat('ecran','#2b4a63',.35)
    quad([(0,0,0),(X,0,0),(X,Y,0),(0,Y,0)],so);quad([(0,Y,H),(X,Y,H),(X,0,H),(0,0,H)],pf)
    PO=(3.55,4.55,0,2.12);F1=(.95,2.6,1.0,2.1);F2=(2.35,4.35,1.05,2.15);VE=(1.0,3.5,1.15,2.2)
    mur('x',0,0,X,H,[],bl,False);mur('x',Y,0,X,H,[PO,F1],bl,True);mur('y',X,0,Y,H,[F2],bl,False);mur('y',0,0,Y,H,[VE],bl,True)
    # tableaux des ouvertures (murs de 25 cm), cadres blancs
    def baie(axe,c,s,t,ep=.25,milieu=1,m=alu,b=.06):
        a0,a1,z0,z1=t;B=lambda a,b_,c0,c1,z,w,m_:boite(a,b_,min(c0,c1),max(c0,c1),z,w,m_) if axe=='x' else boite(min(c0,c1),max(c0,c1),a,b_,z,w,m_)
        e=c+s*ep
        B(a0-.02,a0,c,e,z0,z1,bl);B(a1,a1+.02,c,e,z0,z1,bl);B(a0,a1,c,e,z1,z1+.02,bl);z0>.1 and B(a0-.03,a1+.03,c-s*.03,e,z0-.03,z0,alu)
        k0,k1=c+s*.1,c+s*.16
        B(a0,a0+b,k0,k1,z0,z1,m);B(a1-b,a1,k0,k1,z0,z1,m);B(a0+b,a1-b,k0,k1,z1-b,z1,m);z0>.1 and B(a0+b,a1-b,k0,k1,z0,z0+b,m)
        for i in range(1,milieu):q=a0+(a1-a0)*i/milieu;B(q-b/2,q+b/2,k0,k1,z0+b,z1-b,m)
        # moulure intérieure
        for (p,q,r,s_) in((a0-.06,a0,z0-.0,z1),(a1,a1+.06,z0-.0,z1),(a0-.06,a1+.06,z1,z1+.06)):B(p,q,c-s*.012,c,r,s_,alu)
    baie('x',Y,1,PO,milieu=1);baie('x',Y,1,F1);baie('y',X,1,F2,milieu=2)
    # porte vitrée ouverte vers l'intérieur, contre le mur ; bas plein avec le BV (posé par le jeu)
    # verrière d'atelier noire et son vitrage dépoli
    boite(-.05,-.03,VE[0],VE[1],VE[2],VE[3],vf)
    for i in range(6):y=VE[0]+(VE[1]-VE[0])*i/5;boite(-.03,.03,y-.025,y+.025,VE[2],VE[3],no)
    for z in(VE[2],VE[3]):boite(-.03,.03,VE[0]-.025,VE[1]+.025,z-.025,z+.025,no)
    # placards toute hauteur : huit portes
    x0,x1=2.0,5.2;w=(x1-x0)/8;boite(x0,x1,.0,.55,0,2.66,tr)
    for i in range(8):boite(x0+i*w+.003,x0+(i+1)*w-.003,.55,.572,.05,2.65,gr)
    for i in(1,3,5,7):boite(x0+i*w-.012,x0+i*w+.012,.572,.592,.98,1.13,no)
    boite(x0-.02,x0,0,.572,0,2.66,gr);boite(0,X,.0,.012,0,.07,pl);boite(0,.012,0,Y,0,.07,pl);boite(X-.012,X,.6,Y,0,.07,pl)
    # comptoir en chêne : grand côté et retour, tablette haute
    boite(1.4,X,3.02,3.06,0,1.08,ch);boite(1.4,1.44,1.15,3.06,0,1.08,ch);boite(1.32,X,2.82,3.16,1.08,1.125,ch);boite(1.32,1.65,1.12,2.82,1.08,1.125,ch)
    boite(1.44,X,2.22,3.02,.71,.74,pl);boite(1.44,2.1,1.15,2.22,.71,.74,pl)
    for x in(3.55,4.25,5.16):boite(x,x+.03,2.8,3.02,.74,1.08,pl)
    for x in(3.55,4.25,5.12):boite(x,x+.03,2.3,3.0,0,.71,pl)
    boite(2.05,2.09,1.2,2.2,0,.71,ch)
    # meuble bas blanc le long de la verrière
    boite(0,.42,1.1,2.75,0,.86,pl);boite(0,.45,1.07,2.78,.86,.89,pl);boite(.42,.424,1.92,1.928,.03,.84,tr);boite(.42,.435,1.84,1.9,.7,.8,no)
    # poste de travail
    for x in(2.35,4.72):
        boite(x-.27,x+.27,2.72,2.745,.86,1.18,gi);boite(x-.26,x+.26,2.712,2.72,.87,1.17,ec);boite(x-.03,x+.03,2.74,2.77,.76,.95,gi);boite(x-.12,x+.12,2.66,2.82,.74,.752,gi);boite(x-.2,x+.2,2.42,2.55,.74,.755,no);boite(x+.26,x+.31,2.44,2.53,.74,.76,no)
    boite(3.0,3.18,2.5,2.68,.74,.79,gi);boite(3.02,3.07,2.5,2.68,.79,.82,no);boite(3.62,3.84,2.45,2.75,.742,.78,bl);boite(1.35,1.6,1.4,1.75,.74,.98,gi);boite(1.37,1.58,1.42,1.73,.98,.985,bl)
    # chaise de bureau
    for x in(4.4,):
        cyl(x,1.75,.42,.5,.25,no,18);boite(x-.22,x+.22,1.46,1.52,.55,1.05,no);cyl(x,1.75,.08,.42,.03,gi,8)
        for i in range(5):a=i*1.2566;poutre((x,1.75,.08),(x+.28*math.cos(a),1.75+.28*math.sin(a),.05),.04,.03,gi)
    # plante, présentoir et mug
    cyl(.32,4.62,0,.38,.15,pl,18,.19);rng=np.random.default_rng(3)
    for i in range(26):
        a=rng.uniform(0,6.28);l=rng.uniform(.35,.85);r=rng.uniform(.12,.34);p=np.array([.32+.03*math.cos(a),4.62+.03*math.sin(a),.36]);q=p+np.array([r*math.cos(a),r*math.sin(a),l]);q[0]=max(.03,q[0]);q[1]=min(4.95,q[1]);n=np.array([-math.sin(a),math.cos(a),0])*.045;m_=(p+q)/2+np.array([0,0,.07]);objet([tuple(p),tuple(m_-n),tuple(q),tuple(m_+n)],[(0,1,2,3),(3,2,1,0)],fe)
    cyl(1.75,2.98,1.125,1.21,.036,bl,14);boite(4.5,4.72,2.9,3.06,1.125,1.14,vt);boite(4.51,4.71,2.98,2.99,1.14,1.33,bl)
    # plafond : ossature, dalles lumineuses, bouches
    for i in range(1,9):boite(i*.6-.012,i*.6+.012,0,Y,H-.006,H+.01,mat('rail','#c9c9c6'))
    for i in range(1,9):boite(0,X,i*.6-.012,i*.6+.012,H-.006,H+.01,mat('rail','#c9c9c6'))
    for x,y in((1.2,3.6),(3.6,3.6),(1.2,1.2),(3.6,1.2)):
        quad([(x+.02,y+.58,H-.008),(x+.58,y+.58,H-.008),(x+.58,y+.02,H-.008),(x+.02,y+.02,H-.008)],led);lampe(x+.3,y+.3,H-.02,.56,.56,17)
    for x,y in((4.5,2.1),(2.7,4.5)):cyl(x,y,H-.03,H,.17,bl,20);cyl(x,y,H-.036,H-.03,.1,mat('rail','#c9c9c6'),20)
    lampe(1.77,Y+.3,1.55,1.6,1.1,45,(0,-1,-.15));lampe(4.05,Y+.35,1.1,.9,2.1,55,(0,-1,-.1));lampe(X+.3,3.35,1.6,2.0,1.1,40,(-1,0,-.15));RES=1024
else:
    # hangar : s le long de la façade (0 côté silos), t vers le fond
    L,D,HF,HR=51.,14.,5.2,6.35;S0=13.8;NB=7;PAS=(L-S0)/NB;PW=4.5;PH=4.25;bg.inputs[0].default_value=(.8,.89,1,1);bg.inputs[1].default_value=1.5
    bl=mat('panneau','#d9dcda');no=mat('acier','#262a30');so=mat('dalle','#5b5854');be=mat('beton','#a6a39b');pu=mat('panne','#8f9698');ciel=mat('ciel','#ffffff',3);bo=mat('bois','#c2954f');jn=mat('jaune','#e3b21c');vt=mat('vert','#0b7a38');gi=mat('gris','#565d60');pn=mat('pneu','#1d1d1e');rg=mat('rouge','#b03a22');ro=mat('sombre','#2c2a28')
    quad([(0,0,.02),(L,0,.02),(L,D,.02),(0,D,.02)],so)
    P=[(S0+i*PAS+(PAS-PW)/2,S0+i*PAS+(PAS+PW)/2,0,PH) for i in range(NB)]
    mur('x',.16,0,L,HF,P+[(2.2,4.9,1.25,2.1),(7.9,13.2,2.4,3.25)],bl,False);mur('x',D-.16,0,L,HF,[],bl,True)
    zt=lambda y:HF+(HR-HF)*(1-abs(y-D/2)/(D/2))
    for x,s in((.16,1),(L-.16,0)):
        p=[(x,0,0),(x,D,0),(x,D,HF),(x,D/2,HR),(x,0,HF)];objet(p if s else p[::-1],[(0,1,2,3,4)],bl)
    for y0,y1 in((0,D/2),(D/2,D)):quad([(0,y0,zt(y0)),(0,y1,zt(y1)),(L,y1,zt(y1)),(L,y0,zt(y0))],bl)
    # portiques acier, pannes, contreventement
    F=[.4,4.9,9.4]+[S0+i*PAS for i in range(NB)]+[L-.4]
    for x in F:
        for y in(.38,D-.38):
            boite(x-.1,x+.1,y-.2,y+.2,.0,HF-.1,no)
        for y0,y1 in((.35,D/2),(D-.35,D/2)):poutre((x,y0,zt(y0)-.26),(x,y1,zt(y1)-.2),.16,.36,no);poutre((x,y0,zt(y0)-1.0),(x,y0+(1.7 if y1>y0 else -1.7),zt(y0+(1.7 if y1>y0 else -1.7))-.42),.14,.2,no)
    for y in(1.6,3.1,4.6,6.1,7.9,9.4,10.9,12.4):boite(.2,L-.2,y-.035,y+.035,zt(y)-.2,zt(y)-.02,pu)
    for x in(.22,L-.22):
        for y in(3.6,D/2,10.4):boite(x-.05,x+.05,y-.05,y+.05,0,zt(y)-.2,no)
        poutre((x,.5,.2),(x,3.6,4.6),.05,.05,no);poutre((x,3.6,.3),(x,.5,4.6),.05,.05,no)
    # longrine béton au pied des murs, porte de service, lanterneaux
    boite(.16,L-.16,D-.42,D-.16,0,.28,be);boite(6.2,7.15,D-.2,D-.12,.02,2.15,mat('porte','#c6cac9'));boite(7.0,7.05,D-.23,D-.2,1.0,1.12,no)
    for x in(16.5,27,37.6,46.5):quad([(x,3.2,zt(3.2)-.02),(x,4.5,zt(4.5)-.02),(x+1.3,4.5,zt(4.5)-.02),(x+1.3,3.2,zt(3.2)-.02)],ciel);lampe(x+.65,3.85,zt(3.8)-.3,1.2,1.2,120)
    # fosse : bords acier jaune et platelage bois
    fx,fy0,fy1=S0+PAS*1.5,2.6,10.6
    boite(fx-.62,fx+.62,fy0-.12,fy1+.12,.02,.03,jn);boite(fx-.5,fx+.5,fy0,fy1,.03,.034,ro)
    rng=np.random.default_rng(5)
    for i in range(17):
        y=fy0+.25+i*.29
        if y<fy1-2.6:a=rng.uniform(-.03,.03);poutre((fx-.6,y-a,.055),(fx+.6,y+a,.055),.24,.03,bo)
    # établi, armoires, étagères, fûts, pneus, palettes de ciment
    boite(17,23.5,D-1.15,D-.45,.84,.9,bo)
    for x in(17.05,20.2,23.35):boite(x,x+.08,D-1.1,D-.5,.02,.84,gi)
    boite(17.4,18.6,D-1.05,D-.5,.25,.8,vt);boite(21,22.6,D-1.05,D-.5,.25,.8,vt);boite(17,23.5,D-.5,D-.46,1.1,2.2,gi)
    for i in range(14):x=17.3+i*.44;boite(x,x+.05,D-.53,D-.5,1.45+.1*(i%3),1.95,mat('alu','#b9bfc1'))
    boite(19.3,19.65,D-.95,D-.7,.9,1.12,vt)
    for x in(25,26.05,27.1):boite(x,x+1,D-1.0,D-.45,.02,2.0,vt);boite(x+.48,x+.52,D-1.02,D-1.0,.1,1.95,ro)
    for i,(x,y) in enumerate(((29.2,12.9),(29.9,12.95),(30.6,12.9),(29.55,12.3))):cyl(x,y,.02,.9,.29,[vt,gi,rg,vt][i],18);cyl(x,y,.88,.93,.3,no,18)
    for i in range(3):
        for j in range(4 if i<2 else 2):cyl(33+i*1.15,12.75,.04+j*.31,.33+j*.31,.52,pn,22);cyl(33+i*1.15,12.75,.05+j*.31,.335+j*.31,.27,gi,14)
    for i in range(4):
        x=39+i*1.5;boite(x,x+1.2,12.1,13.1,.02,.16,bo)
        for k in range(5 if i%2 else 3):
            for a in range(2):boite(x+.03+a*.59,x+.58+a*.59,12.13+.01*k,13.07,.16+k*.15,.3+k*.15,mat('sac','#c9c2b1'))
    for z in(.6,1.3,2.0):boite(2,6,D-1.1,D-.45,z,z+.05,gi)
    for x in(2,3.95,5.95):boite(x,x+.06,D-1.1,D-.45,.02,2.3,gi)
    for i in range(9):x=2.2+i*.42;z=[.65,1.35,2.05][i%3];boite(x,x+.34,D-1.0,D-.55,z,z+.28,[bo,gi,vt][i%3])
    # tubes lumineux
    for x in F[:-1]:
        x+=2.4
        for y in(4.2,9.8):boite(x-.7,x+.7,y-.06,y+.06,zt(y)-.5,zt(y)-.44,ciel);lampe(x,y,zt(y)-.55,1.4,.3,42)
    for a,b,_,z in P:lampe((a+b)/2,-.2,2.2,PW,PH,260,(0,1,-.12))
    RES=1024
# ---------- lumière : une seule image pour toute la pièce
for o in OB:o.select_set(True)
bpy.context.view_layer.objects.active=OB[0];bpy.ops.object.join();o=bpy.context.object;me=o.data
uv=me.uv_layers.new(name='jour');me.uv_layers.active=uv;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0022 if quoi=='bureau' else .0016,area_weight=0,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
im=bpy.data.images.new('jour',RES,RES,float_buffer=True)
for m in me.materials:
    n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=int(os.environ.get('ECH','96'));sc.cycles.max_bounces=8;sc.cycles.diffuse_bounces=6;sc.cycles.use_denoising=False;sc.render.threads_mode='FIXED';sc.render.threads=2
sc.render.bake.margin=4;bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'})
a=np.array(im.pixels[:]).reshape(RES,RES,4)[::-1,:,:3]
np.save(f'{ICI}/tx/{quoi}.npy',a.astype('f2'))
NM=[m.name for m in me.materials];me.calc_loop_triangles();uv=me.uv_layers['jour'];G={}
UE={'chene':(1/2.05,1/.9),'sol':(1/1.2,1/1.2),'dalle':(1/9,1/9),'panneau':(1,1)}
for t in me.loop_triangles:
    m=NM[t.material_index];n=t.normal;g=G.setdefault(m,[])
    for l in t.loops:
        c=me.vertices[me.loops[l].vertex_index].co;ax=np.argmax([abs(n.x),abs(n.y),abs(n.z)]);p=(c.y,c.z) if ax==0 else (c.x,c.z) if ax==1 else (c.x,c.y);e=UE.get(m,(1,1))
        if m=='chene' and ax==2:p=(c.y,c.x)
        q=uv.data[l].uv;g.append((c.x,c.y,c.z,p[0]*e[0],p[1]*e[1],q.x,q.y))
b=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();R={}
for m,g in G.items():
    g=np.array(g);u,ix=np.unique(np.round(g,5),axis=0,return_inverse=True);R[m]={'c':M[m]['c'],'e':M[m]['em'],'p':b(np.round(u[:,:3]*500).astype('<i2')),'u':b((u[:,3:5]).astype('<f4')),'l':b(np.round(np.clip(u[:,5:7],0,1)*65535).astype('<u2')),'i':b(ix.reshape(-1).astype('<u2'))}
json.dump(R,open(SOR,'w'),separators=(',',':'));print(quoi,sum(len(g) for g in G.values())//3,'triangles',os.path.getsize(SOR),'lumière',np.percentile(a[a.sum(2)>0],[5,50,95]))
