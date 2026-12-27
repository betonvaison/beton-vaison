"""Signalisation réelle (feux, stops, cédez-le-passage, passages piétons, dos d'âne, arrêts de bus, lampadaires, haies, murs, limitations)
à partir de inf.json et seg.json (voir LISEZMOI.md). Écrit osm.json : repère du jeu, cap = sens de circulation concerné."""
import json,math,sys
from shapely import wkb,STRtree,Point
from pyproj import Transformer
D=sys.argv[1];T=Transformer.from_crs(4326,2154,always_xy=True);X0,Y0=map(float,open(D+'/o.txt').read().split())
def loc(p):x,y=T.transform(p[0],p[1]);return (round(x-X0,1),round(Y0-y,1))
geo=lambda q:wkb.loads(bytes.fromhex(q['geometry']))
from shapely.geometry import LineString
S=[];lim=[]
for q in json.load(open(D+'/seg.json')):
    g=geo(q)
    if q['subtype']!='road' or g.geom_type!='LineString' or q['class'] in('footway','path','steps','cycleway'):continue
    L=LineString([loc(c) for c in g.coords]);S.append(L)
    for s in q['speed_limits'] or []:
        v=(s.get('max_speed') or {}).get('value')
        if not v or s.get('when'):continue
        a,b=s.get('between') or (0,1)
        for i in range(5):
            p=L.interpolate(a+(b-a)*(i+.5)/5,True);lim.append([round(p.x),round(p.y),v])
A=STRtree(S);O=[];H=[]
for q in json.load(open(D+'/inf.json')):
    t=q['source_tags'] or [];t=dict(t);c=q['class'];g=geo(q)
    if c in('hedge','wall','retaining_wall','city_wall') and g.geom_type in('LineString','Polygon'):
        l=[loc(p) for p in (g.coords if g.geom_type=='LineString' else g.exterior.coords)];l=list(LineString(l).simplify(.7).coords);H.append([0 if c=='hedge' else 1,*[round(v*2) for p in l for v in p]]);continue
    if g.geom_type!='Point':continue
    k={'traffic_signals':'feu','give_way':'cede','stop':'stop','crossing':'passage','bus_stop':'bus','street_lamp':'lampe'}.get(c)
    if not k:continue
    if c=='crossing' and t.get('traffic_calming'):k='dos'
    elif c=='crossing' and (t.get('crossing')=='unmarked' or t.get('crossing:markings')=='no'):continue
    x,z=loc(g.coords[0]);p=Point(x,z);i=A.nearest(p);L=S[i];cap=None;d=L.distance(p)
    r=t.get('traffic_signals:direction') or t.get('direction')
    if r in('forward','backward') and d<2:
        s=L.project(p);a,b=L.interpolate(max(0,s-3)),L.interpolate(min(L.length,s+3));cap=math.atan2(b.y-a.y,b.x-a.x)+(math.pi if r=='backward' else 0)
    if d<(9 if k in('bus','lampe') else 3):O.append([k,x,z,None if cap is None else round(cap,2)])
json.dump(dict(eq=O,lignes=H,lim=lim),open(D+'/osm.json','w'))
import collections;print(collections.Counter(o[0] for o in O),len(H),len(lim))
