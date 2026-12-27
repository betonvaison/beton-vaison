import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from c import *
mode=sys.argv[1];ech=int(sys.argv[2]) if len(sys.argv)>2 else 32
LARG=9.9;W=int(os.environ.get('RW','1200'));H=int(W*580/1200)
s=raz(W,H,0,ech);camera((4.42,0,1.98),4,0,LARG)
blanc=mat('blanc',(.86,.87,.86),.3,0,.6);vert=mat('vert',(.012,.23,.055),.3,0,.6);noir=mat('noir',(.018,.02,.021),.55);gris=mat('gris',(.13,.14,.14),.5,.3);alu=mat('alu',(.62,.64,.65),.28,.9);pneu=mat('pneu',(.022,.022,.022),.88,bump=.25,ech=30);verre=mat('verre',(.02,.03,.035),.05,.1,1);orange=mat('orange',(.95,.25,.01),.25);jaune=mat('jaune',(.95,.6,.02),.3);rouge=mat('rouge',(.55,.01,.01),.3)
Y=-1.25 # flanc visible
R=.52;ROUES=(1.45,2.83,5.35,7.35)
def roue(x,y0=-1.25,avant=False,R=R,rim=alu):
    o=[]
    o.append(tour([(0,.29),(-.015,.33),(-.01,R-.09),(.03,R-.02),(.07,R),(.28,R),(.32,R-.03),(.33,.3)],pneu,c=(x,y0,R),b=False))
    for k in range(44):
        a=2*math.pi*k/44;c=boite(-.012,.012,.03,.3,-.022,.003,pneu,.004);c.location=(x+math.sin(a)*R,y0,R+math.cos(a)*R);c.rotation_euler=(0,a,0);o.append(c)
    e=.02 if avant else .1
    o.append(tour([(-.012,.325),(-.02,.31),(.03,.295),(e+.03,.27),(e,.2),(e,.14)],rim,c=(x,y0,R),b=False))
    o.append(tour([(e+.01,.15),(e-.06,.12),(e-.09,.085),(e-.11,.05),(e-.11,.001)],gris,c=(x,y0,R)))
    for k in range(10):
        a=2*math.pi*k/10;o.append(tour([(e-.03,.016),(e+.01,.016)],gris,c=(x+.17*math.sin(a),y0,R+.17*math.cos(a)),n=10))
        o.append(tour([(e+.012,.028),(e+.022,.028)],noir,c=(x+.237*math.sin(a+.31),y0-.012,R+.237*math.cos(a+.31)),n=16))
    return o
roues=[roue(x,avant=i>1) for i,x in enumerate(ROUES)]
for x in ROUES:tour([(0,R),(.3,R)],pneu,c=(x,.95,R));tour([(-.9,.09),(.9,.09)],noir,c=(x,0,R),n=20)
# châssis
boite(.35,8.3,-.45,-.36,.82,1.08,gris);boite(.35,8.3,.36,.45,.82,1.08,gris);boite(.6,6.4,-.62,-.5,1.08,1.2,blanc);boite(.6,6.4,.5,.62,1.08,1.2,blanc)
def aile(x,r=.62,a0=8,a1=172,m=noir,y0=-1.27,y1=-.88,ep=.035):
    p=[(x+r*math.cos(math.radians(a)),R+r*math.sin(math.radians(a))) for a in range(a0,a1+1,8)];q=[(x+(r+ep)*math.cos(math.radians(a)),R+(r+ep)*math.sin(math.radians(a))) for a in range(a1-(a1-a0)%8,a0-1,-8)]
    profil(p+q,y0,y1,m,.006)
