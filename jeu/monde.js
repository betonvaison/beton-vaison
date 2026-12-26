"use strict";
/* Le monde : relief, routes, dépôt, carrière, chantiers, décor. Unités en mètres. */
const T3=THREE,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,doux=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)},hz=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)};
/* ---------- Réseau routier ---------- */
const N=[[0,0],[170,-40],[300,-180],[180,-330],[-40,-300],[-200,-190],[-170,20],[-330,-60],[90,190],[-120,230],[290,90]];
/* lieux : p = position du centre, n = carrefour d'accès, r = rayon de la plateforme, t = pente du terrain (positif : ça monte en s'éloignant de la route) */
const LIEU={depot:{p:[-72,104],n:0,r:56,t:0},carriere:{p:[-412,-104],n:7,r:42,t:0},
 s1:{p:[258,-36],n:1,r:29,t:0},s2:{p:[252,-398],n:3,r:29,t:0},s3:{p:[-276,-262],n:5,r:29,t:.1},s4:{p:[392,-196],n:2,r:33,t:0},s5:{p:[-190,302],n:9,r:33,t:0},s6:{p:[158,268],n:8,r:32,t:0},s7:{p:[-92,-388],n:4,r:29,t:.12}};
const ROUTE=[[0,1,10,50],[1,2,-14,50],[2,3,16,30],[3,4,-12,50],[4,5,14,70],[5,6,-10,50],[6,0,-8,50],[4,0,22,70],[6,7,12,70],[0,8,-12,50],[8,9,14,70],[9,6,-16,70],[1,10,14,50],[10,8,14,70],[5,7,-14,70]];
for(const k in LIEU){const l=LIEU[k],a=N[l.n],d=Math.hypot(l.p[0]-a[0],l.p[1]-a[1]);l.k=k;l.u=[(l.p[0]-a[0])/d,(l.p[1]-a[1])/d];l.d=[-l.u[1],l.u[0]];l.i=N.length;N.push([l.p[0]-l.u[0]*(l.r-7),l.p[1]-l.u[1]*(l.r-7)]);ROUTE.push([l.n,l.i,0,30,k]);
  l.loc=(x,y)=>[l.p[0]+l.u[0]*x+l.d[0]*y,l.p[1]+l.u[1]*x+l.d[1]*y];l.cap=Math.atan2(l.u[1],l.u[0])}
const naturel=(x,z)=>5*Math.sin(x/95+.6)*Math.cos(z/110)+2.6*Math.sin((x+z)/64)+36*Math.exp(-(((x-402)/52)**2+((z+322)/52)**2))+17*Math.exp(-(((x+128)/30)**2+((z-172)/26)**2))+44*Math.exp(-(((x+478)/36)**2+((z+122)/60)**2))+16*doux(430,520,Math.max(Math.abs(x),Math.abs(z)));
const PTS=[];const RT=ROUTE.map(([a,b,c,l,k],e)=>{const A=N[a],B=N[b],L=Math.hypot(B[0]-A[0],B[1]-A[1]),px=-(B[1]-A[1])/L*c*2,pz=(B[0]-A[0])/L*c*2,M=[(A[0]+B[0])/2+px,(A[1]+B[1])/2+pz],n=Math.max(4,Math.round(L/3)),P=[];let s=0;
  for(let i=0;i<=n;i++){const t=i/n,u=1-t,x=u*u*A[0]+2*u*t*M[0]+t*t*B[0],z=u*u*A[1]+2*u*t*M[1]+t*t*B[1];if(i)s+=Math.hypot(x-P[i-1].x,z-P[i-1].z);P.push({x,z,s,e})}
  /* profil lissé, calé sur les deux carrefours */
  const brut=P.map(p=>naturel(p.x,p.z));P.forEach((p,i)=>{let q=0,w=0;for(let j=Math.max(0,i-9);j<=Math.min(n,i+9);j++){q+=brut[j];w++}const f=doux(0,8,Math.min(i,n-i));p.y=mix(brut[i],q/w,f)});P.forEach(p=>PTS.push(p));return{a,b,P,L:s,lim:l,lieu:k}});
for(const k in LIEU){const l=LIEU[k];l.y=naturel(l.p[0],l.p[1])}
const plat=(l,x,z)=>l.y+l.t*((x-l.p[0])*l.u[0]+(z-l.p[1])*l.u[1]);
/* ---------- Sol ---------- */
const DEMI=520,PAS=5,NG=DEMI*2/PAS+1,SOL=new Float32Array(NG*NG),DR=new Float32Array(NG*NG);
{const C=24,H=new Map();for(const p of PTS){const k=Math.floor(p.x/C)+','+Math.floor(p.z/C);(H.get(k)||H.set(k,[]).get(k)).push(p)}
for(let j=0;j<NG;j++)for(let i=0;i<NG;i++){const x=i*PAS-DEMI,z=j*PAS-DEMI;let h=naturel(x,z),w=0,q=0,dm=99;const a=Math.floor(x/C),b=Math.floor(z/C);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(const p of H.get((a+u)+','+(b+v))||[]){const d=Math.hypot(p.x-x,p.z-z);if(d<24){const k=1/(d*d+2)**2;w+=k;q+=k*p.y;if(d<dm)dm=d}}
  if(w)h=mix(q/w,h,doux(9,24,dm));for(const k in LIEU){const l=LIEU[k],d=Math.hypot(x-l.p[0],z-l.p[1]);if(d<l.r+22){h=mix(plat(l,x,z),h,doux(l.r-2,l.r+22,d));dm=Math.min(dm,Math.max(0,d-l.r+4))}}SOL[j*NG+i]=h;DR[j*NG+i]=dm}}
