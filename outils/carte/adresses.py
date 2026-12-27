"""Adresses de la zone (Base Adresse Nationale, licence ouverte) vers jeu/adresses.js : python3 adresses.py o.txt sortie.js"""
import sys,json,subprocess,urllib.parse,concurrent.futures as F
from collections import defaultdict
X0,Y0=map(float,open(sys.argv[1]).read().split());H=6950
def lit(b,n=0):
  q={'SERVICE':'WFS','VERSION':'2.0.0','REQUEST':'GetFeature','TYPENAMES':'BAN.DATA.GOUV:ban','SRSNAME':'EPSG:2154','OUTPUTFORMAT':'application/json','COUNT':1000,'BBOX':','.join(map(str,b))+',EPSG:2154'}
  for e in range(4):
    try:d=json.loads(subprocess.run(['curl','-s','-m','40','https://data.geopf.fr/wfs/ows?'+urllib.parse.urlencode(q)],capture_output=True).stdout)['features'];break
    except Exception as x:pass
  else:sys.exit('echec '+str(b))
  if len(d)<1000:return d
  mx,my=(b[0]+b[2])/2,(b[1]+b[3])/2;return sum((lit(c) for c in[(b[0],b[1],mx,my),(mx,b[1],b[2],my),(b[0],my,mx,b[3]),(mx,my,b[2],b[3])]),[])
N=7;P=2*H/N
with F.ThreadPoolExecutor(6) as ex:f=sum(ex.map(lit,[(X0-H+i*P,Y0-H+j*P,X0-H+(i+1)*P,Y0-H+(j+1)*P) for i in range(N) for j in range(N)]),[])
f=list({a['properties']['id']:a for a in f}.values())
B='0123456789abcdefghijklmnopqrstuvwxyz'
def b36(n):
  n=n+7000;r=''
  while n:r=B[n%36]+r;n//=36
  return r.rjust(3,'0')
V=defaultdict(lambda:defaultdict(dict))
for a in f:
  p=a['properties'];x,y=a['geometry']['coordinates'][:2];n=str(p['numero'] or '');v=(p['nom_voie'] or '').strip()
  if not v or not n:continue
  V[p['nom_commune']][v].setdefault(n+(p['rep'] or ''),(round(x-X0),round(Y0-y)))
t='\n'.join('#'+c+'\n'+'\n'.join(v+'|'+' '.join(b36(x)+b36(z)+n for n,(x,z) in sorted(l.items(),key=lambda i:(int(''.join(k for k in i[0] if k.isdigit()) or 0),i[0]))) for v,l in sorted(r.items())) for c,r in sorted(V.items()))
open(sys.argv[2],'w').write('"use strict";\n/* Base Adresse Nationale (adresse.data.gouv.fr), licence ouverte. Une ligne par rue : nom|position(x, z en base 36)numéro … */\nconst ADRESSES='+json.dumps(t,ensure_ascii=False)+';\n')
print(len(f),{c:(len(r),sum(map(len,r.values()))) for c,r in V.items()},len(t))