for x in ROUES[:3]:aile(x)
# caisse arrière, feux
boite(.3,.72,-1.2,1.2,.62,.95,noir);boite(.28,.34,-1.2,-.85,.72,.86,rouge);boite(.2,.3,-1.15,1.15,.42,.52,noir);boite(.33,.36,-1.1,1.1,.96,1.06,jaune)
# coffres et réservoirs entre essieux
boite(3.62,4.05,-1.2,-.7,.5,1.0,noir,.03);tour([(0,.27),(.02,.3),(.62,.3),(.64,.27)],alu,'x',c=(4.12,-.95,.77));
for x in(4.25,4.62):tour([(0,.308),(.035,.308)],noir,'x',c=(x,-.95,.77))
for z in(.48,.75):boite(6.02,6.5,-1.24,-.95,z,z+.05,alu,.01)
boite(6.0,6.62,-1.18,-.7,.5,1.0,gris,.03)
# goulottes de rallonge
tour([(0,.13),(.01,.15),(1.45,.15),(1.46,.13)],noir,'x',c=(1.55,-1.08,1.45));tour([(0,.152),(.35,.152)],alu,'x',c=(1.9,-1.08,1.45));
for x in(1.75,2.75):boite(x,x+.06,-1.2,-.6,1.15,1.32,blanc)
# support avant de cuve, réservoir d'eau, échappement
profil([(5.72,1.15),(6.45,1.15),(6.38,1.5),(6.22,2.15),(5.98,2.15)],-.5,.5,blanc)
tour([(-1.0,.2),(-.97,.29),(-.9,.33),(.9,.33),(.97,.29),(1.,.2)],blanc,c=(6.22,0,2.86));boite(6.15,6.3,-.6,.6,2.1,2.6,blanc)
tube((6.52,-1.05,1.1),(6.52,-1.05,2.75),.085,alu);tour([(0,.105),(.02,.115),(.75,.115),(.77,.105)],mat('grille',(.4,.41,.42),.35,.9,bump=1,ech=60),'z',c=(6.52,-1.05,1.65));tube((6.52,-1.05,2.73),(6.42,-1.05,2.88),.075,alu)
# cabine : profil latéral blanc, passages de roue dégagés
arc=[(7.35+.66*math.cos(math.radians(a)),R+.02+.66*math.sin(math.radians(a))) for a in range(172,7,-8)]
cab=profil([(6.74,1.12),(6.74,2.98),(6.82,3.1),(7.1,3.16),(8.2,3.16),(8.36,3.1),(8.46,2.86),(8.63,2.02),(8.68,1.55),(8.68,1.12)],-1.2,1.2,blanc,.06,5)
profil([(6.68,.78)]+[p for p in arc if p[1]>.78]+[(8.02,.78),(8.02,1.17),(6.68,1.17)],-1.21,1.21,noir,.015)
profil([(8.0,.42),(8.72,.42),(8.8,.5),(8.8,1.0),(8.74,1.17),(8.0,1.17)],-1.22,1.22,noir,.04)
boite(6.76,6.98,-1.21,-1.0,.5,.8,noir,.02)
D=-1.203
def face(p,m,y=D,ep=.012,b=.006):return profil(p,y-ep,y+.05,m,b,2)
# vitre de porte, pare-brise vu de côté, joints
face([(7.32,2.1),(7.32,2.88),(7.38,2.94),(8.08,2.94),(8.16,2.88),(8.32,2.22),(8.28,2.1)],noir,ep=.006);face([(7.37,2.14),(7.37,2.86),(7.41,2.9),(8.05,2.9),(8.12,2.85),(8.27,2.2),(8.24,2.14)],verre,ep=.012)
profil([(8.34,3.03),(8.44,2.86),(8.61,2.06),(8.66,2.06),(8.49,2.9),(8.4,3.06)],-1.12,1.12,verre,.01)
def ligne(pts,l=.012,m=noir):
    for (a,b),(c,d) in zip(pts,pts[1:]):
        dx,dz=c-a,d-b;n=math.hypot(dx,dz);nx,nz=-dz/n*l/2,dx/n*l/2;profil([(a-nx,b-nz),(c-nx,d-nz),(c+nx,d+nz),(a+nx,b+nz)],D-.003,D+.03,m,0)