function sol(x,z){const a=lim((x+DEMI)/PAS,0,NG-1.001),b=lim((z+DEMI)/PAS,0,NG-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*NG+i,h0=SOL[k],h1=SOL[k+1],h2=SOL[k+NG],h3=SOL[k+NG+1];return u+v<1?h0+(h1-h0)*u+(h2-h0)*v:h3+(h2-h3)*(1-u)+(h1-h3)*(1-v)}
const pres=(x,z)=>DR[Math.round(lim((z+DEMI)/PAS,0,NG-1))*NG+Math.round(lim((x+DEMI)/PAS,0,NG-1))];
/* ---------- Petit atelier de géométrie : tout est fusionné par lots, une seule passe de dessin chacun ---------- */
class Lot{constructor(){this.p=[];this.n=[];this.c=[]}
  geo(g,col,m){g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);const c=new T3.Color(col),a=g.attributes.position.array,b=g.attributes.normal.array;for(let i=0;i<a.length;i++){this.p.push(a[i]);this.n.push(b[i])}for(let i=0;i<a.length/3;i++)this.c.push(c.r,c.g,c.b);return this}
  box(x,y,z,w,h,d,col,r=0){return this.geo(new T3.BoxGeometry(w,h,d),col,new T3.Matrix4().makeRotationY(r).setPosition(x,y+h/2,z))}
  cyl(x,y,z,r1,r2,h,col,n=12){return this.geo(new T3.CylinderGeometry(r2,r1,h,n),col,new T3.Matrix4().setPosition(x,y+h/2,z))}
  poutre(a,b,e,col){const A=new T3.Vector3(...a),B=new T3.Vector3(...b),d=B.clone().sub(A),l=d.length(),q=new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0,1,0),d.normalize());return this.geo(new T3.BoxGeometry(e,l,e),col,new T3.Matrix4().compose(A.add(B).multiplyScalar(.5),q,new T3.Vector3(1,1,1)))}
  tri(pts,col,m){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pts.flat(),3));g.computeVertexNormals();return this.geo(g,col,m)}
  fin(mat,ombre=1){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T3.Float32BufferAttribute(this.c,3));const o=new T3.Mesh(g,mat||MAT);o.castShadow=!!ombre;o.receiveShadow=true;return o}
  geom(){return this.fin().geometry}}
const MAT=new T3.MeshLambertMaterial({vertexColors:true}),MAT2=new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide});
const scene=new T3.Scene(),OBST=[],obst=(x,z,r)=>{const o={x,z,r};OBST.push(o);return o};
function mur(x0,z0,x1,z1,r){const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/r);for(let i=0;i<=n;i++)obst(mix(x0,x1,i/n),mix(z0,z1,i/n),r)}
function toit(L,x,y,z,w,d,h,r,col,m=new T3.Matrix4().makeRotationY(r).setPosition(x,y,z)){const a=w/2+.45,b=d/2+.45,P=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[-a,h,0],[a,h,0]],F=[[3,2,5],[3,5,4],[1,0,4],[1,4,5]];for(const f of F)L.tri(f.map(i=>P[i]),col,m);for(const f of [[0,3,4],[2,1,5]])L.tri(f.map(i=>P[i]),'#e6cfa2',m)}
const MURS=['#ecd3a4','#e2c08c','#f1e0bd','#e8c9a0','#dcb98a'],TOITS=['#b9623c','#c57048','#ad5835'],VOL=['#6f9aa6','#7d9471','#8a6f9c','#5e8296'];
function maison(L,x,z,r,w=11,d=8,h=5,g=1,col=1){const y=sol(x,z),s=Math.sin(r),c=Math.cos(r),k=Math.floor(hz(g)*99),P=(a,b)=>[x+a*c+b*s,z-a*s+b*c];L.box(x,y-3,z,w,h+3,d,MURS[k%5],r);toit(L,x,y+h,z,w,d,d*.24,r,TOITS[k%3]);const ch=P(w*.28,0);L.box(ch[0],y+h+.3,ch[1],.8,d*.24+.6,.8,'#d8b98c',r);
  for(const f of [1,-1]){for(let q=-1;q<2;q++)for(let e=0;e<(h>4.4?2:1);e++){const X=q*w*.3,Y=y+1+e*2.5;if(q===0&&e===0){const p=P(0,f*(d/2+.02));L.box(p[0],y,p[1],1.2,2.2,.12,'#6b4a2e',r);continue}const p=P(X,f*(d/2+.02));L.box(p[0],Y,p[1],1,1.3,.1,'#4c5c66',r);for(const o of [-.8,.8]){const t=P(X+o,f*(d/2+.05));L.box(t[0],Y,t[1],.5,1.3,.1,VOL[k%4],r)}}}
  if(col){const a=P(-w/2+d/2.4,0),b=P(w/2-d/2.4,0);mur(a[0],a[1],b[0],b[1],d/2)}}
