'use strict';
/* Couler au bon endroit : la goulotte et ses rallonges, le béton qui s'étale, la télécommande du bras et les stabilisateurs. */
const RAD=Math.PI/180,mod=a=>(a%(2*Math.PI)+2*Math.PI)%(2*Math.PI),adou=t=>{t=lim(t,0,1);return t*t*(3-2*t)};

/* ---------- Le béton dans le coffrage : il fait un tas là où il tombe, puis il s'étale ---------- */
function nappe(H,la,lb,h,cg){const nx=Math.max(4,Math.round(la/.42)+1),nz=Math.round(lb/.42)+1,a=new Float32Array(nx*nz),p=new Float32Array(nx*nz*3),I=[];for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++,k++){p[k*3]=(i/(nx-1)-.5)*(la-.08);p[k*3+2]=(j/(nz-1)-.5)*(lb-.08);if(i<nx-1&&j<nz-1)I.push(k,k+nx,k+1,k+1,k+nx,k+nx+1)}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setIndex(I);g.computeVertexNormals();const m=new T3.Mesh(g,new T3.MeshStandardMaterial({color:'#8e938f',roughness:.36}));m.receiveShadow=true;m.frustumCulled=false;m.visible=false;cg.add(m);H.na={nx,nz,a,b:new Float32Array(nx*nz),la,lb,h,m,D:.36*(lb>7?4:1),dx:la/(nx-1),dz:lb/(nz-1)}}
/* repère du coffrage : u dans le sens du camion, v en travers */
const dansCof=(x,z)=>{const N=CH.na,l=CH.l,a=x-CH.f0[0],b=z-CH.f0[1],u=a*l.u[0]+b*l.u[1],v=a*l.d[0]+b*l.d[1];return{u,v,ok:Math.abs(u)<N.la/2-.04&&Math.abs(v)<N.lb/2-.04}};
const cases_=(u,v)=>{const N=CH.na;return[lim(Math.round((u/N.la+.5)*(N.nx-1)),0,N.nx-1),lim(Math.round((v/N.lb+.5)*(N.nz-1)),0,N.nz-1)]};
const haut_=(u,v)=>{const [i,j]=cases_(u,v);return CH.na.a[j*CH.na.nx+i]};
function verse(u,v,dn){const N=CH.na,[ci,cj]=cases_(u,v),w=[];let s=0;for(let j=Math.max(0,cj-2);j<=Math.min(N.nz-1,cj+2);j++)for(let i=Math.max(0,ci-2);i<=Math.min(N.nx-1,ci+2);i++){const k=Math.exp(-((i-ci)**2+(j-cj)**2)/1.8);w.push([j*N.nx+i,k]);s+=k}for(const [i,k] of w)N.a[i]+=dn*N.a.length*k/s}
function etale(dt){const N=CH&&CH.na;const lv=LIV&&CH&&LIV.c===CH.c&&LIV.nv>0;/* livraison chez le client : même béton qui s'étale */if(!N||!G.c||!lv&&!(G.c.v>0))return;const n=lv?LIV.nv:lim(G.coule/G.c.v,0,1);if(N.n===n&&N.cal>3)return;if(N.n!==n){N.cal=0;/* chantier repris : on remet le béton déjà coulé */if(N.n===undefined&&n>0&&!lv)N.a.fill(n);N.n=n}else N.cal+=dt;
  const {nx,nz}=N,D=N.D*(lv?5:1),kx=D/N.dx**2,kz=D/N.dz**2,m=Math.max(1,Math.ceil(dt*2.6*(kx+kz)));for(let r=0;r<m;r++){const a=N.a,b=N.b,d=dt/m;for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++,k++){const c=a[k];b[k]=c+d*(kx*((i?a[k-1]:c)+(i<nx-1?a[k+1]:c)-2*c)+kz*((j?a[k-nx]:c)+(j<nz-1?a[k+nx]:c)-2*c))}N.a=b;N.b=a}
  if(n>.99)for(let i=0;i<N.a.length;i++)N.a[i]+=(1-N.a[i])*Math.min(1,dt*2);const P=N.m.geometry.attributes.position;for(let i=0;i<N.a.length;i++)P.array[i*3+1]=N.a[i]<.015?-.1:.02+N.h*N.a[i];P.needsUpdate=true;N.m.geometry.computeVertexNormals();N.m.visible=n>.001}

