import numpy as np,gzip,json,os,sys
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'an/anny/data/mpfb2/')
V=[];F=[]
for l in open(D+'3dobjs/base.obj'):
    if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
    elif l[:2]=='f ':F.append([int(x.split('/')[0])-1 for x in l.split()[1:]])
V=np.array(V)
def cible(n,k):
    for l in gzip.open(D+'targets/macrodetails/'+n+'.target.gz','rt'):
        p=l.split()
        if len(p)==4 and p[0][0]!='#':V[int(p[0])]+=k*np.array([float(x) for x in p[1:]])
FE=len(sys.argv)>2 and sys.argv[2]=='f'
if FE:
    cible('universal-female-young-averagemuscle-averageweight',.75);cible('universal-female-old-averagemuscle-averageweight',.25);cible('caucasian-female-young',.75);cible('caucasian-female-old',.25);cible('proportions/female-young-averagemuscle-averageweight-idealproportions',.3)
else:cible('universal-male-young-averagemuscle-averageweight',.55)
if not FE:cible('universal-male-old-averagemuscle-averageweight',.25);cible('universal-male-young-averagemuscle-maxweight',.2)
if not FE:cible('caucasian-male-young',.65);cible('caucasian-male-old',.35);cible('proportions/male-young-averagemuscle-averageweight-idealproportions',.4)
V/=10
cb=lambda n:V[G[n][0][0]:G[n][0][1]+1].mean(0)
G=json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json'))
W=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
OS=['bassin','dos','torse','tete','brasG','avantG','mainG','brasD','avantD','mainD','cuisseG','molletG','piedG','cuisseD','molletD','piedD']
def os_(n):
    s='G' if n.endswith('_l') else 'D'
    for k,v in {'pelvis':'bassin','Root':'bassin','spine_01':'dos','spine_02':'dos','spine_03':'torse','clavicle':'torse','neck':'tete','head':'tete'}.items():
        if n.startswith(k):return OS.index(v)
    for k,v in {'upperarm':'bras','lowerarm':'avant','thigh':'cuisse','calf':'mollet','foot':'pied','ball':'pied'}.items():
        if n.startswith(k):return OS.index(v+s)
    return OS.index('main'+s)
P=np.zeros((len(V),16))
for n,l in W.items():
    for i,w in l:P[i,os_(n)]+=w
s=P.sum(1,keepdims=True);P=np.where(s>0,P/np.maximum(s,1e-9),0)
TETES={'bassin':'joint-pelvis','dos':'joint-spine-3','torse':'joint-spine-2','tete':'joint-neck'}
for q,c in(('G','l'),('D','r')):TETES.update({'bras'+q:f'joint-{c}-shoulder','avant'+q:f'joint-{c}-elbow','main'+q:f'joint-{c}-hand','cuisse'+q:f'joint-{c}-upper-leg','mollet'+q:f'joint-{c}-knee','pied'+q:f'joint-{c}-ankle'})
J=np.array([cb(TETES[o]) for o in OS])