/* ---------- Construction ---------- */
const FEUX=[],DOS=[],POSTES=[];let TX;
function monde(){
  /* sol */
  const pos=new Float32Array(NG*NG*3),cl=new Float32Array(NG*NG*3),ix=[];const c=new T3.Color(),c2=new T3.Color();
  for(let j=0;j<NG;j++)for(let i=0;i<NG;i++){const k=j*NG+i,x=i*PAS-DEMI,z=j*PAS-DEMI,d=DR[k];pos.set([x,SOL[k],z],k*3);const a=hz(Math.floor(x/70)*13+Math.floor(z/60)*7),b=hz(k);c.set(a<.3?'#8fae56':a<.55?'#a9b45c':a<.8?'#7d9f4c':'#c3b566').multiplyScalar(.9+.16*b);if(naturel(x,z)-SOL[k]<3&&naturel(x,z)>20)c.lerp(c2.set('#7c8f58'),.6);
    if(d<8)c.lerp(c2.set('#b9b089'),.6);for(const n in LIEU){const l=LIEU[n],e=Math.hypot(x-l.p[0],z-l.p[1]);if(e<l.r+3)c.set(n==='depot'?'#c2bcae':n==='carriere'?'#d3b58a':'#c0a47c').multiplyScalar(.94+.1*b)}
    if(Math.hypot(x+478,(z+122)*.7)<62&&Math.hypot(x+412,z+104)>LIEU.carriere.r)c.set('#d9c29a').multiplyScalar(.86+.22*b);cl.set([c.r,c.g,c.b],k*3);if(i<NG-1&&j<NG-1)ix.push(k,k+NG,k+1,k+1,k+NG,k+NG+1)}
  /* le sol est découpé en dalles pour ne dessiner que ce qui est visible */
  const base=new T3.BufferGeometry();base.setAttribute('position',new T3.BufferAttribute(pos,3));base.setIndex(ix);base.computeVertexNormals();const nor=base.attributes.normal.array,Q=8,NQ=(NG-1)/Q,mS=new T3.MeshLambertMaterial({vertexColors:true});
  for(let a=0;a<Q;a++)for(let b=0;b<Q;b++){const p=[],n=[],q=[],t=[];for(let j=0;j<=NQ;j++)for(let i=0;i<=NQ;i++){const k=((b*NQ+j)*NG+a*NQ+i)*3;p.push(pos[k],pos[k+1],pos[k+2]);n.push(nor[k],nor[k+1],nor[k+2]);q.push(cl[k],cl[k+1],cl[k+2]);if(i<NQ&&j<NQ){const o=j*(NQ+1)+i;t.push(o,o+NQ+1,o+1,o+1,o+NQ+1,o+NQ+2)}}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(n,3));g.setAttribute('color',new T3.Float32BufferAttribute(q,3));g.setIndex(t);const m=new T3.Mesh(g,mS);m.receiveShadow=true;scene.add(m)}
  /* routes */
  const cv=document.createElement('canvas');cv.width=128;cv.height=256;const x=cv.getContext('2d');x.fillStyle='#5f6463';x.fillRect(0,0,128,256);for(let i=0;i<900;i++){x.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.08)';x.fillRect(hz(i)*128,hz(i+.5)*256,2,3)}x.fillStyle='#eef0ea';x.fillRect(7,0,3,256);x.fillRect(118,0,3,256);x.fillRect(62,20,4,110);TX=new T3.CanvasTexture(cv);TX.wrapT=T3.RepeatWrapping;TX.colorSpace=T3.SRGBColorSpace;TX.anisotropy=8;
  const LR=5,mR=new T3.MeshLambertMaterial({map:TX,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),mU=new T3.MeshLambertMaterial({color:'#646968',polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const rp=[],ru=[],ri=[];for(const r of RT){const o=rp.length/3;r.P.forEach((p,i)=>{const a=r.P[Math.max(0,i-1)],b=r.P[Math.min(r.P.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z);p.dx=(b.x-a.x)/l;p.dz=(b.z-a.z)/l;for(let q=0;q<5;q++){const w=(q/4-.5)*2*LR,X=p.x-p.dz*w,Z=p.z+p.dx*w;rp.push(X,sol(X,Z)+.07,Z);ru.push(q/4,p.s/12);if(i&&q<4){const k=o+i*5+q;ri.push(k-5,k-4,k,k,k-4,k+1)}}})}
  {const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(rp,3));g.setAttribute('uv',new T3.Float32BufferAttribute(ru,2));g.setIndex(ri);g.computeVertexNormals();if(g.attributes.normal.array[1]<0){ri.reverse();g.setIndex(ri);g.computeVertexNormals()}const m=new T3.Mesh(g,mR);m.receiveShadow=true;scene.add(m)}
  {const p=[],t=[];for(let n=0;n<11;n++){const o=p.length/3;p.push(N[n][0],sol(...N[n])+.09,N[n][1]);for(let q=0;q<20;q++)for(const r of [5,9.5]){const a=q/20*6.2832,X=N[n][0]+Math.cos(a)*r,Z=N[n][1]+Math.sin(a)*r;p.push(X,sol(X,Z)+.09,Z)}for(let q=0;q<20;q++){const a=o+1+q*2,b=o+1+(q+1)%20*2;t.push(o,b,a,a,b,b+1,a,b+1,a+1)}}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setIndex(t);g.computeVertexNormals();const m=new T3.Mesh(g,mU);m.receiveShadow=true;scene.add(m)}
  /* ciel, Ventoux et collines du fond */
  {const g=new T3.SphereGeometry(2600,24,12),a=g.attributes.position,q=[];for(let i=0;i<a.count;i++){const t=doux(-.02,.55,a.getY(i)/2600);c.set('#f3ead2').lerp(c2.set('#4e9fdb'),t);q.push(c.r,c.g,c.b)}g.setAttribute('color',new T3.Float32BufferAttribute(q,3));const m=new T3.Mesh(g,new T3.MeshBasicMaterial({vertexColors:true,side:T3.BackSide,fog:false,toneMapped:false}));m.name='ciel';scene.add(m)}
  const massif=(cx,cz,L,P,H,f,bas,haut,neige)=>{const g=new T3.PlaneGeometry(L,P,48,14);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i)/L*2,Z=a.getZ(i)/P*2;a.setY(i,H*f(X)*Math.max(0,1-Z*Z)**.8*(.93+.12*hz(i)*(1-Math.abs(Z)))-30)}const G=g.toNonIndexed(),b=G.attributes.position,q=[];G.computeVertexNormals();const n=G.attributes.normal;for(let i=0;i<b.count;i+=3){const y=(b.getY(i)+b.getY(i+1)+b.getY(i+2))/3/H;c.set(bas).lerp(c2.set(haut),doux(0,.8,y));if(neige&&y>.68+.1*hz(i))c.set('#f3f0e8');c.multiplyScalar(.82+.3*Math.max(0,n.getX(i)*.6+n.getY(i)*.4+n.getZ(i)*.5));for(let k=0;k<3;k++)q.push(c.r,c.g,c.b)}G.setAttribute('color',new T3.Float32BufferAttribute(q,3));const m=new T3.Mesh(G,new T3.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false}));m.position.set(cx,0,cz);m.rotation.y=Math.atan2(cx,cz);scene.add(m)};
  massif(900,-1500,2700,900,470,X=>Math.max(0,1-Math.abs(X-.05)**1.25)*(X<0?1:.96)*.72+.28*Math.exp(-(((X-.02)/.16)**2)),'#8ba0ad','#93a3c0',1);
  for(let i=0;i<9;i++){const a=i*.7+.3;massif(Math.cos(a)*1250,Math.sin(a)*1250,1150,420,120+70*hz(i),X=>Math.max(0,1-X*X)*(.75+.25*Math.sin(X*7+i)),'#8fa889','#7f9c8c')}
  {const g=new T3.CircleGeometry(1500,40);g.rotateX(-Math.PI/2);const m=new T3.Mesh(g,new T3.MeshLambertMaterial({color:'#93a96a'}));m.position.y=-14;scene.add(m)}
  const L=new Lot();
  /* village haut perché */
  const V=[402,-322];for(let i=0;i<34;i++){const a=i*2.399,r=12+i*1.25,X=V[0]+Math.cos(a)*r,Z=V[1]+Math.sin(a)*r;if(pres(X,Z)>16)maison(L,X,Z,-a+Math.PI/2,8+3*hz(i),6.500,4.5+2.4*hz(i+3),i+5,0)}
  {const y=sol(...V);L.box(V[0],y-2,V[1],9,20,9,'#d2bd95',.4);for(let i=0;i<4;i++)for(let k=0;k<3;k++){const a=.4+i*Math.PI/2,o=(k-1)*3.4;L.box(V[0]+Math.cos(a)*4+Math.sin(a)*o,y+18,V[1]-Math.sin(a)*4+Math.cos(a)*o,1.6,1.3,1.6,'#d2bd95',.4)}L.box(V[0]+8,y-2,V[1]+6,14,9,8,'#c9b48c',.4)}
  /* maisons le long de la rue du village et fermes isolées */
  const lib=(X,Z,m)=>pres(X,Z)>m;let g=60;for(const [e,p0,esp,dist] of [[2,16,21,15],[1,60,44,20],[0,46,62,22],[12,36,52,21],[9,60,66,23],[3,50,70,22],[5,60,74,24]]){const r=RT[e];for(let s=p0;s<r.L-24;s+=esp)for(const f of [1,-1]){const p=r.P[Math.round(s/3)];if(!p)continue;g++;if(hz(g)<.18)continue;const X=p.x-p.dz*f*(dist+3*hz(g)),Z=p.z+p.dx*f*(dist+3*hz(g));if(!lib(X,Z,10.5)||OBST.some(o=>Math.hypot(o.x-X,o.z-Z)<o.r+9))continue;maison(L,X,Z,-Math.atan2(p.dz,p.dx),9+4*hz(g+1),7.5,3+2.6*Math.round(hz(g+2)),g)}}
  depot(L);carriere(L);
  /* panneaux de limitation, feux, dos-d'âne, postes de contrôle */
  const pan=(t,w=.9,h=.9,f)=>{const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);const x=c.getContext('2d');f(x,c.width,c.height,t);const T=new T3.CanvasTexture(c);T.colorSpace=T3.SRGBColorSpace;return new T3.MeshLambertMaterial({map:T,transparent:true,alphaTest:.3})};
  const rondp=(x,w,h,t)=>{x.fillStyle='#d3252b';x.beginPath();x.arc(w/2,h/2,w/2-2,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(w/2,h/2,w/2-34,0,7);x.fill();x.fillStyle='#111';x.font='800 118px Archivo,Arial,sans-serif';x.textAlign='center';x.fillText(t,w/2,h/2+42)};const ml={30:pan('30',1,1,rondp),50:pan('50',1,1,rondp),70:pan('70',1,1,rondp)};
  const pose=(m,X,Z,h,r,w,H)=>{const y=sol(X,Z);L.cyl(X,y,Z,.05,.05,h,'#9aa19e',6);const o=new T3.Mesh(new T3.PlaneGeometry(w,H),m);o.position.set(X+Math.cos(r)*.07,y+h,Z+Math.sin(r)*.07);o.rotation.y=Math.PI/2-r;scene.add(o)};
  for(const r of RT)for(const s of [1,-1]){const n=r.P.length-1,p=r.P[s>0?Math.min(7,n):Math.max(0,n-7)],a=Math.atan2(p.dz*s,p.dx*s);if(r.lieu&&s<0)continue;pose(ml[r.lim],p.x-p.dz*s*6.500,p.z+p.dx*s*6.500,2.6,a+Math.PI,1.15,1.15)}
  const mots=(x,w,h,t)=>{x.fillStyle='#0f652d';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#fff';x.textAlign='center';x.font='800 40px Archivo,Arial,sans-serif';x.fillText(t,w/2,h/2+14,w-30)};
  for(const [k,t] of [['depot','Béton Vaison'],['carriere','Carrière']]){const l=LIEU[k],r=RT.find(r=>r.lieu===k),p=r.P[Math.min(5,r.P.length-1)];pose(pan(t,3.2,1,mots),p.x-p.dz*8.5,p.z+p.dx*8.5,3,Math.atan2(p.dz,p.dx)+Math.PI,3.2,1)}
  const mf=(c)=>new T3.MeshBasicMaterial({color:c});for(const n of [0,2])RT.forEach((r,e)=>{if(r.lieu||(r.a!==n&&r.b!==n))return;const s=r.a===n?-1:1,P=r.P,p=s<0?P[4]:P[P.length-5],dx=p.dx*s,dz=p.dz*s,X=p.x-dz*6.300,Z=p.z+dx*6.300,y=sol(X,Z);L.cyl(X,y,Z,.08,.07,3.2,'#5d6664',8);L.box(X,y+3.1,Z,.5,1.5,.5,'#1b211e',-Math.atan2(dz,dx));const o=[0,1,2].map(i=>{const m=new T3.Mesh(new T3.SphereGeometry(.17,10,8),mf('#222'));m.position.set(X-dx*.24,y+4.32-i*.45,Z-dz*.24);scene.add(m);return m.material});FEUX.push({x:p.x,z:p.z,dx,dz,e,s,n,ph:FEUX.filter(f=>f.n===n).length%2,o,v:0})
    const q=[];for(const w of [.4,4.6])q.push([p.x-dz*w,p.z+dx*w],[p.x-dz*w-dx*.5,p.z+dx*w-dz*.5]);const Q=q.map(([a,b])=>[a,sol(a,b)+.12,b]);L.tri([Q[0],Q[1],Q[2],Q[2],Q[1],Q[3]],'#f4f5f0');L.tri([Q[0],Q[2],Q[1],Q[2],Q[3],Q[1]],'#f4f5f0')});
  for(const f of [.3,.68]){const r=RT[2],p=r.P[Math.round(f*(r.P.length-1))];DOS.push(p);for(let i=-5;i<5;i++){const w=i+.5,X=p.x-p.dz*w,Z=p.z+p.dx*w;L.box(X,sol(X,Z)-.1,Z,2.2,.27,1,i&1?'#f3f4ef':'#c8372f',-Math.atan2(p.dz,p.dx))}}
  for(const [e,f,s] of [[0,.55,1],[4,.5,-1],[8,.45,1],[10,.5,1],[7,.55,-1],[3,.5,1]]){const r=RT[e],p=r.P[Math.round(f*(r.P.length-1))];POSTES.push({x:p.x-p.dz*s*8.200,z:p.z+p.dx*s*8.200,cap:Math.atan2(p.dz,p.dx),rx:p.x,rz:p.z})}
  scene.add(L.fin());vegetation(lib)}
/* Le dépôt, d'après la vue aérienne : centrale à gauche, bureau au milieu, cases à sable et gravier, stock de blocs à droite.
   Repère : a = vers le fond depuis l'entrée, b = vers la droite. */
const CASES={sable:[-24.6,-36.7],gravier:[-36.200,-26.400]};/* centre des deux cases où l'on dépose son stock */
const TEINTES=['#d8ad6e','#b0ac9d','#c9b48c','#8d8a80','#dcc79a','#a9764f','#9b9a94','#cbbd9d'];
function depot(L){const l=LIEU.depot,P=l.loc,r=-l.cap,y=l.y,B=(a,b,h0,w,h,d,c,q=0)=>{const [x,z]=P(a,b);L.box(x,y+h0,z,w,h,d,c,r-q)};
  /* silos blancs à bandes vertes */
  for(const a of [-1,5.200]){const [x,z]=P(a,-41);for(const [i,j] of [[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]])L.cyl(x+i,y,z+j,.14,.14,4.6,'#7f8785',6);L.cyl(x,y+3,z,.35,1.9,2.2,'#d0cab6',20);L.cyl(x,y+5.2,z,1.95,1.95,8.6,'#f4f3ea',24);for(const h of [11,12.2])L.cyl(x,y+h,z,1.98,1.98,.6,'#17733f',24);L.cyl(x,y+13.8,z,1.95,.7,.8,'#d8d1bb',20);L.cyl(x,y+14.6,z,.4,.4,.7,'#a7aca9',10);for(let q=0;q<10;q++){const t=q*.6283;L.cyl(x+1.9*Math.cos(t),y+13.8,z+1.9*Math.sin(t),.03,.03,1.1,'#6b7472',4)}const g=new T3.TorusGeometry(1.9,.045,5,24);g.rotateX(Math.PI/2);L.geo(g,'#6b7472',new T3.Matrix4().setPosition(x,y+14.9,z));obst(x,z,2.3)}
  /* trémie au-dessus de la voie de chargement (a = 4, b = -30) */
  for(const a of [1.200,6.800])for(const b of [-33.4,-26.600]){B(a,b,0,.35,6.6,.35,'#17733f');obst(...P(a,b),.35)}
  B(4,-30,6.3,6.4,.35,7.4,'#17733f');B(4,-30,6.6,6,3.6,7,'#e7e1cc');B(4,-30,10.2,6.4,.3,7.4,'#6d7673');{const [x,z]=P(4,-30);L.cyl(x,y+4.7,z,.35,1.1,1.700,'#5e6765',16);L.cyl(x,y+4.2,z,.33,.33,.6,'#2d3331',12)}
  const mL=new T3.MeshLambertMaterial({map:tex('logo'),transparent:true});for(const [a,b,q] of [[.98,-30,Math.PI],[7.02,-30,0],[4,-26.480,-Math.PI/2]]){const m=new T3.Mesh(new T3.PlaneGeometry(4,4*.741),mL);const [x,z]=P(a,b);m.position.set(x,y+8.4,z);m.rotation.y=Math.PI/2-l.cap+q;scene.add(m)}
  {const h=P(21,-37),k=P(6.500,-32);L.poutre([h[0],y+1,h[1]],[k[0],y+9,k[1]],.9,'#8d9592');L.poutre([h[0],y+1.55,h[1]],[k[0],y+9.55,k[1]],.55,'#2d3331');obst(...h,1.2)}
  /* grande charpente métallique derrière la centrale */
  for(let i=0;i<4;i++){const a=13+i*5;for(const b of [-45,-38.500])B(a,b,0,.28,6,.28,'#8d9592');const u=P(a,-45),v=P(a,-38.500),m=P(a,-41.7);L.poutre([u[0],y+6,u[1]],[m[0],y+7.4,m[1]],.2,'#8d9592');L.poutre([v[0],y+6,v[1]],[m[0],y+7.4,m[1]],.2,'#8d9592');if(i)for(const b of [-45,-41.7,-38.500]){const h=b===-41.7?7.4:6,p=P(a-5,b),q=P(a,b);L.poutre([p[0],y+h,p[1]],[q[0],y+h,q[1]],.16,'#8d9592')}}mur(...P(13,-41.7),...P(28,-41.7),3.3);
  /* bureau et atelier au milieu, murs clairs, toits de tôle */
  B(14,-14.5,-1,17,5,8.500,'#d9cba8');B(14,-14.5,4,17.6,.25,9.2,'#9fb0ac');B(22,-14.8,-1,6,4.4,8.8,'#e4d8ba');B(22,-14.8,3.4,6.6,.25,9.4,'#8fa39e');mur(...P(8,-14.5),...P(22,-14.5),4.3);
  for(const a of [8,12,16])B(a,-10.2,1.2,1.4,1.3,.1,'#4c5c66');B(19,-10.2,0,1.3,2.3,.1,'#17733f');
  B(-14,6,-1,10,4.2,5,'#ece0c2',.6);B(-14,6,3.2,10.6,.25,5.6,'#b9623c',.6);mur(...P(-16.500,4.2),...P(-11.5,7.8),2.6);
  /* cases à sable et gravier en blocs béton : une rangée double au milieu, une rangée simple à gauche */
  const cl=(a,b)=>{const [x,z]=P(a,b);return[x,z]};
  const rang=(a0,b0,da,db,n,lg,pf,sg,co)=>{const na=-db*sg,nb=da*sg,an=Math.atan2(db,da);for(let i=0;i<=n;i++){const a=a0+da*lg*i,b=b0+db*lg*i;for(let h=0;h<3;h++)for(let k=0;k<Math.floor(pf/1.6);k++)blocL(L,l,a+na*(k*1.6+.8+(h%2)*.4),b+nb*(k*1.6+.8+(h%2)*.4),h,an+Math.PI/2,y);mur(...cl(a+na,b+nb),...cl(a+na*pf*.93,b+nb*pf*.93),.6);
     if(i<n){for(let h=0;h<3;h++)for(let k=0;k<Math.ceil(lg/1.6);k++)blocL(L,l,a+da*(k*1.6+.8),b+db*(k*1.6+.8),h,an,y);mur(...cl(a,b),...cl(a+da*lg,b+db*lg),.7);const c=co[i];if(c){const s=lg*.42,m=tas(c,s,s*.52,i+sg),[x,z]=P(a+da*lg/2+na*pf*.45,b+db*lg/2+nb*pf*.45);m.position.set(x,y,z);scene.add(m)}}}};
  const T=TEINTES;rang(23,7,-.834,.552,5,8,9.6,1,[T[1],T[2],T[3],T[6],T[7]]);rang(23,7,-.834,.552,5,8,9.6,-1,[T[4],T[5],T[0],T[1],T[2]]);
  {const u=[-20,-43.5],v=[-43.2,-22.9],d=Math.hypot(v[0]-u[0],v[1]-u[1]);rang(u[0],u[1],(v[0]-u[0])/d,(v[1]-u[1])/d,5,d/5,8,-1,[T[6],0,T[7],0,T[4]])}
  rang(-34,28,.2,.98,2,7,7,1,[T[3],T[0]]);
  /* stock de blocs béton à droite, avec le BV sur quelques-uns */
  for(const [a,b,na,nb] of [[30,33,3,3],[21,40,3,3],[10,44,3,2]]){for(let i=0;i<na;i++)for(let j=0;j<nb;j++)for(let h=0;h<2+((i+j)%2);h++)blocL(L,l,a+i*1.75,b+j*1.1,h,.0,y);obst(...P(a+1.75,b+1.2),2.7)}
  const mb=new T3.MeshLambertMaterial({map:tex('logo'),transparent:true,polygonOffset:true,polygonOffsetFactor:-2});for(const [a,b] of [[30,33],[33.5,33],[21,40],[22.750,40],[10,44]]){const m=new T3.Mesh(new T3.PlaneGeometry(.95,.7),mb),[x,z]=P(a,b-.415);m.position.set(x,y+.4+(a%2?.8:0),z);m.rotation.y=Math.PI-l.cap;scene.add(m)}
  /* butte de gravats au fond */
  for(let i=0;i<14;i++){const [x,z]=P(43+6*hz(i),-14+i*2.1);L.geo(new T3.IcosahedronGeometry(.8+1.3*hz(i+4),0),i%3?'#c7bda6':'#a9a090',new T3.Matrix4().makeRotationY(i).setPosition(x,sol(x,z)+.2,z));obst(x,z,1.5)}}
function blocL(L,l,a,b,h,q,y){const [x,z]=l.loc(a,b),r=-l.cap-q;L.box(x,y+h*.8,z,1.58,.79,.8,hz(a*7+b*3+h)>.5?'#b9bab5':'#adaea8',r);if(h===2)for(const i of [-.5,.5])for(const j of [-.2,.2])L.box(x+Math.cos(r)*i+Math.sin(r)*j,y+2.38,z-Math.sin(r)*i+Math.cos(r)*j,.2,.07,.17,'#a4a59f',r)}
function carriere(L){const l=LIEU.carriere,P=l.loc,y=l.y;for(let i=0;i<9;i++){const [x,z]=P(24+6*hz(i),-34+i*8.500);const g=new T3.IcosahedronGeometry(1.4+1.6*hz(i+4),0);L.geo(g,'#cdb48a',new T3.Matrix4().makeRotationY(i).setPosition(x,sol(x,z)+.4,z));obst(x,z,2)}
  const [x,z]=P(-6,30);L.box(x,y,z,6,2.7,2.6,'#e9ece9',-l.cap);L.box(x,y+2.7,z,6.300,.15,2.9,'#17733f',-l.cap);mur(...P(-9,30),...P(-3,30),1.6);
  /* concasseur */
  const c=P(6,-32);L.box(c[0],y,c[1],5,3,3,'#7d8683',-l.cap);L.cyl(c[0],y+3,c[1],1.2,2.4,2,'#d9a43a',4);const a=P(9,-31),b=P(19,-24);L.poutre([a[0],y+1.4,a[1]],[b[0],y+5.6,b[1]],.8,'#d9a43a');obst(...c,3.4)}
/* tas (sable ou gravier) : cône irrégulier que l'on met à l'échelle selon le stock */
function tas(col,R,H,g){const G=new T3.ConeGeometry(R,H,26,7,true),a=G.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),d=Math.hypot(x,z)/R,k=1+.13*Math.sin(Math.atan2(z,x)*3+g)+.05*(hz(Math.round(x*9)+Math.round(z*9)*31+g)-.5);a.setXYZ(i,x*k,H*.98*(1-d)**1.0-H*.06*Math.exp(-d*9)+.12*hz(Math.round(x*7)+Math.round(z*7)*17),z*k)}G.computeVertexNormals();const m=new T3.Mesh(G,new T3.MeshLambertMaterial({color:col,map:grain()}));m.castShadow=m.receiveShadow=true;return m}
let _gr;function grain(){if(_gr)return _gr;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#e8e8e8';x.fillRect(0,0,128,128);for(let i=0;i<2600;i++){const v=150+105*hz(i+.2)|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(hz(i)*128,hz(i+.7)*128,2.4,2.4)}_gr=new T3.CanvasTexture(c);_gr.wrapS=_gr.wrapT=T3.RepeatWrapping;_gr.repeat.set(8,4);_gr.colorSpace=T3.SRGBColorSpace;return _gr}
const _tx={};function tex(n){if(!_tx[n]){_tx[n]=new T3.TextureLoader().load('img/'+n+'.png');_tx[n].colorSpace=T3.SRGBColorSpace;_tx[n].anisotropy=4}return _tx[n]}
function vegetation(lib){const M=new T3.Matrix4(),q=new T3.Quaternion(),e=new T3.Euler(),c=new T3.Color();
  /* végétation par carreaux de 130 m : seuls ceux qu'on voit sont dessinés */
  const plante=(g,l,om,f)=>{const C=new Map();l.forEach((v,i)=>{const k=Math.floor(v[0]/130)+','+Math.floor(v[1]/130);(C.get(k)||C.set(k,[]).get(k)).push([v,i])});for(const L of C.values()){const m=new T3.InstancedMesh(g,MAT,L.length);L.forEach(([v,i],n)=>{f(v,i);m.setMatrixAt(n,M);m.setColorAt(n,c)});m.castShadow=!!om;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m)}};
  const seme=(g,l,om)=>plante(g,l,om,([x,z,s,k,h=0])=>{q.setFromEuler(e.set(0,k*6.28,0));M.compose(new T3.Vector3(x,sol(x,z)+h,z),q,new T3.Vector3(s,s*(.88+.25*k),s));c.setScalar(.82+.3*k)});
  const cy=new Lot().cyl(0,0,0,.18,.15,1.2,'#6b4e36',5).geo(new T3.SphereGeometry(1,8,7),'#2f6238',new T3.Matrix4().makeScale(1.05,4,1.05).setPosition(0,4.6,0)).geom();
  const pi=new Lot().cyl(0,0,0,.3,.2,4.6,'#7a5a40',6);for(const [x,y,z,s] of [[0,5.8,0,2.6],[1.5,5.2,.6,1.8],[-1.4,5.3,-.7,1.9],[.2,5.2,-1.5,1.6]])pi.geo(new T3.IcosahedronGeometry(1,1),y>5.5?'#4f8a48':'#437a42',new T3.Matrix4().makeScale(s,s*.55,s).setPosition(x,y,z));
  const ol=new Lot().cyl(0,0,0,.22,.16,1.5,'#6f5b45',5);for(const [x,y,z,s] of [[0,2.4,0,1.5],[.8,2,.4,1],[-.8,2.1,-.3,1.1]])ol.geo(new T3.IcosahedronGeometry(1,1),'#8a9c6c',new T3.Matrix4().makeScale(s,s*.75,s).setPosition(x,y,z));
  const vi=new Lot().cyl(0,0,0,.07,.05,.7,'#5f4631',4).geo(new T3.IcosahedronGeometry(1,0),'#5c8c3a',new T3.Matrix4().makeScale(.62,.42,.95).setPosition(0,.95,0)).geom(),la=new Lot().geo(new T3.IcosahedronGeometry(1,0),'#8570c4',new T3.Matrix4().makeScale(.62,.5,.95).setPosition(0,.3,0)).geom();
  const A=[[],[],[]];for(let i=0;i<1500;i++){const x=(hz(i)-.5)*1000,z=(hz(i+.37)-.5)*1000,d=pres(x,z);if(d<11||Math.hypot(x-402,z+322)<62||Math.hypot(x+478,z+122)<70||OBST.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+4))continue;const k=hz(i+9),t=hz(Math.floor(x/90)*5+Math.floor(z/90)*11);if(t<.3&&k<.72)continue;A[t<.55?1:t<.8?0:2].push([x,z,.8+.45*k,hz(i+2)]);if(d<40)obst(x,z,.55)}
  for(const [e,f] of [[4,1],[10,-1],[0,1],[13,1]]){const r=RT[e];for(let i=8;i<r.P.length-8;i+=4){const p=r.P[i],x=p.x-p.dz*f*11,z=p.z+p.dx*f*11;if(pres(x,z)>8&&!OBST.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+3)){A[0].push([x,z,.95+.2*hz(i),hz(i+1)]);obst(x,z,.7)}}}
  seme(cy,A[0],1);seme(pi.geom(),A[1],1);seme(ol.geom(),A[2],1);
  /* vignes et lavandes en rangs */
  const V=[],W=[];for(const [cx,cz,a,t] of [[85,-120,.4,0],[-90,-90,1.1,1],[60,95,.2,0],[-250,-60,.7,0],[-60,190,.1,1],[200,170,.9,0],[60,-230,.3,1],[230,-250,1.3,0],[-130,-230,.5,0],[-240,130,.2,1],[90,-360,.2,0]])for(let i=-9;i<10;i++)for(let j=-17;j<18;j++){const u=i*2.9,v=j*1.9,x=cx+u*Math.cos(a)-v*Math.sin(a),z=cz+u*Math.sin(a)+v*Math.cos(a);if(pres(x,z)>10&&!OBST.some(o=>Math.abs(o.x-x)<o.r+2&&Math.abs(o.z-z)<o.r+2))(t?W:V).push([x,z,1.05,-a/6.28+.0001*i])}
  const ran=(g,l)=>plante(g,l,0,([x,z,s,k],i)=>{q.setFromEuler(e.set(0,k*6.28,0));M.compose(new T3.Vector3(x,sol(x,z),z),q,new T3.Vector3(s,s,s*1.05));c.setScalar(.85+.3*hz(i))});ran(vi,V);ran(la,W)}