/* ---------- La goulotte : la fixe, puis une ou deux rallonges de 60 cm ---------- */
const GOU={b:1.3,r:.6};let gou=null;
function creeGou(){gou=new T3.Group();const auge=(l,r,c)=>{const L=new Lot(),q=new T3.CylinderGeometry(r,r,l,14,1,true,-Math.PI/2,Math.PI),i=new T3.CylinderGeometry(r-.02,r-.02,l,14,1,true,-Math.PI/2,Math.PI),I=i.index.array;for(let k=0;k<I.length;k+=3){const t=I[k];I[k]=I[k+1];I[k+1]=t}
    /* demi-tube couché, ouvert vers le haut */const M=new T3.Matrix4().makeRotationZ(-Math.PI/2).setPosition(l/2,r,0);L.geo(q,c,M);L.geo(i,'#8d938f',M);for(const s of [1,-1])L.box(l/2,r-.02,s*r,l,.045,.05,c);for(const x of [.05,l-.05])L.box(x,-.02,0,.05,.05,r*1.1,c);return L};
  const A=auge(GOU.b,.23,'#e9ebe8');A.box(.7,.1,.27,.34,.05,.05,'#1d2122');const add=(L,x,y)=>{const m=L.fin(MATN);m.castShadow=true;m.position.set(x,y,0);gou.add(m);return m};add(A,0,-.23);
  gou.r=[1,2].map(i=>{const L=auge(GOU.r+.1,.23+.022*i,i%2?'#17803b':'#e9ebe8');for(const s of [1,-1])L.box(.3,.2,s*.31,.2,.035,.05,'#1d2122');return add(L,GOU.b+(i-1)*GOU.r-.1,-.23-.022*i)});
  gou.f=new T3.Mesh(new T3.BoxGeometry(1,.09,.3),new T3.MeshLambertMaterial({color:'#a5aaa6'}));gou.f.geometry.translate(.5,0,0);gou.f.position.y=-.13;gou.add(gou.f);gou.visible=false;scene.add(gou)}
const longGou=()=>GOU.b+GOU.r*(G.gl||0);
/* bout de la goulotte : point de chute dans le monde */
function boutGou(){const E=camion,x=E.x-Math.cos(E.cap)*2.15,z=E.z-Math.sin(E.cap)*2.15,q=E.cap+Math.PI+(G.ga||0),L=longGou(),X=x+Math.cos(q)*L,Z=z+Math.sin(q)*L,y=E.g.position.y+1.5,Yb=Math.max(sol(X,Z)+CH.h+.32,y-L*.3);return{x,y,z,q,L,X,Z,Yb}}
/* où tombe le béton en ce moment */
const chuteB=()=>G.mode==='direct'?(b=>[b.X,b.Z])(boutGou()):G.vis||CH.f0;
/* faut-il rallonger, dépasse-t-on ? renvoie le conseil à afficher */
function conseilGou(){const b=boutGou(),c=dansCof(b.X,b.Z);if(c.ok)return null;const E=camion,N=CH.na,d=dansCof(b.x,b.z),L=GOU.b+GOU.r*2;const pres=(L_)=>{for(let g=-1;g<=1;g+=.1){const q=E.cap+Math.PI+g,k=dansCof(b.x+Math.cos(q)*L_,b.z+Math.sin(q)*L_);if(k.ok)return true}return false};
  if(pres(b.L))return'Tournez la goulotte vers le coffrage';const n0=G.gl||0;for(let g=n0+1;g<=2;g++)if(pres(GOU.b+GOU.r*g))return'Trop court : ajoutez une goulotte';for(let g=n0-1;g>=0;g--)if(pres(GOU.b+GOU.r*g))return'Trop long : retirez une goulotte';return'Trop loin : rapprochez le camion'}
function visGou(){if(!gou)creeGou();const on=!!(G.c&&CH&&CH.na&&G.ph==='livrer'&&PA&&!PA.o.mini&&G.mode==='direct'&&V===camion);gou.visible=on;if(!on)return;const b=boutGou();gou.position.set(b.x,b.y,b.z);gou.rotation.set(0,-b.q,Math.atan2(b.Yb-b.y,b.L),'YZX');gou.r.forEach((m,i)=>m.visible=i<(G.gl||0));const f=(G.fl||0)>.05;gou.f.visible=flux.visible=f;if(f){gou.f.scale.set(Math.hypot(b.L,b.y-b.Yb),1,.5+.5*G.fl);const c=dansCof(b.X,b.Z);flux.position.set(b.X,b.Yb-.1,b.Z);flux.scale.set(.13*G.fl*(1+.12*Math.sin(temps*28)),Math.max(.05,b.Yb-.1-sol(b.X,b.Z)-(c.ok?CH.h*Math.min(1.2,haut_(c.u,c.v)):0)),.13*G.fl)}}

