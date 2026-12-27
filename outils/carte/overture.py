"""Télécharge un thème Overture Maps (données OpenStreetMap, licence ODbL) pour la zone du jeu.
usage : python overture.py THEME TYPE sortie.json col1,col2,...   (pyarrow nécessaire)"""
import subprocess,io,re,sys,json,struct,concurrent.futures as F,pyarrow.parquet as pq,pyarrow as pa
H='https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/'
R='release/2026-12-16.0/'
def get(u,a=None,b=None):
    for _ in range(4):
        r=subprocess.run(['curl','-s','-f','-m','90']+(['-r',f'{a}-{b}'] if a is not None else [])+[u],capture_output=True)
        if r.returncode==0:return r.stdout
    raise IOError(u)
class Fi(io.RawIOBase):
    def __init__(s,u,n):s.u,s.n,s.p=u,n,0;s.c={}
    def seekable(s):return True
    def readable(s):return True
    def tell(s):return s.p
    def seek(s,o,w=0):s.p=o if w==0 else s.p+o if w==1 else s.n+o;return s.p
    def size(s):return s.n
    def read(s,k=-1):
        if k<0:k=s.n-s.p
        if k==0:return b''
        d=get(s.u,s.p,s.p+k-1);s.p+=len(d);return d
    def readinto(s,b):d=s.read(len(b));b[:len(d)]=d;return len(d)
def fic(th,ty):
    x=get(H+f'?list-type=2&prefix={R}theme={th}/type={ty}/').decode()
    return [(k,int(n)) for k,n in re.findall(r'<Key>(.*?)</Key>.*?<Size>(\d+)</Size>',x) if k.endswith('.parquet')]
B=(4.96,44.16,5.19,44.32)
def un(a,cols):
    f=pq.ParquetFile(Fi(H+a[0],a[1]));m=f.metadata;ix={m.schema.column(i).path:i for i in range(m.num_columns)};L=[]
    for g in range(m.num_row_groups):
        r=m.row_group(g);s=lambda n:r.column(ix[n]).statistics
        if s('bbox.xmin').min<=B[2] and s('bbox.xmax').max>=B[0] and s('bbox.ymin').min<=B[3] and s('bbox.ymax').max>=B[1]:L.append(g)
    if not L:return []
    o=[]
    for g in L:
        for q in f.read_row_group(g,columns=cols).to_pylist():
            b=q['bbox']
            if b['xmin']<=B[2] and b['xmax']>=B[0] and b['ymin']<=B[3] and b['ymax']>=B[1]:q['geometry']=q['geometry'].hex();o.append(q)
    return o
th,ty,out=sys.argv[1:4];cols=sys.argv[4].split(',')
fs=fic(th,ty);print(len(fs),'fichiers',sum(n for _,n in fs)>>20,'Mo',flush=True)
o=[]
with F.ThreadPoolExecutor(12) as ex:
    for l in ex.map(lambda a:un(a,cols),fs):o+=l
json.dump(o,open(out,'w'),default=str);print(len(o))