/* ---------- Engins ---------- */
function decode(b,T){const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new T(a.buffer)}
const _mt={};function matiere(m){const k=String(m);if(_mt[k])return _mt[k];return _mt[k]=typeof m==='string'?new T3.MeshStandardMaterial({map:tex(m),transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-1}):new T3.MeshStandardMaterial({color:m[0],roughness:m[1],metalness:m[2]})}
const _pc={};function piece(n){if(!_pc[n])_pc[n]=MODELES[n].map(d=>{const g=new T3.BufferGeometry(),p=decode(d.p,Int16Array),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/1000;g.setAttribute('position',new T3.BufferAttribute(f,3));g.setAttribute('normal',new T3.BufferAttribute(decode(d.n,Int8Array),4,true));if(d.u)g.setAttribute('uv',new T3.BufferAttribute(decode(d.u,Uint16Array),2,true));g.setIndex(new T3.BufferAttribute(decode(d.i,d.l?Uint32Array:Uint16Array),1));return[g,matiere(d.m)]});
  const G=new T3.Group();for(const [g,m] of _pc[n]){const o=new T3.Mesh(g,m);o.castShadow=!m.map;o.receiveShadow=true;G.add(o)}return G}
/* repère des engins : avant = +x, haut = +y, droite = +z ; origine au sol, entre les essieux arrière */
function engin(t){const g=new T3.Group(),c=new T3.Group();g.add(c);const E={t,g,c,roues:[],av:[],x:0,z:0,cap:0,v:0,br:0,tg:0,rl:0,bo:0,vb:0};
  if(t==='chargeuse'){c.add(piece('charg'));for(const x of [-1.5,1.5])for(const s of [1,-1]){const p=new T3.Group(),r=piece('croue');if(s<0)r.rotation.y=Math.PI;p.position.set(x,.73,1.22*s);p.add(r);g.add(p);E.roues.push([r,s,.73]);if(x>0)E.av.push(p)}
    E.bras=piece('bras');E.bras.position.set(.6,1.88,0);c.add(E.bras);E.godet=piece('godet');E.godet.position.set(1.97,-1.28,0);E.bras.add(E.godet);E.charge=piece('charge');E.godet.add(E.charge);E.charge.visible=false;Object.assign(E,{emp:3,avx:1.5,arx:-1.5,cer:[[-1,1.35],[1.1,1.35]],nez:4,max:7,mot:3.2})}
  else{c.add(piece(t==='toupie'?'toupie':'porteur'));const pumi=t==='pumi';for(const [x,n] of [[-.69,'roue'],[.69,'roue'],[3.21,'roueav'],[5.21,'roueav']])for(const s of [1,-1]){const p=new T3.Group(),r=piece(n);if(s<0)r.rotation.y=Math.PI;p.position.set(x,.52,1.25*s);p.add(r);g.add(p);E.roues.push([r,s,.52]);if(n==='roueav')E.av.push(p)}
    if(pumi)c.add(piece('tremie'),piece('pumic'));if(t==='pompe')c.add(piece('pompec'));if(pumi||t==='pompe'){E.pieds=piece('pieds');E.pieds.visible=t==='pompe';c.add(E.pieds)}
    if(pumi){const a=new T3.Group();a.position.set(3.0,1.93,0);a.rotation.z=-.2129;a.scale.set(.82,.95,.95);E.cuve=piece('cuvep');a.add(E.cuve);c.add(a);E.fl=0;E.bras=new Bras(c);E.bras.repli()}
    if(t==='toupie'){const a=new T3.Group();a.position.set(3.86,1.93,0);a.rotation.z=-.2129;E.cuve=piece('cuve');a.add(E.cuve);c.add(a)}
    if(t==='benne'){E.benne=piece('benne');E.benne.position.set(-1.39,1.2,0);c.add(E.benne);E.tasb=new T3.Group();for(const x of [1.75,3.85]){const m=tas('#d6ab6c',1,1,4+x);m.position.set(x-2.8,.4,0);m.scale.set(1.75,1,1.13);E.tasb.add(m)}{const m=new T3.Mesh(new T3.BoxGeometry(5.9,.8,2.3),new T3.MeshLambertMaterial());m.position.y=.4;E.tasb.add(m)}E.tasb.position.set(2.85,.16,0);E.tasb.visible=false;E.benne.add(E.tasb)}
    Object.assign(E,{emp:4.2,avx:4.2,arx:0,cer:[[-1.2,1.35],[1.6,1.35],[4.2,1.35],[5.8,1.3]],nez:6.7,max:22,mot:2.9})}
  scene.add(g);return E}