/* ---------- Le coulage, commun à la goulotte et aux bras ---------- */
/* fait couler pendant dt ; renvoie les m³ sortis */
function coulee(dt,veut,debit){const c=G.c,[x,z]=chuteB(),p=dansCof(x,z);G.p=p;let f=veut;if(p.ok){f*=lim((1.28-haut_(p.u,p.v))/.22,0,1);G.acote=0}else if(G.co){G.acote=(G.acote||0)+dt;f*=.4}
  G.fl=mix(G.fl||0,f,Math.min(1,dt*7));const q=Math.min(G.q,G.fl*debit*dt,p.ok?reste():9);G.q-=q;
  if(q>0){if(p.ok){G.coule=Math.min(c.v,G.coule+q);verse(p.u,p.v,q/c.v)}else{G.perte=(G.perte||0)+q;if(Math.random()<dt*9)flaque(x+Math.random()*.7-.35,z+Math.random()*.7-.35,.25+.3*Math.random())}}
  if(G.acote>2.6){G.co=0;G.acote=0;bip(120,.4,'triangle',.2);dit('À côté du coffrage ! Dirigez le béton dedans','mal',3)}return q}
const debitDe=c=>Math.max(.42,c.v/17);
/* conseil pendant le coulage : là où c'est creux */
function creux(){const N=CH.na,p=G.p;if(!p||!p.ok)return'';if(haut_(p.u,p.v)<1.08)return'Dans le coffrage';return'Ça monte ici, déplacez'}

/* ---------- Le bras : une tour qui tourne et quatre éléments articulés ---------- */
/* état B : q=[tour, bras 1, bras 2, bras 3, bras 4] en radians depuis la position repliée, st = stabilisateurs (0 à 1), but = position de coulage */
const JO=['Tour','Bras 1','Bras 2','Bras 3','Bras 4'],VIT=[.42,.3,.8,.8,.8];
const plis=PL=>{if(PL.g)return PL.g;const b=PL[0],L=[0,1,2,3].map(i=>Math.hypot(PL[i+1][0]-PL[i][0],PL[i+1][1]-PL[i][1])),R=[[0,0,0]];let r=0;for(let i=0;i<4;i++){r+=i%2?-L[i]:L[i];R.push([-(PL[i+1][0]-b[0])-r,PL[i+1][1]-b[1],PL[i+1][2]])}return PL.g={b,L,d:R.map((v,i)=>i?v.map((x,k)=>x-R[i-1][k]):v)}};
/* angles absolus des éléments à partir des articulations ; s : de quel côté l'élément 2 est rangé */
const angles=(q,s)=>{const a=[q[1]];a.push(a[0]+Math.PI+s*q[2]);a.push(a[1]+Math.PI-s*q[3]);a.push(a[2]+Math.PI+s*q[4]);return a};
function formeBras(PL,s,q,Q,k){const g=plis(PL),a=angles(q,s),t=[1,2,3,4].map(i=>adou(q[i]/(Q[i]||1))),psi=Math.PI+q[0],c=Math.cos(psi),n=Math.sin(psi),P=[g.b.slice()];let r=0,h=0,dr=0,dh=0,dz=0;
  for(let i=0;i<4;i++){const l=g.L[i]*mix(1,k,t[i]);r+=Math.cos(a[i])*l;h+=Math.sin(a[i])*l;/* petit écart entre éléments empilés, qui tourne avec celui d'avant et s'efface à l'ouverture */const d=g.d[i+1],w=i?a[i-1]-(i-1)%2*Math.PI:a[0],f=i?1-t[i]:1;dr+=(d[0]*Math.cos(w)-d[1]*Math.sin(w))*f;dh+=(d[0]*Math.sin(w)+d[1]*Math.cos(w))*f;dz+=d[2]*f;const R_=r+dr;P.push([g.b[0]+c*R_+n*dz,g.b[1]+h+dh,g.b[2]+n*R_-c*dz])}return P}
