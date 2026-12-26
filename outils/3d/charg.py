import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from c import *
Hl=0.4482;mode=sys.argv[1];ech=int(sys.argv[2]) if len(sys.argv)>2 else 32
s=raz(1200,640,0,ech);soleil((42,0,-28),2.45);camera((4.1,0,1.9),4,0,9)
blanc=mat('blanc',(.86,.87,.86),.3,0,.6);vert=mat('vert',(.012,.23,.055),.33,0,.6);noir=mat('noir',(.018,.02,.021),.55);gris=mat('gris',(.10,.11,.11),.5,.2);alu=mat('alu',(.62,.64,.65),.28,.9);pneu=mat('pneu',(.022,.022,.022),.9,bump=.3,ech=25);verre=mat('verre',(.02,.035,.035),.05,.1,1);orange=mat('orange',(.95,.25,.01),.25);acier=mat('acier',(.30,.31,.31),.45,.7,bump=.15,ech=12);rouge=mat('rouge',(.55,.01,.01),.3)
sable=bpy.data.materials.new('sable');sable.use_nodes=True;n=sable.node_tree;b=n.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.95;t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=9;t.inputs['Detail'].default_value=12;t.inputs['Roughness'].default_value=.75;tc=n.nodes.new('ShaderNodeTexCoord');n.links.new(tc.outputs['Object'],t.inputs['Vector']);r=n.nodes.new('ShaderNodeValToRGB');n.links.new(t.outputs[0],r.inputs[0]);e=r.color_ramp.elements;e[0].position=.3;e[0].color=(.34,.19,.07,1);e[1].position=.7;e[1].color=(.72,.48,.23,1);n.links.new(r.outputs[0],b.inputs['Base Color']);bp=n.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.8;bp.inputs['Distance'].default_value=.05;n.links.new(t.outputs[0],bp.inputs['Height']);n.links.new(bp.outputs[0],b.inputs['Normal'])
R=.73;ROUES=(1.75,4.75);Yv=-1.22
def roue(x):
    o=[tour([(0,.4),(-.03,.46),(-.02,R-.14),(.03,R-.05),(.09,R-.03),(.42,R-.03),(.5,R-.1),(.5,.4)],pneu,c=(x,Yv,R),b=False)]
    for k in range(26):
        a=2*math.pi*k/26
        for d,y0,y1 in((0,-.012,.27),(math.pi/26,.24,.5)):
            c=profil([(-.045,-.07),(.045,-.07),(.032,.012),(-.032,.012)],y0,y1,pneu,.008);c.location=(x+math.sin(a+d)*(R-.012),Yv,R+math.cos(a+d)*(R-.012));c.rotation_euler=(0,a+d,0);o.append(c)
    o+= [tour([(-.03,.44),(-.045,.425),(0,.405),(.06,.38),(.06,.27),(.03,.25)],blanc,c=(x,Yv,R),b=False),tour([(.05,.26),(-.02,.22),(-.05,.17),(-.07,.15),(-.08,.05),(-.08,.001)],vert,c=(x,Yv,R))]
    for k in range(12):
        a=2*math.pi*k/12;o.append(tour([(-.0,.02),(.05,.02)],noir,c=(x+.235*math.sin(a),Yv-.01,R+.235*math.cos(a)),n=10))
    return o