/* bras de pompage à quatre éléments, dessiné entre ses articulations */
class Bras{constructor(p){this.g=new T3.Group();p.add(this.g);this.s=[.38,.31,.26,.21].map((e,i)=>{const L=new Lot();L.box(0,-.5,0,e,1,e,'#eef0ee');L.box(e*.72,-.5,0,e*.42,1,e*.42,'#c9cecb');const m=L.fin();this.g.add(m);return m});this.a=[.34,.32,.28,.24,.2].map(r=>{const m=new Lot().geo(new T3.CylinderGeometry(r,r,.62,14).rotateX(Math.PI/2),'#8d9592').fin();this.g.add(m);return m});this.t=new Lot().cyl(0,-1,0,.11,.13,1,'#262b28',10).fin();this.g.add(this.t)}
  pose(P,tuyau){const u=new T3.Vector3(),A=new T3.Vector3(),B=new T3.Vector3(),Y=new T3.Vector3(0,1,0);this.s.forEach((m,i)=>{A.set(...P[i]);B.set(...P[i+1]);u.copy(B).sub(A);const l=u.length();m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(Y,u.normalize());m.scale.set(1,l+.2,1)});this.a.forEach((m,i)=>m.position.set(...P[i]));this.t.position.set(...P[4]);this.t.scale.y=Math.max(.01,tuyau)}
  repli(){this.pose(Bras.PLI,.6)}}