/* articulations pour amener le bout du bras en un point (repère de l'engin) ; F fixe l'inclinaison des éléments 1 et 4 */
function viseBras(PL,s,k,x,y,z,F,libre_){const g=plis(PL),L=g.L.map(l=>l*k),r=Math.hypot(x-g.b[0],z-g.b[2]),h=y-g.b[1],psi=Math.atan2(z-g.b[2],x-g.b[0]);
  const deux=(a1,a4)=>{const p=[L[0]*Math.cos(a1),L[0]*Math.sin(a1)],e=[r-L[3]*Math.cos(a4),h-L[3]*Math.sin(a4)],d=Math.hypot(e[0]-p[0],e[1]-p[1]);if(d>L[1]+L[2]-.02||d<Math.abs(L[1]-L[2])+.02)return null;const a2=Math.atan2(e[1]-p[1],e[0]-p[0])+Math.acos(lim((L[1]**2+d*d-L[2]**2)/(2*L[1]*d),-1,1)),m=[p[0]+L[1]*Math.cos(a2),p[1]+L[1]*Math.sin(a2)];return{a:[a1,a2,Math.atan2(e[1]-m[1],e[0]-m[0]),a4],P:[[0,0],p,m,e,[r,h]]}};
  let S=F&&deux(...F),f=F;if(!S){let b=1e9;for(let i=80;i>=38;i-=2)for(let j=-88;j<=-28;j+=3){const o=deux(i*RAD,j*RAD);if(!o)continue;const a2=o.a[1]/RAD,a3=o.a[2]/RAD,c=((i-68)/10)**2+((j+72)/14)**2+(Math.max(0,a2-38)/12)**2+(Math.max(0,-8-a2)/10)**2+(Math.max(0,-62-a3)/12)**2+(libre_&&!libre_(o.P,psi)?400:0);if(c<b){b=c;S=o;f=[i*RAD,j*RAD];S.c=c}}}
  if(!S)return null;const a=S.a,e=[1,-1,1].map((v,i)=>mod(s*v*(a[i+1]-a[i]-Math.PI)));return{q:[ang(psi,Math.PI),a[0],...e],F:f,c:S.c||0}}
const signe=E=>E.bras.pl===Bras.PLP?1:-1;
/* choisit la forme du bras pour ce chantier, en passant au-dessus de la maison s'il y en a une */
function prepBras(E){const o=CH.sortie,LF=E.t==='pompe'?3.1:1.8,B=E.bq,PL=E.bras.pl,s=signe(E),loin=CH.c.pompe;E.g.updateMatrixWorld(true);const lo=(x,y,z)=>E.c.worldToLocal(new T3.Vector3(x,y,z)),t=lo(o[0],o[1]+LF,o[2]),l=CH.l,b=plis(PL).b;
  const libre_=loin?(P,psi)=>{for(let i=0;i<4;i++)for(let n=0;n<=5;n++){const r=mix(P[i][0],P[i+1][0],n/5),h=mix(P[i][1],P[i+1][1],n/5)+b[1],x=b[0]+Math.cos(psi)*r,z=b[2]+Math.sin(psi)*r,w=E.c.localToWorld(new T3.Vector3(x,h,z)),u=(w.x-l.p[0])*l.u[0]+(w.z-l.p[1])*l.u[1],v=(w.x-l.p[0])*l.d[0]+(w.z-l.p[1])*l.d[1];if(u>8&&u<18&&Math.abs(v)<8.2&&w.y<sol(...l.loc(13,0))+7.9)return false}return true}:null;
  let R=null,k=1.05;for(;k<1.8;k+=.05){R=viseBras(PL,s,k,t.x,t.y,t.z,null,libre_);if(R&&R.c<6)break}if(!R)return false;B.k=k;B.F=R.F;B.Q=R.q;B.LF=LF;B.y=t.y;G.vis=[o[0],o[2]];return true}
/* le bout suit le point visé pendant le coulage */
function suitBras(E,dt){const B=E.bq,o=CH.sortie;E.g.updateMatrixWorld(true);const t=E.c.worldToLocal(new T3.Vector3(G.vis[0],o[1]+B.LF,G.vis[1])),R=viseBras(E.bras.pl,signe(E),B.k,t.x,t.y,t.z,B.F);if(!R)return;B.F=R.F;B.Q=R.q;for(let i=0;i<5;i++)B.q[i]+=(R.q[i]-B.q[i])*Math.min(1,dt*6)}
/* sécurités : ce qu'on a le droit de bouger. Renvoie la raison si c'est bloqué. */
function bloque(B,j,s){const {q,Q}=B,p=i=>q[i]/(Q[i]||1);if(s>0){if(j===0&&q[1]<.25)return'Levez d\'abord le bras 1';if(j===2&&p(1)<.6)return'Levez d\'abord le bras 1';if(j===3&&p(2)<.3)return'Ouvrez d\'abord le bras 2';if(j===4&&p(3)<.3)return'Ouvrez d\'abord le bras 3'}
  else{if(j===3&&p(4)>.5)return'Repliez d\'abord le bras 4';if(j===2&&p(3)>.5)return'Repliez d\'abord le bras 3';if(j===0&&p(2)>.5)return'Repliez d\'abord le bras 2';if(j===1){if(p(2)>.5)return'Repliez d\'abord le bras 2';if(q[1]<=.3&&(Math.abs(q[0])>.02||q[2]+q[3]+q[4]>.02))return'Ramenez d\'abord la tour et les bras'}}return null}
