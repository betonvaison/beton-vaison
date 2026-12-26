import bpy,math,os,sys
from mathutils import Vector
S=os.path.dirname(os.path.abspath(__file__))
def raz(w,h,ech,samples=64):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=True;s.render.threads_mode="FIXED";s.render.threads=int(os.environ.get("T","4"))
    s.render.film_transparent=True;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard'
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.cycles.max_bounces=6
    W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;n=W.node_tree;bg=n.nodes['Background'] if 'Background' in n.nodes else n.nodes.new('ShaderNodeBackground')
    tc=n.nodes.new('ShaderNodeTexCoord');sep=n.nodes.new('ShaderNodeSeparateXYZ');r=n.nodes.new('ShaderNodeValToRGB')
    n.links.new(tc.outputs['Generated'],sep.inputs[0]);n.links.new(sep.outputs['Z'],r.inputs[0]);n.links.new(r.outputs[0],bg.inputs[0])
    e=r.color_ramp.elements;e[0].position=.47;e[0].color=(.20,.19,.17,1);e[1].position=.53;e[1].color=(.85,.88,.92,1);x=e.new(1);x.color=(.55,.68,.9,1)
    # Generated de l'environnement : -1..1
    m=n.nodes.new('ShaderNodeMapRange');m.inputs[1].default_value=-1;m.inputs[2].default_value=1;n.links.new(sep.outputs['Z'],m.inputs[0]);n.links.new(m.outputs[0],r.inputs[0])
    bg.inputs[1].default_value=.75
    return s
def soleil(rot,f=3,ang=6):
    l=bpy.data.lights.new('s','SUN');l.energy=f;l.angle=math.radians(ang);l.color=(1,.95,.87);o=bpy.data.objects.new('s',l);o.rotation_euler=[math.radians(a) for a in rot];bpy.context.collection.objects.link(o)
def camera(cible,elev,yaw,ech):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=ech;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o)
    e,y=math.radians(elev),math.radians(yaw);d=Vector((math.sin(y)*math.cos(e),-math.cos(y)*math.cos(e),math.sin(e)))
    o.location=Vector(cible)+d*40;o.rotation_euler=(math.pi/2-e,0,y);c.clip_end=200;bpy.context.scene.camera=o;return o
def mat(nom,col,rough=.5,metal=0,coat=0,bump=0,ech=20):
    m=bpy.data.materials.new(nom);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if bump:
        n=m.node_tree;t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=ech;t.inputs['Detail'].default_value=8;tc=n.nodes.new('ShaderNodeTexCoord');n.links.new(tc.outputs['Object'],t.inputs['Vector'])
        bp=n.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.03;n.links.new(t.outputs[0],bp.inputs['Height']);n.links.new(bp.outputs[0],b.inputs['Normal'])
    return m
def beton(nom,graine=0):
    m=bpy.data.materials.new(nom);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.88
    tc=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(graine*7.3,graine*3.1,graine*1.7);n.links.new(tc.outputs['Object'],mp.inputs[0])
    def bruit(e,d,r=.6):
        t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=e;t.inputs['Detail'].default_value=d;t.inputs['Roughness'].default_value=r;n.links.new(mp.outputs[0],t.inputs['Vector']);return t
    a=bruit(2.2,6);r=n.nodes.new('ShaderNodeValToRGB');n.links.new(a.outputs[0],r.inputs[0]);e=r.color_ramp.elements;e[0].position=.3;e[0].color=(.27,.27,.255,1);e[1].position=.72;e[1].color=(.50,.495,.47,1)
    g=bruit(70,4,.7);mx=n.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='OVERLAY';mx.inputs[0].default_value=.55;n.links.new(r.outputs[0],mx.inputs[6]);n.links.new(g.outputs[0],mx.inputs[7])
    # bulles d'air du béton
    v=n.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=11;n.links.new(mp.outputs[0],v.inputs['Vector']);rr=n.nodes.new('ShaderNodeValToRGB');n.links.new(v.outputs['Distance'],rr.inputs[0]);rr.color_ramp.elements[0].position=.07;rr.color_ramp.elements[0].color=(.35,.35,.35,1);rr.color_ramp.elements[1].position=.12
    m2=n.nodes.new('ShaderNodeMix');m2.data_type='RGBA';m2.blend_type='MULTIPLY';m2.inputs[0].default_value=.55;n.links.new(mx.outputs[2],m2.inputs[6]);n.links.new(rr.outputs[0],m2.inputs[7]);n.links.new(m2.outputs[2],b.inputs['Base Color'])
    b1=n.nodes.new('ShaderNodeBump');b1.inputs['Strength'].default_value=.35;b1.inputs['Distance'].default_value=.02;n.links.new(g.outputs[0],b1.inputs['Height'])
    b2=n.nodes.new('ShaderNodeBump');b2.inputs['Strength'].default_value=.6;b2.inputs['Distance'].default_value=.02;n.links.new(rr.outputs[0],b2.inputs['Height']);n.links.new(b1.outputs[0],b2.inputs['Normal']);n.links.new(b2.outputs[0],b.inputs['Normal'])
    return m