ligne([(7.26,1.17),(7.26,3.0),(8.13,3.0),(8.4,2.1),(8.4,1.6),(8.06,1.3),(8.06,1.17)])
# liseré vert de vos cabines : montant arrière puis courbe vers l'avant
def bez(p0,p1,p2,n=14):return [((1-t)**2*p0[0]+2*t*(1-t)*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*t*(1-t)*p1[1]+t*t*p2[1]) for t in [i/n for i in range(n+1)]]
g1=[(7.0,3.02)]+bez((7.0,2.35),(7.02,2.02),(7.5,1.9))+[(8.64,1.72)];g2=[(8.65,1.6)]+bez((7.5,1.79),(6.86,1.92),(6.82,2.35))+[(6.82,3.02)]
face(g1+g2,vert,ep=.004,b=0)
face([(7.0,1.86)]+bez((7.0,1.86),(7.2,1.76),(7.5,1.72))+[(8.66,1.53),(8.66,1.49)]+bez((7.5,1.68),(7.15,1.72),(6.97,1.83)),vert,ep=.004,b=0)
boite(7.36,7.52,D-.03,D,2.0,2.04,noir,.008)
decal(7.42,1.24,.55,.55*.36,D-.008,image('bv','%s/bv.png'%S)) if False else None
import bpy as _b
im=image('bvl','%s/bv.png'%S);decal(7.4,1.245,.62,.62*0.4482,D-.012,im)
# phare, rétroviseurs, gyrophare
boite(8.5,8.74,-1.225,-1.0,.92,1.08,mat('phare',(.85,.88,.9),.08,.2,1),.03);boite(8.12,8.2,-1.225,-1.1,1.3,1.36,orange,.01)
boite(8.36,8.5,-1.5,-1.32,2.1,2.75,noir,.05);tube((8.35,-1.2,2.8),(8.42,-1.42,2.72),.025,noir);boite(8.36,8.5,1.32,1.5,2.1,2.75,noir,.05)
tour([(0,.07),(.1,.065),(.12,.03)],orange,'z',c=(7.75,-.75,3.16),n=24)
# cadre arrière, trémie, goulotte, échelle
profil([(.62,1.1),(1.35,1.1),(1.5,1.75),(1.28,2.75),(1.02,2.75),(1.12,1.8)],-.95,-.86,blanc);profil([(.62,1.1),(1.35,1.1),(1.5,1.75),(1.28,2.75),(1.02,2.75),(1.12,1.8)],.86,.95,blanc)
ar=[]
v=[];
for z,(xa,xb,yy) in((3.72,(.12,.98,.5)),(3.38,(.4,.95,.3)),(3.2,(.48,.93,.27))):v+=[(xa,-yy,z),(xb,-yy,z),(xb,yy,z),(xa,yy,z)]
objet(v,[(0,1,2,3),(8,9,10,11)]+[(i+4*j,(i+1)%4+4*j,(i+1)%4+4*j+4,i+4*j+4) for j in(0,1) for i in range(4)],blanc,.03,seg=3);boite(.1,1.0,-.52,.52,3.69,3.78,noir,.02)
profil([(.42,3.3),(.8,3.3),(.86,2.55),(.62,2.12),(.42,2.3)],-.45,.45,blanc,.03);boite(.36,.75,-.32,.32,2.0,2.28,noir,.04)
profil([(.68,2.12),(.6,1.95),(-.22,1.3),(-.32,1.42),(.4,2.18)],-.25,.25,blanc,.03)
for y in(-1.12,-.78):tube((.55,y,1.0),(.6,y,3.4),.022,alu)
for i in range(8):tube((.555+i*.008,-1.12,1.2+i*.29),(.555+i*.008,-.78,1.2+i*.29),.016,alu)
tube((.6,-1.12,3.4),(.9,-.6,3.4),.022,alu)
autres=[o for o in bpy.context.scene.objects if o.type=='MESH' and not any(o in r for r in roues)]
# cuve
A=math.radians(12.2);cu=bpy.data.objects.new('cuve',None);bpy.context.collection.objects.link(cu)
def rr(sx):
    P=[(0,.0),(.0,.35),(.06,.68),(.2,.93),(.45,1.03),(1.5,1.2),(2.75,1.2),(4.35,.8),(5.0,.68),(5.12,.68)]
    for (a,r),(b,q) in zip(P[1:],P[2:]):
        if a<=sx<=b:return r+(q-r)*(sx-a)/(b-a)
    return .68