/* avance une articulation vers sa position de travail (s=1) ou repliée (s=-1) ; renvoie vrai si elle a bougé */
function bouge(B,j,s,dt){const c=s>0?B.Q[j]:0,d=c-B.q[j];if(Math.abs(d)<1e-4){B.q[j]=c;return false}if(bloque(B,j,s))return false;B.q[j]+=lim(d,-VIT[j]*dt,VIT[j]*dt);return true}
const SUITE_=[1,0,2,3,4],enPlace=(B,j,s)=>Math.abs((s>0?B.Q[j]:0)-B.q[j])<.004,suivante=(B,s)=>(s>0?SUITE_:[4,3,2,0,1]).find(j=>!enPlace(B,j,s)&&!bloque(B,j,s)),fini_=(B,s)=>SUITE_.every(j=>enPlace(B,j,s)),part_=B=>SUITE_.reduce((n,j)=>n+Math.abs(B.q[j])/(Math.abs(B.Q[j])||1),0)/5;
/* pose le bras et les stabilisateurs ; hors commande, tout se range seul */
function vieBras(E,dt){const B=E.bq||(E.bq={q:[0,0,0,0,0],Q:[1,1,1,1,1],k:1,st:0,LF:1.8});if(!(G.br&&V===E&&G.c)){if(B.q.some(v=>Math.abs(v)>1e-4))for(const j of SUITE_)bouge(B,j,-1,dt*3.5);else if(B.st>0)B.st=Math.max(0,B.st-dt*.6)}
  const k=B.q.map(v=>v.toFixed(4)).join()+B.st.toFixed(3)+B.k;if(k===B.c)return;B.c=k;E.fl=part_(B);const P=formeBras(E.bras.pl,signe(E),B.q,B.Q,B.k);E.bras.pose(P,mix(.5,B.LF,adou(B.q[4]/(B.Q[4]||1))));pieds_(E,B.st)}
/* quatre stabilisateurs : les poutres sortent, puis les pieds descendent et soulèvent un peu le camion */
function pieds_(E,s){const A=[E.pieds,E.piedb||(E.piedb=(()=>{const g=piece('pieds');g.position.x=-5.45;E.c.add(g);return g})())];for(const g of A){g.visible=s>.01;g.scale.z=mix(.5,g===A[1]?.86:1,adou(s/.55));g.position.y=.34*(1-adou((s-.5)/.4))}if(E.piedr)E.piedr.visible=s<=.01;E.c.userData.s=s}

/* ---------- Le travail à la télécommande ---------- */
const T_={j:-1,s:0};
function telecommande(dt,s,titre){const E=camion,B=E.bq;let b=false;if(G.auto)for(const j of SUITE_)b=bouge(B,j,s,dt*1.25)||b;else if(T_.j>=0){b=bouge(B,T_.j,T_.s,dt);if(!b&&!T_.dit&&!enPlace(B,T_.j,T_.s)){T_.dit=1;bip(150,.2,'square',.05);dit(bloque(B,T_.j,T_.s)||'','',2.2)}else if(!b&&enPlace(B,T_.j,T_.s)&&!T_.dit){T_.dit=1;bip(1250,.09,'sine',.09)}}
  if(b&&(B.b=(B.b||0)-dt)<0){B.b=.13;bip(118+40*part_(B),.2,'sawtooth',.017)}const j=suivante(B,s),n=j===undefined?'':j===0?'Tournez la tour':s>0?j===1?'Levez le bras 1':`Dépliez le bras ${j}`:j===1?'Posez le bras 1':`Repliez le bras ${j}`;
  tache(titre,G.auto?'Le bras travaille tout seul':'Suivez le bouton qui s\'allume, gardez-le appuyé');panneau({k:'br'+s,w:'bras',ng:1,t:G.auto?'Mouvement automatique':n,q:`${SUITE_.filter(j=>enPlace(B,j,s)).length} / 5`,b:s>0?part_(B):1-part_(B),s:G.auto?[]:[[s>0?'Déplier tout seul':'Replier tout seul','',()=>{G.auto=1}]]});allume(j,s,B);return fini_(B,s)}
