"""lumières et géométries des pièces -> jeu/salles.js et jeu/img/lum-*.webp"""
import numpy as np,json,sys
from PIL import Image
J=sys.argv[1];S={}
def flou(a,m,r):
    k=np.exp(-np.arange(-2,3)**2/(2*r*r));n=np.zeros_like(a);d=np.zeros(a.shape[:2]+(1,))
    for i,w in enumerate(k):
        for j,x in enumerate(k):n+=w*x*np.roll(a*m,(i-2,j-2),(0,1));d+=w*x*np.roll(m,(i-2,j-2),(0,1))
    return np.where(m>0,n/np.maximum(d,1e-6),a)
for q in('bureau','hangar'):
    a=np.nan_to_num(np.load(f'tx/{q}.npy').astype(float));m=(a.sum(2,keepdims=True)>0).astype(float);a=flou(a,m,.8);v=a[m[:,:,0]>0];M=float(np.percentile(v,99.3));print(q,'moyenne',v.mean(),'max',M)
    b=np.clip(a/M,0,1);b=np.where(b<=.0031308,b*12.92,1.055*b**(1/2.4)-.055);Image.fromarray((b*255+.5).astype('uint8')).save(f'{J}/img/lum-{q}.webp',quality=88);S[q]={'max':round(M,3),'m':json.load(open(f'tx/{q}.json'))}
open(f'{J}/salles.js','w').write('"use strict";\n/* Intérieurs calculés par outils/3d/salles.py */\nconst SALLES='+json.dumps(S,separators=(',',':'))+';\n')