pr=[(0,.01)]+[(x,rr(x)) for x in(.0,.02,.06,.12,.2,.3,.45,.8,1.15,1.5,2.1,2.75,3.3,3.9,4.35,4.7,5.0,5.12)]+[(5.12,.5)]
cuv=[tour([(-a,r) for a,r in pr],mat('cuve',(.84,.85,.84),.3,0,.7),'x',n=96)]
for a,l,m in((4.42,.13,gris),(1.5,.03,alu),(2.75,.03,alu)):cuv.append(tour([(-a,rr(a)+.0),(-a,rr(a)+(.035 if l>.1 else .008)),(-a-l,rr(a+l)+(.035 if l>.1 else .008)),(-a-l,rr(a+l))],m,'x',n=96))
for a,l in((.62,.16),(3.62,.16)):cuv.append(tour([(-a,rr(a)),(-a,rr(a)+.006),(-a-l,rr(a+l)+.006),(-a-l,rr(a+l))],vert,'x',n=96))
lm=image('ld','%s/logo.png'%S)
def pose_logo(ang):
    NX,NT=24,28;l=1.62;h=l*1127/1522;v=[];f=[];uv=[]
    for i in range(NX+1):
        for j in range(NT+1):
            sx=2.95-l*i/NX;r=rr(sx)+.012;t=ang+h*(j/NT-.5)/1.2;v.append((-sx,-r*math.cos(t),r*math.sin(t)));uv.append((i/NX,j/NT))
    for i in range(NX):
        for j in range(NT):a=i*(NT+1)+j;f.append((a,a+NT+1,a+NT+2,a+1))
    o=objet(v,f,lm,0,True);u=o.data.uv_layers.new()
    for lp in o.data.loops:u.data[lp.index].uv=uv[lp.vertex_index]
    return o
if mode!='base':cuv+=[pose_logo(0),pose_logo(math.pi)]
for o in cuv:o.parent=cu
cu.location=(6.0,0,1.93);cu.rotation_euler=(0,A,0);cu.rotation_mode='XYZ'
G=sol()
def tourne(t):
    from mathutils import Matrix
    cu.matrix_world=Matrix.Translation((6.0,0,1.93))@Matrix.Rotation(A,4,'Y')@Matrix.Rotation(t,4,'X')

import glob
W_=bpy.context.scene.world;n=W_.node_tree;bg=[k for k in n.nodes if k.type=='BACKGROUND'][0];ev=n.nodes.new('ShaderNodeTexEnvironment');ev.image=bpy.data.images.load(os.environ['HDRI']+'/'+os.environ.get('ENVI','sunset')+'.exr')
tc=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.radians(float(os.environ.get('ROT','0'))));n.links.new(tc.outputs['Generated'],mp.inputs[0]);n.links.new(mp.outputs[0],ev.inputs[0]);n.links.new(ev.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=float(os.environ.get('FE','1'))
soleil((58,0,-32),float(os.environ.get('FS','2.2')),2);bpy.data.lights['s'].color=(1,.86,.68)
sc=bpy.context.scene;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.cycles.samples=ech
tourne(0)

R_=sc.render
def bord(a,b,c,d):R_.use_border=True;R_.use_crop_to_border=True;R_.border_min_x=a/1200;R_.border_max_x=c/1200;R_.border_min_y=1-d/580;R_.border_max_y=1-b/580
if mode=='tout':rendu('toupie')
if mode=='base':
    for o in sum(roues,[]):o.visible_camera=False
    rendu('base')
if mode=='roue':
    for o in autres+cuv+sum(roues[:-1],[]):o.visible_camera=False
    G.hide_render=True
    bord(886,408,1026,548);rendu('roue')
if mode=='cuves':
    a,b,n=map(int,sys.argv[3].split(','));bord(165,78,801,396)
    for k in range(a,b):tourne(-math.pi*k/n);rendu('c%02d'%k)