def objet(v,f,m,bev=0,lisse=False,seg=2,nom='o'):
    me=bpy.data.meshes.new(nom);me.from_pydata(v,[],f);me.validate();o=bpy.data.objects.new(nom,me);bpy.context.collection.objects.link(o)
    import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    if m:me.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(25);b.harden_normals=False
    if lisse or bev:
        me.shade_smooth()
        w=o.modifiers.new('w','WEIGHTED_NORMAL');w.keep_sharp=True
        if lisse:me.set_sharp_from_angle(angle=math.radians(32))
    return o
def boite(x0,x1,y0,y1,z0,z1,m,bev=.015):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
    return objet(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,bev)
def profil(pts,y0,y1,m,bev=.03,seg=3):
    n=len(pts);v=[(x,y0,z) for x,z in pts]+[(x,y1,z) for x,z in pts]
    return objet(v,[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m,bev,seg=seg)
def tour(prof,m,axe='y',c=(0,0,0),n=64,b=True):
    """révolution : prof=[(position sur l'axe, rayon)]"""
    v=[];f=[]
    for a,r in prof:
        for k in range(n):
            t=2*math.pi*k/n;p=(r*math.cos(t),r*math.sin(t));q={'y':(p[0],a,p[1]),'x':(a,p[0],p[1]),'z':(p[0],p[1],a)}[axe];v.append((q[0]+c[0],q[1]+c[1],q[2]+c[2]))
    for i in range(len(prof)-1):
        for k in range(n):f.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    if b:f+= [tuple(range(n)),tuple(range((len(prof)-1)*n,len(prof)*n))]
    return objet(v,f,m,0,True)
def tube(a,b,r,m,n=20):
    a,b=Vector(a),Vector(b);L=(b-a).length;o=tour([(0,r),(L,r)],m,'z',n=n);o.rotation_mode='QUATERNION';o.rotation_quaternion=(b-a).to_track_quat('Z','Y');o.location=a;return o
def image(m_nom,chemin,rough=.3):
    m=bpy.data.materials.new(m_nom);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(chemin);n.links.new(t.outputs[0],b.inputs['Base Color']);n.links.new(t.outputs[1],b.inputs['Alpha']);b.inputs['Roughness'].default_value=rough;return m
def decal(x0,z0,l,h,y,m,q=None):
    q=q or [(x0,z0),(x0+l,z0),(x0+l,z0+h),(x0,z0+h)]
    o=objet([(x,y,z) for x,z in q],[(0,1,2,3)],m);u=o.data.uv_layers.new();
    for lp in o.data.loops:u.data[lp.index].uv=[(0,0),(1,0),(1,1),(0,1)][lp.vertex_index]
    return o
def sol(z=0):
    o=objet([(-60,-60,z),(60,-60,z),(60,60,z),(-60,60,z)],[(0,1,2,3)],mat('sol',(.45,.42,.38),.95));o.is_shadow_catcher=True;return o
def rendu(nom):
    bpy.context.scene.render.filepath=f'{S}/r/{nom}.png';bpy.ops.render.render(write_still=True)
