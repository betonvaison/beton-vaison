'use strict';
/* La gestuelle continue : aucun corps ne passe d'une pose à l'autre d'un coup.
   À chaque image, on compare la pose voulue à la pose affichée. Si la pose voulue saute (nouveau geste, départ, demi-tour), l'écart est
   gardé puis fondu comme un ressort bien amorti, en repartant de la vitesse qu'avait le membre. En marche normale il n'y a donc aucun retard. */
const PERS=[],_s1=new T3.Quaternion(),_s2=new T3.Quaternion(),_sv=new T3.Vector3(),_sw=new T3.Vector3();
const versVec=(q,v)=>{const s=q.w<0?-1:1,l=Math.hypot(q.x,q.y,q.z);if(l<1e-7)return v.set(0,0,0);const a=2*Math.atan2(l,q.w*s)*s/l;return v.set(q.x*a,q.y*a,q.z*a)},
 versQuat=(v,q)=>{const a=v.length();if(a<1e-7)return q.set(0,0,0,1);const s=Math.sin(a/2)/a;return q.set(v.x*s,v.y*s,v.z*s,Math.cos(a/2))};
/* ressort amorti : o l'écart, v sa vitesse, L la raideur */
const amorti=(o,v,L,d,k='x')=>{const e=Math.exp(-L*d),j=v[k]+L*o[k],x=(o[k]+j*d)*e;v[k]=(v[k]-L*j*d)*e;o[k]=x};
const RAIDE={mainD:11,mainG:11,avantD:9.5,avantG:9.5,brasD:8.5,brasG:8.5,tete:7,torse:7,dos:6.5,bassin:7.5,cuisseG:10,cuisseD:10,molletG:11,molletD:11,piedG:13,piedD:13};
function assoupli(E){if(!E.pz)return;E.pz=0;const d=temps-(E.st??-9);if(d===0){/* même instant : on remet l'écart sans avancer */if(E.sq)for(const b of E.sq)if(b.o.x||b.o.y||b.o.z)b.b.quaternion.premultiply(versQuat(b.o,_s1));return}E.st=temps;
  const g=E.g,P=E.sp||(E.sp={x:0,y:0,z:0,c:0,o:{x:0,y:0,z:0,c:0},v:{x:0,y:0,z:0,c:0},w:{x:0,y:0,z:0,c:0}}),px=g.position.x,py=g.position.y,pz=g.position.z,loin=Math.hypot(px-P.x,pz-P.z)>1.3+8*Math.max(0,d)||Math.abs(py-P.y)>1.6,neuf=!E.sq||d<0||d>.35||loin||!g.visible;
  if(!E.sq)E.sq=Object.keys(E.X).map(n=>({b:E.X[n],L:RAIDE[n]||8,t:new T3.Quaternion(),a:new T3.Quaternion(),o:new T3.Vector3(),v:new T3.Vector3(),w:null}));
  const ch=E.gq!==E.geste;E.gq=E.geste;
  for(const s of E.sq){const q=s.b.quaternion;if(neuf){s.t.copy(q);s.a.copy(q);s.o.set(0,0,0);s.v.set(0,0,0);s.w=null;continue}
    versVec(_s1.copy(s.t).invert().premultiply(q),_sv);const a=_sv.length();let saut=ch&&a>.03;if(s.w)saut=saut||_sw.copy(_sv).multiplyScalar(1/d).sub(s.w).length()>5;else if(a>14*d+.04)saut=true;
    if(saut){/* l'affichage continue d'où il est, avec son élan */versVec(_s2.copy(q).invert().premultiply(s.a),s.o);if(s.w)s.v.add(s.w);s.v.clampLength(0,7);s.w=null}else(s.w=s.w||new T3.Vector3()).copy(_sv).multiplyScalar(1/d);
    s.t.copy(q);for(const k of ['x','y','z'])amorti(s.o,s.v,s.L,d,k);if(s.o.lengthSq()>1e-8)q.premultiply(versQuat(s.o,_s1));else s.o.set(0,0,0);s.a.copy(q)}
  /* la place et l'orientation du corps suivent la même règle */
  const N={x:px,y:py,z:pz,c:E.cap},c=E.c;for(const k of ['x','y','z','c']){if(neuf){P.o[k]=P.v[k]=P.w[k]=0;P[k]=N[k];continue}let D=N[k]-P[k];if(k==='c')D=Math.atan2(Math.sin(D),Math.cos(D));const w=D/d;if(Math.abs(w-P.w[k])>(k==='c'?6:k==='y'?1.6:2.6)){P.o[k]-=D-P.w[k]*d;P.v[k]+=0;if(k==='c')P.o.c=Math.atan2(Math.sin(P.o.c),Math.cos(P.o.c))}else P.w[k]=w;P[k]=N[k];if(Math.abs(w)<.02)P.w[k]=0;amorti(P.o,P.v,k==='y'?14:9,d,k)}
  const C=Math.cos(E.cap),S_=Math.sin(E.cap),o=P.o;c.position.x=o.x*C+o.z*S_;c.position.z=-o.x*S_+o.z*C;c.position.y+=o.y;c.rotation.y=-o.c;
  /* les doigts se ferment et s'ouvrent peu à peu */
  const m=E.mm[0]&&E.mm[0].morphTargetInfluences;if(m&&m.length){E.md=neuf?(E.tn?1:0):mix(E.md||0,E.tn?1:0,1-Math.exp(-d*11));m[0]=E.md<.004?0:E.md}}