Bras.PLI=[[4,3.55,0],[-2.3,4.05,0],[3.3,4.5,0],[-1.7,4.9,0],[2.1,4.7,.1]];
/* articulations pour atteindre un point (repère de l'engin) en passant par-dessus une maison */
Bras.vers=(x,y,z)=>{const b=[4,3.55,0],m=(t,h)=>[mix(b[0],x,t),h,mix(b[2],z,t)];return[b,m(-.02,10.5),m(.42,13.5),m(.86,9.5),[x,y,z]]};
/* pose l'engin sur le relief */
const _a=new T3.Vector3(),_b=new T3.Vector3(),_c=new T3.Vector3(),_m=new T3.Matrix4();
function assise(E){const c=Math.cos(E.cap),s=Math.sin(E.cap),P=(a,b)=>sol(E.x+c*a-s*b,E.z+s*a+c*b),f=(P(E.avx,-1.1)+P(E.avx,1.1))/2,r=(P(E.arx,-1.1)+P(E.arx,1.1))/2,g=(P(E.avx,-1.1)+P(E.arx,-1.1))/2,d=(P(E.avx,1.1)+P(E.arx,1.1))/2,l=E.avx-E.arx;E.pente=(f-r)/l;
  _a.set(c,E.pente,s).normalize();_b.set(-s,(d-g)/2.2,c).normalize();_c.crossVectors(_b,_a).normalize();_b.crossVectors(_a,_c);_m.makeBasis(_a,_c,_b);E.g.quaternion.setFromRotationMatrix(_m);E.g.position.set(E.x,r-E.arx*E.pente+.08,E.z);
  E.c.rotation.set(lim(E.rl,-.09,.09),0,lim(E.tg,-.05,.05));E.c.position.y=lim(E.bo,-.12,.14);for(const p of E.av)p.rotation.y=-E.br}