function allume(j,s,B){for(const b of $('tel').querySelectorAll('[data-j]')){const i=+b.dataset.j,v=+b.dataset.s;const m=i===0?(Math.sign(B.Q[0]||1)*v>0?1:-1):v;b.classList.toggle('ici',!G.auto&&i===j&&m===s);b.disabled=!!G.auto}for(const e of $('tel').querySelectorAll('[data-n]'))e.classList.toggle('ok_',enPlace(B,+e.dataset.n,s))}
/* stabiliser puis déplier ; renvoie vrai quand on peut pomper */
function deplie(dt,bouger){const E=camion,B=E.bq;if(!B)return false;if(G.br===3)return true;
  if(!G.br){if(B.st>0||part_(B)>0){/* encore en train de se ranger */panneau(null);return false}G.br=1;G.sta=0;G.auto=0;if(!prepBras(E)){dit('Trop loin du chantier : rapprochez la pompe','mal',3);G.br=0;G.parti=true;return false}}
  if(G.br===1){tache('Stabilisez d\'abord','On ne déplie jamais sans les stabilisateurs');if(G.sta){B.st=Math.min(1,B.st+dt/3.4);if((B.b=(B.b||0)-dt)<0){B.b=.16;bip(96+50*B.st,.22,'sawtooth',.02)}if(B.st>=1){G.br=2;bip(1050,.2,'square',.05);dit('Stabilisé. Prenez la télécommande','bien',2.4);return false}}
    panneau({k:'st',t:G.sta?B.st<.5?'Les poutres sortent':'Les pieds se posent':'Stabilisateurs rentrés',q:`${Math.round(B.st*100)} %`,b:B.st,g:G.sta?'Stabilisation…':'Sortir les stabilisateurs',off:!!G.sta,tap:()=>{G.sta=1},s:G.sta||!bouger?[]:[['Bouger le camion','',()=>{G.br=0;bouger()}]]});return false}
  if(telecommande(dt,1,'Dépliez le bras')){G.br=3;G.auto=0;T_.j=-1;bip(1050,.2,'square',.05);dit('Bras en place, au-dessus du coffrage','bien',2.4);return true}return false}
/* replier puis rentrer les stabilisateurs ; renvoie vrai quand le camion peut repartir */
function replie(dt){const E=camion,B=E.bq;G.co=0;if(G.br===3){G.br=4;G.auto=0;G.sta=0;T_.j=-1}
  if(G.br===2)G.br=4;if(G.br===4){if(telecommande(dt,-1,'Repliez le bras')){G.br=5;G.auto=0;T_.j=-1;bip(1050,.2,'square',.05)}return false}
  if(G.br===5){tache('Rentrez les stabilisateurs','Ensuite vous pourrez rouler');if(G.sta){B.st=Math.max(0,B.st-dt/2.6);if((B.b=(B.b||0)-dt)<0){B.b=.16;bip(96+50*B.st,.22,'sawtooth',.02)}}if(B.st<=0){G.br=0;G.sta=0;panneau(null);return true}
    panneau({k:'sr',t:'Bras replié',q:`${Math.round(B.st*100)} %`,b:B.st,g:G.sta?'Ils remontent…':'Rentrer les stabilisateurs',off:!!G.sta,tap:()=>{G.sta=1},s:[]});return false}
  return true}
