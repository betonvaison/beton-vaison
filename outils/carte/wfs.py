import sys,json,subprocess,urllib.parse,concurrent.futures as F
X0,Y0=map(float,open('o.txt').read().split())
def une(t,box,start,props=None):
  q={'SERVICE':'WFS','VERSION':'2.0.0','REQUEST':'GetFeature','TYPENAMES':'BDTOPO_V3:'+t,'SRSNAME':'EPSG:2154','OUTPUTFORMAT':'application/json','COUNT':5000,'STARTINDEX':start,'BBOX':','.join(map(str,box))+',EPSG:2154'}
  for e in range(4):
    r=subprocess.run(['curl','-s','-m','60','https://data.geopf.fr/wfs/ows?'+urllib.parse.urlencode(q)],capture_output=True).stdout
    try:return json.loads(r)
    except Exception:pass
  print('echec',t,start,r[:300]);return{'features':[],'numberMatched':0}
def couche(t,h):
  box=(X0-h,Y0-h,X0+h,Y0+h);a=une(t,box,0);f=a['features'];n=a.get('numberMatched') or a.get('totalFeatures') or 0
  with F.ThreadPoolExecutor(6) as ex:
    for b in ex.map(lambda s:une(t,box,s),range(5000,n,5000)):f+=b['features']
  json.dump(f,open(t+'.json','w'));print(t,len(f),'/',n,flush=True)
if __name__=='__main__':
  with F.ThreadPoolExecutor(5) as ex:list(ex.map(lambda a:couche(a.split(':')[0],float(a.split(':')[1])),sys.argv[1:]))