/* petite voiture de circulation et voiture de gendarmerie */
function voiture(){const L=new Lot(),p=[[-2,.35],[-2.05,.85],[-1.5,1],[-1.05,1.45],[.35,1.45],[.95,.98],[1.95,.82],[2.05,.35]];const ex=(q,y,c)=>{for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];L.tri([[a[0],a[1],-y],[a[0],a[1],y],[b[0],b[1],y],[a[0],a[1],-y],[b[0],b[1],y],[b[0],b[1],-y]],c)}for(let i=1;i<q.length-1;i++){L.tri([[q[0][0],q[0][1],y],[q[i+1][0],q[i+1][1],y],[q[i][0],q[i][1],y]],c);L.tri([[q[0][0],q[0][1],-y],[q[i][0],q[i][1],-y],[q[i+1][0],q[i+1][1],-y]],c)}};ex(p,.85,'#ffffff');ex([[-1.38,1.0],[-1.0,1.38],[.3,1.38],[.82,1.0]],.865,'#1b2428');L.box(-1.32,1.03,0,.1,.32,1.4,'#1b2428');L.box(.68,1.03,0,.1,.32,1.4,'#1b2428');
  for(const x of [-1.25,1.25])for(const z of [-.78,.78]){const g=new T3.CylinderGeometry(.34,.34,.24,12);g.rotateX(Math.PI/2);L.geo(g,'#151817',new T3.Matrix4().setPosition(x,.34,z))}for(const z of [-.6,.6]){L.box(2.02,.6,z,.06,.16,.34,'#fffbe0');L.box(-2.06,.66,z,.06,.16,.3,'#c32a22')}return L}