roues=[roue(x) for x in ROUES]
for x in ROUES:tour([(0,R),(.5,R)],pneu,c=(x,.75,R));tour([(-.9,.2),(.9,.2)],gris,c=(x,0,R),n=24)
base=[]
A=base.append
# châssis arrière + articulation + châssis avant
A(profil([(.55,.75),(2.6,.62),(3.1,.7),(3.1,1.25),(.55,1.3)],-.55,.55,gris));A(boite(3.05,3.4,-.18,.18,.62,1.4,noir));A(profil([(3.35,.7),(3.75,.55),(5.2,.6),(5.3,1.1),(4.4,1.75),(3.95,2.0),(3.45,2.0),(3.4,1.2)],-.42,.42,gris))
# capot moteur vert, contrepoids
A(profil([(.42,1.2),(.42,1.75),(.62,2.08),(1.35,2.28),(2.35,2.32),(2.45,1.35),(2.2,1.35),(1.2,1.35),(1.0,1.2)],-.88,.88,vert,.07,4))
A(profil([(.7,2.1),(1.35,2.3),(2.3,2.34),(2.3,2.44),(1.7,2.43),(.98,2.28)],-.62,.62,noir,.05,3))
A(profil([(.18,.72),(.12,.95),(.2,1.28),(.6,1.3),(.95,1.05),(.95,.7)],-1.0,1.0,gris,.07,4));A(boite(.135,.17,-.95,-.7,1.0,1.18,rouge))
A(boite(.95,1.42,-.9,-.86,1.45,1.98,noir,.02))
for i in range(6):A(boite(.98,1.39,-.915,-.89,1.5+i*.078,1.535+i*.078,gris,.004))
A(tube((1.15,-.35,2.3),(1.15,-.35,2.85),.075,noir));A(tube((1.15,-.35,2.82),(1.0,-.35,2.98),.07,noir));A(tour([(0,.1),(.02,.12),(.3,.12),(.36,.06)],noir,'z',c=(2.15,-.62,2.32),n=28))
# cabine
A(profil([(2.42,1.38),(3.62,1.38),(3.74,1.62),(3.74,2.05),(2.42,2.05)],-.82,.82,vert,.05,4))
A(profil([(2.5,2.0),(2.52,3.1),(3.5,3.1),(3.72,2.0)],-.74,.74,verre,.02))
for p in([(2.42,1.95),(2.44,3.15),(2.56,3.15),(2.56,1.95)],[(3.64,1.95),(3.44,3.15),(3.52,3.15),(3.76,1.95)],[(3.1,1.95),(3.06,3.15),(3.12,3.15),(3.17,1.95)]):
    A(profil(p,-.79,-.7,vert,.012));A(profil(p,.7,.79,vert,.012))
A(profil([(2.36,3.12),(2.38,3.26),(2.46,3.31),(3.6,3.31),(3.72,3.24),(3.74,3.12)],-.86,.86,blanc,.045,4))
A(boite(2.6,3.02,-.79,-.755,1.5,1.95,vert,.03));A(boite(2.68,2.8,-.83,-.78,1.86,1.9,noir,.008))
A(tour([(0,.06),(.1,.055),(.12,.02)],orange,'z',c=(2.6,-.5,3.31),n=24));A(boite(3.55,3.66,-.98,-.82,3.02,3.14,alu,.02));A(boite(3.72,3.8,-1.12,-.95,2.35,2.72,noir,.03));A(tube((3.68,-.8,2.8),(3.76,-1.02,2.7),.018,noir))
# marchepied, garde-corps
for z in(.62,.9,1.18):A(boite(2.68,3.06,-1.12,-.8,z,z+.045,gris,.01))
for x in(2.68,3.03):A(boite(x,x+.035,-1.1,-1.06,.62,1.42,noir,.01))
A(tube((2.62,-1.08,1.4),(2.62,-1.0,2.3),.018,noir))
def aile(x,r,a0,a1,m,ep=.05):
    n=14;an=[math.radians(a0+(a1-a0)*i/n) for i in range(n+1)];return profil([(x+r*math.cos(a),R+r*math.sin(a)) for a in an]+[(x+(r+ep)*math.cos(a),R+(r+ep)*math.sin(a)) for a in reversed(an)],-1.24,-.72,m,.012)
