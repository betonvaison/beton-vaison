import subprocess,urllib.parse
X0,Y0=map(float,open('o.txt').read().split())
def wms(x0,y0,x1,y1,w,h,couche='ORTHOIMAGERY.ORTHOPHOTOS',fmt='image/jpeg',style=''):
  q={'SERVICE':'WMS','VERSION':'1.3.0','REQUEST':'GetMap','LAYERS':couche,'STYLES':style,'CRS':'EPSG:2154','BBOX':f'{X0+x0},{Y0+y0},{X0+x1},{Y0+y1}','WIDTH':w,'HEIGHT':h,'FORMAT':fmt}
  for e in range(4):
    b=subprocess.run(['curl','-s','-m','60','https://data.geopf.fr/wms-r/wms?'+urllib.parse.urlencode(q)],capture_output=True).stdout
    if b[:1]!=b'<' and len(b)>500:return b
  raise SystemExit(b[:600])