/* déplacer le bout du bras, dans le sens de ce qu'on voit à l'écran */
function manette(dt){const l=CH.l,N=CH.na,E=camion;if(T_.px||T_.py){let fx=cl.x-cp.x,fz=cl.z-cp.z;const n=Math.hypot(fx,fz)||1;fx/=n;fz/=n;const x=G.vis[0]+(-fz*T_.px+fx*T_.py)*1.25*dt,z=G.vis[1]+(fx*T_.px+fz*T_.py)*1.25*dt,p=dansCof(x,z),u=lim(p.u,-N.la/2+.25,N.la/2-.25),v=lim(p.v,-N.lb/2+.3,N.lb/2-.3);G.vis=[CH.f0[0]+l.u[0]*u+l.d[0]*v,CH.f0[1]+l.u[1]*u+l.d[1]*v];if((T_.b=(T_.b||0)-dt)<0){T_.b=.16;bip(130,.2,'sawtooth',.012)}}suitBras(E,dt)}
/* tourner la goulotte à gauche ou à droite de l'écran */
function tourneGou(dt){if(!T_.px)return;const q=boutGou().q,fx=cl.x-cp.x,fz=cl.z-cp.z,n=(-Math.sin(q)*-fz+Math.cos(q)*fx)/(Math.hypot(fx,fz)||1);if(Math.abs(n)>.15||!T_.sg)T_.sg=n<0?-1:1;G.ga=lim((G.ga||0)+T_.px*T_.sg*.62*dt,-1.05,1.05)}
/* pompe du client, déjà installée : son pompiste promène le bout du bras */
function debutEng(){const e=CH.eng;e.bq={q:[0,0,0,0,0],Q:[1,1,1,1,1],k:1,st:1,LF:3.1};if(!prepBras(e))return;e.bq.q=e.bq.Q.slice();e.bras.pose(formeBras(e.bras.pl,signe(e),e.bq.q,e.bq.Q,e.bq.k),3.1)}
function pompeSite(dt){const e=CH.eng;if(!e||!e.bq)return;const N=CH.na,l=CH.l,t=CH.tp=(CH.tp||0)+dt*(G.fl||0),v=Math.sin(t*.42)*(N.lb/2-.7),u=Math.sin(t*.95)*(N.la/2-.6);G.vis=[CH.f0[0]+l.u[0]*u+l.d[0]*v,CH.f0[1]+l.u[1]*u+l.d[1]*v];suitBras(e,1);const B=e.bq;e.bras.pose(formeBras(e.bras.pl,signe(e),B.q,B.Q,B.k),B.LF)}

/* ---------- Les boutons de la télécommande ---------- */
function creeTel(){const t=$('tel'),bt_=(a,x,n)=>`<button ${a} aria-label="${n}">${x}</button>`,F={h:'<path d="M10 3 2 13h16z" fill="currentColor"/>',b:'<path d="M10 13 2 3h16z" fill="currentColor"/>',g:'<path d="M4 8 14 1v14z" fill="currentColor"/>',d:'<path d="M16 8 6 1v14z" fill="currentColor"/>'},f=k=>`<svg viewBox="0 0 20 16">${F[k]}</svg>`;
  t.innerHTML=`<div class="tb" data-w="bras">${JO.map((n,j)=>`<div>${j?bt_(`data-j="${j}" data-s="1"`,f('h'),n+' déplier')+`<i data-n="${j}">${n}</i>`+bt_(`data-j="${j}" data-s="-1"`,f('b'),n+' replier'):bt_('data-j="0" data-s="-1"',f('g'),'Tourner à gauche')+`<i data-n="0">${n}</i>`+bt_('data-j="0" data-s="1"',f('d'),'Tourner à droite')}</div>`).join('')}</div><div class="tp" data-w="pad">${bt_('data-x="-1"',f('g'),'À gauche')}${bt_('data-y="1"',f('h'),'Plus loin')}${bt_('data-y="-1"',f('b'),'Plus près')}${bt_('data-x="1"',f('d'),'À droite')}</div><div class="tg" data-w="gou">${bt_('data-x="-1"',f('g'),'Goulotte à gauche')}<button data-g="-1" aria-label="Retirer une goulotte">−</button><span id="ngo"></span><button data-g="1" aria-label="Ajouter une goulotte">+</button>${bt_('data-x="1"',f('d'),'Goulotte à droite')}</div>`;
  const tiens=(b,on,off)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();if(b.disabled)return;son();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');on()});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{b.classList.remove('on');off()});b.addEventListener('contextmenu',e=>e.preventDefault())};
  for(const b of t.querySelectorAll('[data-j]'))tiens(b,()=>{const B=camion.bq,j=+b.dataset.j;T_.j=j;T_.s=j?+b.dataset.s:+b.dataset.s*Math.sign(B.Q[0]||1);T_.dit=0},()=>{T_.j=-1});
  for(const b of t.querySelectorAll('[data-x]'))tiens(b,()=>{T_.px=+b.dataset.x;T_.sg=0},()=>{T_.px=0});for(const b of t.querySelectorAll('[data-y]'))tiens(b,()=>{T_.py=+b.dataset.y},()=>{T_.py=0});
  for(const b of t.querySelectorAll('[data-g]'))b.onclick=()=>{son();const n=lim((G.gl||0)+ +b.dataset.g,0,2);if(n===(G.gl||0))return;G.gl=n;bip(n?320:240,.09,'square',.08);bip(170,.12,'triangle',.12,.08)}}
