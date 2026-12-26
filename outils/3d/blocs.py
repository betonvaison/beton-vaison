import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from c import *
W=1000;H=613;s=raz(W,H,0,int(os.environ.get('E','72')))
soleil((50,0,-38),3.4);camera((2.75,.4,1.18),21,27,6.6)
B=.8
lg=image('lg','%s/logo.png'%S,.85)
def bloc(x,z,L,np,g):
    m=beton(f'b{g}',g);P=[boite(0,L,0,B,0,B,m,.012)]
    if np:
        a,b,h=.095,.05,.065
        for j in(.25,.75):
            for k in range(np):
                cx,cy=(k+.5)*L/np,B*j
                v=[(cx+u*a,cy+w*a,B) for u,w in((-1,-1),(1,-1),(1,1),(-1,1))]+[(cx+u*b,cy+w*b,B+h) for u,w in((-1,-1),(1,-1),(1,1),(-1,1))]
                P.append(objet(v,[(0,1,2,3),(4,5,6,7)]+[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)],m,.006))
    if g in(3,5,9):
        l=.78;h=l*1127/1522;P.append(decal((L-l)/2,(B-h)/2,l,h,-.0015,lg))
    for o in P:o.location=(x+.003,0,z+.002)
    return P
pose=[]
for i in range(3):pose.append((i*1.6,0,1.594,4))
for x,l,n in((0,.794,2),(.8,1.594,4),(2.4,1.594,4),(4,.794,2)):pose.append((x,.8,l,n))
for i in range(2):pose.append((i*1.6,1.6,1.594,0))
G=sol();bl=[bloc(x,z,l,n,i+1) for i,(x,z,l,n) in enumerate(pose)]
def vis(o,cam,tout=True):
    o.hide_render=not tout;o.visible_camera=cam
quoi=sys.argv[1:]
if 'tout' in quoi:rendu('mur')
if 'sep' in quoi:
    G.hide_render=False
    for k,P in enumerate(bl):
        if len(quoi)>1 and str(k) not in quoi[1].split(','):continue
        for i,Q in enumerate(bl):
            for o in Q:vis(o,i==k,i<=k)
        G.visible_camera=False
        rendu(f'bloc{k}')
    if len(quoi)>1 and 'o' not in quoi[1].split(','):sys.exit()
    for Q in bl:
        for o in Q:vis(o,False,True)
    G.visible_camera=True;rendu('mur-ombre')