function souplesse(){for(const E of PERS)if(E.pz)assoupli(E)}

/* ---------- Personne ne reste planté comme un piquet : de petits gestes quand on attend ---------- */
/* la main gauche fait comme la droite, en miroir */
function versG(E,W,k,F,N,co){const X=E.X,M=q=>{q.x=-q.x;q.y=-q.y},T_=['bassin','dos','torse'],sv=['brasD','avantD','mainD'].map(n=>X[n].quaternion.clone());for(const n of T_)M(X[n].quaternion);for(const n of ['bras','avant','main'])M(X[n+'D'].quaternion.copy(X[n+'G'].quaternion));vers(E,[W[0],W[1],-W[2]],k,[F[0],F[1],-F[2]],[N[0],N[1],-N[2]],co&&[co[0],co[1],-co[2]]);for(const n of ['bras','avant','main'])M(X[n+'G'].quaternion.copy(X[n+'D'].quaternion));for(const n of T_)M(X[n].quaternion);['brasD','avantD','mainD'].forEach((n,i)=>X[n].quaternion.copy(sv[i]))}
const REPOS={/* regarder l'heure */montre(E,k,t){const h=E.H===HUMAINE?.92:1;versG(E,[.27,1.2*h,-.1],k,[.25,.06,1],[-.35,-1,.1],[-.3,-.6,-.9]);E.X.tete.rotation.z-=.3*k;E.X.tete.rotation.y+=.12*k},
 /* remettre son casque */casque(E,k,t){vers(E,[.13,1.74+.012*Math.sin(t*7)*k,.13],k,[.55,.35,-.75],[-.2,-.9,-.35],[.1,-.5,1]);E.X.tete.rotation.z-=.07*k;E.X.tete.rotation.x+=.05*k*Math.sin(t*7)},
 /* mains sur les hanches */hanches(E,k,t){const h=E.H===HUMAINE?.92:1;vers(E,[.05,1.045*h,.235],k,[.75,-.35,-.55],[-.3,-.15,-1],[-.55,-.05,1]);versG(E,[.05,1.045*h,-.235],k,[.75,-.35,.55],[-.3,-.15,1],[-.55,-.05,-1]);E.X.torse.rotation.z+=.03*k;E.X.tete.rotation.y+=.35*k*Math.sin(t*.8)},
 /* se frotter les mains */mains(E,k,t){const h=E.H===HUMAINE?.92:1,s=.022*Math.sin(t*9)*k;vers(E,[.29+s,1.13*h,.045],k,[.75,.1,-.65],[-.45,0,-.9],[-.4,-1,.5]);versG(E,[.29-s,1.13*h,-.045],k,[.75,.1,.65],[-.45,0,.9],[-.4,-1,-.5]);E.X.tete.rotation.z-=.12*k},
 /* se gratter la nuque */nuque(E,k,t){vers(E,[-.03,1.535+.01*Math.sin(t*8),.15],k,[-.55,.25,-.8],[.7,0,-.7],[.35,-.15,1]);E.X.tete.rotation.z-=.16*k;E.X.tete.rotation.y+=.1*k},
 /* regarder au loin */loin(E,k,t){E.X.torse.rotation.y+=.2*k*Math.sin(t*.9);E.X.tete.rotation.y+=.55*k*Math.sin(t*.9);E.X.tete.rotation.z+=.06*k},
 /* s'étirer le dos */etire(E,k,t){leve(E.X,'D',-.25*k,.35,.5-.05*k);leve(E.X,'G',-.25*k,.35,.5-.05*k);E.X.dos.rotation.z+=.1*k;E.X.torse.rotation.z+=.09*k;E.X.tete.rotation.z+=.1*k}};
function repos(E,im){const d=temps-(E.rt??temps);E.rt=temps;if(im<.93||E.geste||E.tn||E.outil&&E.outil.visible||d<0||d>.4){E.rp=null;E.ra=(E===pieton?4.5:1.5)+4*Math.random();return}
  if(!E.rp){if((E.ra=(E.ra??3)-d)>0)return;const L=Object.keys(REPOS).filter(k=>k!==E.rd&&(k!=='casque'||TENUE[E.role].casque)&&(k!=='nuque'||!TENUE[E.role].carre));E.rp={n:E.rd=L[Math.floor(Math.random()*L.length)],t:0};E.rp.d=E.rp.n==='hanches'||E.rp.n==='loin'?4.5+3*Math.random():2.4+Math.random()}
  const R_=E.rp;R_.t+=d;if(R_.t>R_.d){E.rp=null;E.ra=(E===pieton?5:2.5)+6*Math.random();return}const k=doux(0,.6,R_.t)*doux(R_.d,R_.d-.65,R_.t);REPOS[R_.n](E,k,R_.t)}