function voirTel(w){const t=$('tel');if(!t.firstChild)creeTel();t.hidden=!w;$('hud').classList.toggle('tra',!!w);for(const d of t.children)d.hidden=d.dataset.w!==w;if(w!==voirTel.w){voirTel.w=w;T_.j=-1;T_.px=T_.py=0}if(w==='gou'){const n=G.gl||0,s=n?`+ ${n>1?'1,20 m':'60 cm'}<small>${n} goulotte${n>1?'s':''}</small>`:'Goulotte<small>sans rallonge</small>';if($('ngo').s!==s)$('ngo').innerHTML=$('ngo').s=s;t.querySelector('[data-g="-1"]').disabled=!n;t.querySelector('[data-g="1"]').disabled=n>1}}

/* ---------- La bascule : le vrai poids de ce qui est dessus ---------- */
/* poids à vide en kilos donnés par la centrale ; le béton fait 2 350 kg par m³ */
const KG={auto:980,cli:980,vl:1500,toupie:15000,dix:10000,benne:16000,semi:12000,pumi:19000,pompe:15000,chargeuse:13000},KGM3=2350,ESS={toupie:[-.69,.69,3.21,5.21],auto:[-1.25,1.25],cli:[-1.25,1.25]};
const sur_=(x,z)=>{const c=Math.cos(BQ),n=Math.sin(BQ),a=x-BASC[0],b=z-BASC[1];return Math.abs(a*c+b*n)<9.1&&Math.abs(-a*n+b*c)<1.75};
const kgPers=p=>p.kg||(p.kg=60+Math.floor(Math.random()*31));
function pesee(dt){pesee.t=(pesee.t||0)-dt;if(pesee.t<=0){pesee.t=.12;let s=0;if(V&&ecart(V.x,V.z,...BASC)<140){const sur=sur_,vu=new Set(),v=(E,kg,X)=>{if(!E||!E.g||!E.g.visible||vu.has(E)||ecart(E.x,E.z,...BASC)>22)return;vu.add(E);const g=GAB[E.t]||[-1.5,2],P=X||ESS[E.t]||[0,1,2,3,4].map(i=>mix(g[0]+.9,g[1]-1.3,i/4));let k=0;for(const q of P)if(sur(E.x+Math.cos(E.cap)*q,E.z+Math.sin(E.cap)*q))k++;s+=kg*k/P.length};
      const beton=(t,q)=>KG[t]+(q||0)*(t==='toupie'||t==='pumi'?KGM3:1000);
      if(camion&&!FLO[camion.t])v(camion,beton(camion.t,G.q));for(const k in FLO){const E=FLO[k];v(E,beton(E.t,E===camion?E.t==="auto"?0:G.q:E.q||0))}if(charg)v(charg,KG.chargeuse+(charg.plein||0)*1000);for(const D of CHAUF)v(D.T,beton('toupie',D.q));if(LIV&&LIV.E)v(LIV.E,beton(LIV.E.t,LIV.q));
      if(VIE.ben&&VIE.ben.v)v(VIE.ben.v,KG.vl+(VIE.ben.v.tq||0)*1000,[-1.4,1.6]);if(VIE.cli&&VIE.cli.v)v(VIE.cli.v,VIE.nc%CLI.length===1?KG.vl:KG.cli);
      const gens=new Set([...GENS,...CHAUF.map(D=>D.p),V===pieton?pieton:null]);if(!s)for(const p of gens)if(p&&(p!==pieton||V===pieton)&&p.g.visible&&sur(p.x,p.z))s+=kgPers(p)}pesee.c=s;pesee.moi=!!(V&&ecart(V.x,V.z,...BASC)<12&&(V.t&&V!==pieton?ecart(V.x+Math.cos(V.cap)*2,V.z+Math.sin(V.cap)*2,...BASC)<5:sur_(V.x,V.z)))}
  const c=pesee.c||0;pesee.v=(pesee.v||0)+(c-(pesee.v||0))*Math.min(1,dt*5);if(Math.abs(c-pesee.v)<(c<300?.6:14))pesee.v=c;affiche(pesee.v)}
const poidsTotal=()=>Math.round((KG[camion.t]+G.q*(camion.ben?1000:KGM3))/20)*20;