A(aile(1.75,.83,12,168,gris));avant=[aile(4.75,.83,62,172,gris)]
A(decal(1.5,1.72,.82,.82*Hl,-.9,image('bv','%s/bvb.png'%S)))
# bras : pivot (3.85,1.85)
bras=[];P=bras.append
br=[(3.68,1.95),(3.85,2.08),(4.25,2.02),(5.15,1.62),(5.72,1.1),(5.98,.62),(5.9,.45),(5.7,.45),(5.45,.82),(4.95,1.25),(4.1,1.62),(3.72,1.72)]
P(profil(br,-.66,-.56,gris,.02));P(profil(br,.56,.66,gris,.02));P(boite(5.0,5.2,-.6,.6,1.18,1.42,gris,.03))
for x,z in((3.85,1.88),(5.05,1.42),(5.82,.6)):P(tour([(0,.09),(-.03,.08)],alu,c=(x,-.66,z),n=24))
P(profil([(4.75,2.15),(4.95,2.2),(5.3,1.35),(5.15,1.25)],-.08,.08,gris,.02));P(tube((3.75,0,2.05),(4.4,0,2.15),.085,gris));P(tube((4.35,0,2.14),(4.85,0,2.12),.05,alu));P(tube((5.2,0,1.32),(6.12,0,1.08),.05,gris))
P(tube((3.7,-.45,1.15),(4.4,-.45,1.3),.075,gris));P(tube((4.38,-.45,1.3),(5.0,-.45,1.42),.042,alu))
# godet (pose « chargé » ; le site le fait pivoter)
ngd=len(bras)
gd=[(5.86,.42),(5.9,1.15),(6.08,1.5),(6.14,1.48),(6.0,1.12),(6.02,.62),(6.25,.42),(6.6,.42),(7.28,.98),(7.32,.94),(6.68,.3),(6.1,.28)]
P(profil(gd,-1.28,1.28,acier,.012))
fl=[(5.88,.42),(5.92,1.15),(6.1,1.5),(6.5,1.42),(7.28,.98),(6.64,.33),(6.1,.31)]
P(profil(fl,-1.3,-1.26,acier,.012));P(profil(fl,1.26,1.3,acier,.012))
for i in range(0):P(profil([(7.22,.96),(7.46,1.13),(7.36,.94),(7.24,.88)],-1.26+i*.345,-1.15+i*.345,gris,.01))
from mathutils import noise
def tas(x0,x1,y0,y1,f,m,nx=90,ny=60):
    v=[(x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny,0) for i in range(nx+1) for j in range(ny+1)];v=[(x,y,f(x,y)) for x,y,_ in v];return objet(v,[(i*(ny+1)+j,(i+1)*(ny+1)+j,(i+1)*(ny+1)+j+1,i*(ny+1)+j+1) for i in range(nx) for j in range(ny)],m,0,True)
def fs(x,y):
    b=1.42-.36*(x-6.05);d=max(0,1-((x-6.6)/.75)**2)*max(0,1-(y/1.3)**2)**.7;return b-.05+.52*d+.035*noise.fractal(Vector((x*5,y*5,1)),1,2,5)
ngs=len(bras)
P(tas(6.03,7.27,-1.255,1.255,fs,sable))
G=sol();pass
R_=sum(roues,[])
fond=[o for o in bpy.context.scene.objects if o.type=='MESH' and o not in R_ and o not in bras and o not in avant and o is not G]
if mode=='tout':rendu('charg')
if mode=='base':
    for o in R_+bras+avant:o.visible_camera=False
    rendu('charg-base')
if mode in('bras','godet','charge'):
    G.hide_render=True
    for o in fond+R_+avant:o.hide_render=True
    garde={'bras':bras[:ngd],'godet':bras[ngd:ngs],'charge':bras[ngs:]}[mode]
    for o in bras:
        if o not in garde:o.visible_camera=False
        if mode=='bras' and o not in garde or mode!='charge' and o in bras[ngs:]:o.hide_render=True
    rendu('charg-'+mode)
if mode=='avant':
    G.hide_render=True
    for o in fond+R_+bras:o.hide_render=True
    rendu('charg-avant')
if mode=='roue':
    G.hide_render=True
    for o in fond+roues[0]+bras+avant:o.hide_render=True
    rendu('charg-roue')
if mode in('tas','tas2'):
    for o in fond+R_+bras+avant:o.hide_render=True
    def ft(x,y):
        d=math.hypot((x-4.1)/1.0,(y-.2)/1.0)+.18*noise.noise(Vector((x*.9,y*.9,3)));return max(-.05,2.45-.78*math.sqrt(d*d+.12))+.05*noise.fractal(Vector((x*3,y*3,2)),1,2,6)-(.62*math.exp(-((x-2.35)/.62)**2-((y+.3)/1.5)**2) if mode=='tas2' else 0)
    tas(.4,7.8,-3.4,3.8,ft,sable,240,240);rendu(mode)
