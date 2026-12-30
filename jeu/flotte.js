'use strict';
/* La flotte : les camions rangés au hangar, les trois autres chauffeurs, le camion 10 t, le semi-remorque, et le chargement sous la centrale. */
/* ---------- Le hangar : une place par porte, nez vers le fond, sortie en marche arrière ---------- */
const PORTE_=i=>13.8+5.314*(i+.5),PLACES={toupie:2,pumi:5,pompe:6},CAMP=[1,3,4],capN=()=>Math.atan2(HAN.R.n[1],HAN.R.n[0]),capS=()=>Math.atan2(-HAN.R.u[1],-HAN.R.u[0]);
const baie=i=>[...HAN.R.p(PORTE_(i),4.9),capN()];
function places(){if(GARE.toupie)return;for(const k in PLACES)GARE[k]=baie(PLACES[k]);[['benne',39,-27],['dix',38,-31],['semi',35.5,-35.2]].forEach(([k,a,b])=>GARE[k]=[...espace(HAN.R.p(a,b)),capS()])}
/* dans quelle place se trouve ce point ? renvoie [n°, recul depuis la façade, écart à l'axe] */
function enBaie(x,z){const [s,t]=HAN.R.l(x,z);if(t<-16||t>13.5||s<13.8||s>51)return null;const i=lim(Math.floor((s-13.8)/5.314),0,6);return[i,t,s-PORTE_(i)]}
const camionne=E=>E&&E!==pieton&&E!==charg&&E.t!=='auto';
/* sortie du hangar : tout droit en arrière, puis l'arrière part vers la droite du bâtiment, et on se retrouve dans le sens du départ */
function sortie(E){if(!G.sh)return;const b=enBaie(E.x,E.z),dn=b&&b[1]<-5.4&&Math.abs(ang(E.cap,capS()))<.35;if(b&&!dn)return b;G.sh=0;cpi=false;chemin(E.x,E.z,GBUT());dit('Dehors ! Avancez, le GPS vous guide','bien',3)}
function aideSortie(E){const b=enBaie(E.x,E.z);if(!b)return null;const [i,t]=b;let c;if(t>-5.2){const q=HAN.R.p(PORTE_(i),t-5);c=Math.atan2(q[1]-E.z,q[0]-E.x)+Math.PI}else c=capS();return{v:E.v>.1||T.gaz&&!T.frein?0:lim(-ang(c,E.cap)*3,-1,1),max:1.2,ar:t>-5.2?2.6:2}}
/* portes : fermées, sauf celle du camion que l'on va chercher ou qui passe */
function porteVoulue(E){const l=HAN.R.l(E.x,E.z);let b=-1,m=E===pieton?(l[1]>.3?4.2:6.5):15;if(E===charg||l[1]>13.8||l[0]<10||l[0]>55)return-1;HAN.P.forEach((h,i)=>{const d=E===pieton?ecart(E.x,E.z,h.x,h.z):Math.abs(l[0]-PORTE_(i))<3&&l[1]>-14&&Math.abs(E.v)<8?1:99;if(d<m){m=d;b=i}});return b}
/* on ne dessine les camions garés que si on peut les voir */
function hangarVu(){const l=HAN.R.l(V.x,V.z);if(l[1]>-.5&&l[1]<14.5&&l[0]>-1&&l[0]<52)return true;const d=ecart(V.x,V.z,...HAN.R.p(32,0));return d<130&&(HAN.P.some(h=>h.o>.01)||HAN.P.some(h=>ecart(V.x,V.z,h.x,h.z)<13))}
function visFlotte(){const v=hangarVu(),P=FLO.pompe;if(P)P.abs=P!==V&&S.met!=='pompe'&&!!(CH&&CH.mode==='pompe');for(const k in FLO){const E=FLO[k];if(E===V)continue;const b=enBaie(E.x,E.z);if(E.abs)E.g.visible=false;else if(k!=='auto')E.g.visible=(b&&b[1]>1.5?v:ecart(V.x,V.z,E.x,E.z)<420);if(E.rq)E.rq.visible=E.g.visible}if(V.rq)V.rq.visible=true}

/* ---------- Le camion 10 tonnes et le semi-remorque ---------- */
function cabineBV(d){const cab=new T3.Group();piece('porteur').children.forEach(o=>{const P=o.geometry.attributes.position,I=o.geometry.index.array,n=[];for(let i=0;i<I.length;i+=3)if((P.getX(I[i])+P.getX(I[i+1])+P.getX(I[i+2]))/3>4.05)n.push(I[i],I[i+1],I[i+2]);if(!n.length)return;const q=o.geometry.clone();q.setIndex(n);const m=new T3.Mesh(q,o.material);m.castShadow=o.castShadow;m.receiveShadow=true;cab.add(m)});cab.add(faceCamion());cab.position.x=-d;return cab}
function tasDe(l,w,h){const g=new T3.Group();for(const x of [-.17*l,.17*l]){const m=tas('#d6ab6c',1,1,4+x);m.position.set(x,h,0);m.scale.set(.3*l,1,.47*w);g.add(m)}const m=new T3.Mesh(new T3.BoxGeometry(l,h*2,w),new T3.MeshLambertMaterial());m.position.y=h;g.add(m);g.visible=false;return g}
function camionDix(){const d=1.21,g=new T3.Group(),c=new T3.Group();g.add(c);const E={t:'dix',g,c,roues:[],av:[],x:0,z:0,cap:0,v:0,br:0,tg:0,rl:0,bo:0,vb:0};c.add(cabineBV(d));
  const L=new Lot(),N='#22282b';for(const z of [-.42,.42])L.box(1.1,.74,z,5.4,.24,.1,N);for(const x of [-1.5,.9,2.3])L.box(x,.74,0,.12,.2,.8,N);for(const s of [-1,1]){L.box(0,1.1,s*1.02,1.24,.05,.56,'#191c1e');for(const x of [-.62,.62])L.box(x,.86,s*1.02,.05,.28,.56,'#191c1e');L.box(-1.66,.72,s*.86,.08,.16,.46,'#a3161b')}L.box(-1.66,.5,0,.1,.12,2.3,'#d8dbdc');L.box(1.65,.5,1.0,1.1,.56,.46,'#9aa2a6').box(1.65,.5,-1.0,1.0,.56,.46,'#34393d');L.box(2.55,.9,0,.2,1.6,.5,'#2a2e31');c.add(L.fin(MATN));
  for(const [x,n] of [[0,'roue'],[4,'roueav']])for(const s of [1,-1]){const p=new T3.Group(),r=piece(n);if(s<0)r.rotation.y=Math.PI;p.position.set(x,.52,1.25*s);p.add(r);g.add(p);E.roues.push([r,s,.52]);if(x)E.av.push(p)}
  /* la même benne verte, plus courte et plus basse ; le logo garde ses proportions */
  const k=.62,h=.78,B=E.benne=new T3.Group(),b=piece('benne');B.position.set(-1.45,1.12,0);b.scale.set(k,h,.98);for(const o of b.children)if(o.material.transparent){const P=o.geometry.attributes.position;let a=1e9,e=-1e9,f=1e9,j=-1e9;for(let i=0;i<P.count;i++){a=Math.min(a,P.getX(i));e=Math.max(e,P.getX(i));f=Math.min(f,P.getY(i));j=Math.max(j,P.getY(i))}const u=.8/k,w=.8/h;o.scale.set(u,w,1);o.position.set((a+e)/2*(1-u),(f+j)/2*(1-w),0)}B.add(b);c.add(B);E.tasb=tasDe(3.75,2.3,.34);E.tasb.position.set(1.72,.14,0);B.add(E.tasb);{const p=plaque(1);p.position.set(-.4,.72,0);B.add(p)}
  {const o=ombreSol(7.8,3.2);o.position.set(1.9,.05,0);g.add(o)}scene.add(g);return Object.assign(E,{emp:4,avx:4,arx:0,cer:[[-.9,1.3],[1.4,1.3],[4,1.3]],nez:5.6,max:26,mot:3.3,kt:1.2,cs:[-.9,.2,1.2,2]})}
function semiBV(){const E=semiRemorque(1);for(const r of E.roues)r[2]=.52;E.rq=E.r;E.montre(true);E.benne={rotation:{get z(){return E.an||0},set z(v){E.an=v;E.angle(v*.8)}}};E.tasb=E.ch;E.ch.visible=false;
  const m=new T3.MeshStandardMaterial({map:tex('bvb'),transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2});for(const s of [1,-1]){const o=new T3.Mesh(new T3.PlaneGeometry(2.3,1.03),m);o.position.set(4.6,1.0,s*1.262);if(s<0)o.rotation.y=Math.PI;E.b.add(o)}
  return Object.assign(E,{t:'semi',x:0,z:0,cap:0,tc:0,tx:1e9,tz:1e9,br:0,tg:0,rl:0,bo:0,vb:0,emp:3.51,avx:3.51,arx:0,cer:[[-.4,1.3],[1.8,1.3],[4.1,1.3]],nez:5,max:24,mot:2.3,kt:.33,rec:6.3})}
/* la remorque suit le tracteur, en avant comme en arrière */
function attelage(E){const dx=E.x-E.tx,dz=E.z-E.tz,l=Math.hypot(dx,dz);E.tc=l>3.5&&l<8.8?Math.atan2(dz,dx):E.cap;const g=ang(E.tc,E.cap);if(Math.abs(g)>1.2)E.tc=E.cap+Math.sign(g)*1.2;const c=Math.cos(E.tc),s=Math.sin(E.tc);E.tx=E.x-6.3*c;E.tz=E.z-6.3*s;const a=sol(E.tx,E.tz),k=sol(E.x,E.z);E.r.position.set(E.tx,a+.04,E.tz);E.r.rotation.set(0,-E.tc,Math.atan2(k-a,6.3),'YZX')}
/* un point derrière le dernier essieu */
const cul=(E,d)=>E.rq?[E.tx-Math.cos(E.tc)*d,E.tz-Math.sin(E.tc)*d]:[E.x-Math.cos(E.cap)*d,E.z-Math.sin(E.cap)*d];
/* cercles qui entourent un véhicule, remorque comprise */
const ronds=E=>{const c=Math.cos(E.cap),s=Math.sin(E.cap),l=E.cer.map(([o,r])=>[E.x+c*o,E.z+s*o,r-.1]);if(E.rq)for(const o of [-1.4,.8,3,5.2])l.push([E.tx+Math.cos(E.tc)*o,E.tz+Math.sin(E.tc)*o,1.25]);return l};
const surBenne=(x,z)=>{const E=camion;if(!E.ben)return 99;let m=99;for(const o of E.rq?[-1.4,0,1.5,3,4.5,6]:E.cs||[0,1,2,3,3.8]){const [a,b]=cul(E,-o);m=Math.min(m,Math.hypot(x-a,z-b))}return m};
const bennes=()=>['benne','dix','semi'].map(k=>FLO[k]).filter(Boolean),camPour=t=>t>15?'semi':t>10?'benne':'dix',benneProche=(x,z)=>bennes().sort((a,b)=>ecart(x,z,a.x,a.z)-ecart(x,z,b.x,b.z))[0];

/* ---------- Le chargement en béton, gâchée par gâchée ---------- */
/* trois temps : on pèse les granulats, on malaxe avec le ciment et l'eau, on vide dans la cuve */
const TPS_={pese:[4.6,1.4],mal:[5.2,2.8],vide:[4.6,4.4],rince:[4.2,4.2]},NGACH={pese:'Pesée des granulats',mal:'Malaxage : ciment et eau',vide:'Vidange dans la cuve',rince:'Rinçage de la trémie'};
/* le malaxeur fait 1,5 m³ : des gâchées pleines, puis le reste */
const GACHEE=1.5,resteG=C=>Math.min(GACHEE,C.but-C.q0-GACHEE*Math.min(C.k,C.n-1));
function lanceCharge(but,q0){const n=Math.max(1,Math.ceil((but-q0)/GACHEE-.02));G.ch={but,q0,n,k:0,ph:'pese',t:0};dire(`Reçu, ${fr(but)} mètres cubes${n>1?`, en ${n} gâchées`:''}. Fais tourner la cuve, je lance la première.`,'Lucas',5)}
function chargeBeton(dt){const C=G.ch,D=TPS_[C.ph][C.k?1:0];C.t+=dt;C.tt=(C.tt||0)+dt;const f=Math.min(1,C.t/D);let v=0;
  if(C.ph==='vide'){const a=C.q0+GACHEE*C.k,b=Math.min(C.but,a+GACHEE),q=mix(a,b,doux(.06,.94,f)),dq=Math.max(0,q-G.q);G.q=Math.max(G.q,q);S.sable=Math.max(0,S.sable-dq);S.gravier=Math.max(0,S.gravier-dq);S.ciment=Math.max(0,S.ciment-dq*.3);v=f>.05&&f<.95?1:0;if(v&&camion)camion.vb-=dt*.55*Math.random()}
  G.fl=mix(G.fl||0,v,Math.min(1,dt*7));if(f<1)return false;C.t=0;
  if(C.ph==='pese'){C.ph='mal';bip(620,.09,'square',.04)}else if(C.ph==='mal'){C.ph='vide';bip(420,.25,'sawtooth',.05);bip(90,.5,'sawtooth',.06,.1)}
  else if(C.ph==='vide'){C.k++;visTas();if(C.k<C.n){C.ph='pese';if(C.k===C.n-1)dire('Dernière gâchée.','Lucas',2.5)}else{G.q=C.but;C.ph='rince';dire('C\'est bon, tout est à bord. Rince ta trémie et file. Bonne route !','Lucas',5)}}
  else return finCharge();return false}
function finCharge(){const C=G.ch;if(!C)return true;G.q=Math.max(G.q,C.but);G.ch=0;G.fl=0;visTas();cpi=true;ticket(G.q);return true}
/* le tableau de bord du chargement */
function panCharge(E){const C=G.ch,D=TPS_[C.ph][C.k?1:0],p=Math.min(1,C.t/D);panneau({k:'ch',t:NGACH[C.ph],q:C.ph==='rince'?`${fr(G.q)} m³`:`${fr(G.q)} m³`,b:G.q/E.cap0,u:C.but/E.cap0,r:1-E.legal/E.cap0,g:C.ph==='rince'?'On rince…':`Gâchée ${Math.min(C.n,C.k+1)} sur ${C.n} : ${fr(resteG(C))} m³`,off:1,s:[['Passer le chargement','',()=>{G.q=G.ch.but;finCharge()}]]});return p}
/* le bon de livraison qui sort de l'imprimante */
function ticket(q){let e=$('tic');if(!e){e=document.createElement('div');e.id='tic';document.body.append(e)}S.nbl=(S.nbl||1200)+1;const c=G.c&&G.c.v?G.c:MISS().find(c=>!c.mat);e.innerHTML=`<img src="img/logo.png" alt=""><b>Bon de livraison</b><small>n° ${S.nbl}</small><hr><p><span>Béton prêt à l'emploi</span><b>${fr(q)} m³</b></p>${c?`<p><span>Chantier</span><b>${c.n}</b></p>`:''}<p><span>Départ</span><b>${hr(G.jo&&S.j?S.j.t:G.h||480)}</b></p>`;e.className='';void e.offsetWidth;e.className='on';for(let i=0;i<9;i++)bip(900+70*(i%3),.04,'square',.018,i*.09);clearTimeout(ticket.t);ticket.t=setTimeout(()=>e.className='',5600)}
/* caméra : un plan par étape, comme si on tournait autour du camion */
function planCharge(E,p,l){const C=G.ch;if(!C||E!==camion||vueN!==0||op!==null||orbt>temps)return false;const n=C.ph+(C.k%2),c=Math.cos(E.cap),s=Math.sin(E.cap),y=E.g.position.y,W=(a,h,b,o)=>o.set(E.x+c*a-s*b,y+h,E.z+s*a+c*b),a=C.t*.25,port=innerWidth<innerHeight,k=port?1.3:1;
  const PL={pese0:[[13*k,5.4,8.5],[-3,5.2,0]],mal0:[[8.6*k,4.6,4.8],[-.6,3.3,0]],vide0:[[4.6,5.7,2.4*k],[-1.9,4,0]],pese1:[[11*k,2.2,-6.5],[0,3.4,0]],mal1:[[9.5*k,3.4,5],[0,3.2,0]],vide1:[[7*k,4.4,-4.2],[-1.6,4,0]],rince0:[[3.4,5.3,-1.7*k],[-2,3.7,0]],rince1:[[3.4,5.3,-1.7*k],[-2,3.7,0]]}[n];
  if(planCharge.n!==n){planCharge.n=n;let sg=0;for(const q of [1,-1,.55,-.55])if(!sg){W(PL[0][0],PL[0][1],PL[0][2]*q,_W);W(PL[1][0],PL[1][1],0,_V);if(vueLibre(_V.x,_V.y,_V.z,_W.x,_W.y,_W.z))sg=q}planCharge.s=sg||1;cpi=true}
  W(PL[0][0]-a*.5,PL[0][1]+a*.12,PL[0][2]*planCharge.s-a*Math.sign(planCharge.s)*.4,p);W(PL[1][0],PL[1][1],PL[1][2],l);p.y=Math.max(p.y,sol(p.x,p.z)+1.2);return true}
/* ce qui bouge à la centrale pendant qu'on charge : tapis, feu, coulée, eau de rinçage */
const CEN={fl:0};function visCentrale(dt){const T0=TRE.tapis;if(!T0||!V)return;const N=CHAUF.find(D=>D.e==='charge'),c=G.ch,ph=c?c.ph:N?N.ph:'',d=ecart(V.x,V.z,TREMIE[0],TREMIE[1]);
  if(!CEN.m){CEN.m=new T3.InstancedMesh(new T3.IcosahedronGeometry(.16,0),new T3.MeshLambertMaterial({color:'#b3a793',map:grain()}),44);CEN.m.frustumCulled=false;scene.add(CEN.m);CEN.p=0;
    CEN.v=[0,1].map(i=>{const m=new T3.Mesh(new T3.SphereGeometry(.17,14,10),new T3.MeshBasicMaterial({color:'#333'}));m.position.set(TRE.feu[0],TRE.feu[1]-i*.46,TRE.feu[2]);scene.add(m);return m})
    CEN.c=new T3.Mesh(new T3.CylinderGeometry(.19,.13,.9,12),new T3.MeshLambertMaterial({color:'#9da29d',map:grain()}));scene.add(CEN.c)}
  const vu=d<120;CEN.m.visible=vu&&(ph==='pese'||CEN.r>0);for(const m of CEN.v)m.visible=vu;if(!vu){CEN.c.visible=false;souffle(0,0);return}
  CEN.r=ph==='pese'?2.2:Math.max(0,(CEN.r||0)-dt);if(CEN.m.visible){CEN.p=(CEN.p+dt*.16)%1;const [A,B]=T0;for(let i=0;i<44;i++){const t=((i+hz(i)*.7)/44+CEN.p)%1,on=ph==='pese'||t>1-CEN.r/2.2;_M.compose(_V.set(mix(A[0],B[0],t)+(hz(i+7)-.5)*.42,mix(A[1],B[1],t)+.66+.05*hz(i+3),mix(A[2],B[2],t)+(hz(i+5)-.5)*.42),_Q.setFromEuler(_E.set(i,i*2,0)),_W.setScalar(on?.6+.7*hz(i+9):0));CEN.m.setMatrixAt(i,_M)}CEN.m.instanceMatrix.needsUpdate=true}
  CEN.v[0].material.color.set(ph&&ph!=='rince'?'#ff3b30':'#3a1512');CEN.v[1].material.color.set(ph&&ph!=='rince'?'#10301a':'#35e06a');
  /* la coulée des autres toupies ; celle du joueur passe par le flux du jeu */const co=!c&&N&&ph==='vide'||FILM&&N;CEN.fl=mix(CEN.fl,co?1:0,Math.min(1,dt*6));CEN.c.visible=CEN.fl>.05;if(CEN.c.visible){CEN.c.position.set(TREMIE[0],208.82,TREMIE[1]);CEN.c.scale.set(CEN.fl*(1+.1*Math.sin(temps*31)),1,CEN.fl)}
  if((c&&G.fl>.3||CEN.fl>.4)&&Math.random()<dt*26)part(TREMIE[0]+Math.random()*.5-.25,208.5,TREMIE[1]+Math.random()*.5-.25,Math.random()*1.4-.7,.5+Math.random(),Math.random()*1.4-.7,.05+.05*Math.random(),'#9da29d',.5);
  if(ph==='mal'&&Math.random()<dt*5)part(TREMIE[0]+Math.random()*3-1.5,215.6,TREMIE[1]+Math.random()*3-1.5,.3,.5,.1,.5+.4*Math.random(),'#e4e2da',1.6,-.1);
  if(ph==='rince')for(let i=0;i<2;i++)if(Math.random()<dt*45){const E=c?camion:N.T,[x,z]=cul(E,.9);part(x+Math.random()*.2,E.g.position.y+4.0,z+Math.random()*.2,-Math.cos(E.cap)*2.2+Math.random()-.5,.2,-Math.sin(E.cap)*2.2+Math.random()-.5,.045,'#cfe6f2',.55)}
  const v=lim(1-d/70,0,1);souffle(ph==='pese'?.035*v:ph==='mal'?.06*v:ph==='vide'?.085*v:ph==='rince'?.05*v:0,ph==='pese'?520:ph==='mal'?190:ph==='vide'?760:3200)}
/* bruit de fond : un souffle filtré, plus grave pour le malaxeur, plus clair pour l'eau */
function souffle(v,f){if(!ac)return;if(!souffle.g){if(!v)return;const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource(),q=souffle.q=ac.createBiquadFilter(),g=souffle.g=ac.createGain();s.buffer=b;s.loop=true;q.type='bandpass';q.Q.value=.8;g.gain.value=0;s.connect(q).connect(g).connect(ac.destination);s.start()}souffle.g.gain.setTargetAtTime(S.muet||G.pause?0:v,ac.currentTime,.15);if(v)souffle.q.frequency.setTargetAtTime(f,ac.currentTime,.12)}

/* ---------- Les trois autres chauffeurs ---------- */
/* repos → à pied vers son camion → marche arrière dehors → sous la centrale → chargement → livraison → retour → rangé droit */
const CHAUF=[],NOMCH=['Luc','François','Thomas'];let COINS=null;
function coins(){if(COINS)return COINS;const R=HAN.R.p,l=[BUV.R.p(9.5,8),BUV.R.p(-1.5,7.5),R(29.8,-4),R(16.4,-3.4),R(35,-5),box(26,20),R(45.6,-4)];return COINS=l.filter(p=>clair(...p)>1.1||true)}
function voies(i){const R=HAN.R.p,s=PORTE_(i),a=droite(route(LIEU.depot.acces).P.map(p=>[p.x,p.z]).reverse(),.95).slice(0,-3);const E=TREMIE,c=Math.cos(E[2]),z=Math.sin(E[2]);
  return{sort:SG([R(s,4.9),R(s,0),R(s,-6),R(s+.7,-9.4),R(s+3.2,-12.4),R(s+7.6,-13.6)],1),va:SG([R(s+7.6,-13.6),R(s+2,-14.4),R(Math.max(24,s-6),-18.5),espace([20,-81]),espace([25.6,-76.5]),espace([27.7,-70]),espace([27.7,-63]),espace([28.4,-58.4]),espace([30.3,-55.2]),espace([33.4,-53.7])],0,2),recule:SG([espace([33.4,-53.7]),espace([27.5,-54.2]),espace([21.5,-53.5]),[E[0]+c*13,E[1]+z*13],[E[0]+c*1.6,E[1]+z*1.6]],1),
    entre:SG([...a,espace([50.4,-1.5]),espace([50.6,-9]),...[...parCour(espace([50.6,-10]),[60.5,-39]),...parCour([60.5,-39],espace([27.6,-62])).slice(2)].filter((p,k,l)=>k%4===0&&k<l.length-4),espace([27.7,-63]),espace([27.2,-70]),espace([24,-77.5]),R(s-8.5,-21),R(s-3,-15),R(s-.3,-9.5),R(s,-4),R(s,4.9)],0,2)}}
/* la voie est-elle libre ? on attend, et si ça dure on passe quand même */
/* la chargeuse et les toupies partagent le même passage : chacun son tour */
const chLibre=()=>!VIE.ben||!VIE.ben.l||VIE.ben.l==='pause'||V===charg;
function gene2(D,E,r,dt){const c=Math.cos(E.cap),s=Math.sin(E.cap),P=(r?[-4.2,-6,-8]:[8,10.5,13]).map(q=>[E.x+c*q,E.z+s*q]);if(gene(P)||(VIE.der||[]).some(o=>o[3]!==E&&P.some(p=>ecart(o[0],o[1],...p)<o[2]+1.2)&&((D.pc=o[3]===charg&&V!==charg&&(D.at_=(D.at_||0)+dt)<45),1))){D.bl=D.pc?Math.min(D.bl||0,8):(D.bl||0)+dt;if(D.bl<9)return true;if(D.bl>13)D.bl=0}else{D.bl=Math.max(0,(D.bl||0)-dt*.5);D.at_=0;D.pc=0}return false}
const toupieJoueur=()=>V&&V.beton&&V.t!=='pompe'&&G.libre&&!G.sh&&G.q<voulu(V)-.05&&!G.ch,coneJoueur=()=>!!FILM||V&&V.beton&&(G.ch||toupieJoueur()&&ecart(V.x,V.z,TREMIE[0],TREMIE[1])<85)||LIV&&LIV.e==='attend'&&!LIV.c.mat;
/* quelqu'un charge déjà : le joueur patiente un peu avant de se mettre en place */
function fileCone(dt=0){const D=CHAUF.find(D=>D.e==='recule'||D.e==='charge'||D.e==='part'&&ecart(D.T.x,D.T.z,TREMIE[0],TREMIE[1])<24);if(!D){fileCone.t=0;return false}if(!G.det&&ecart(V.x,V.z,...PARC('toupie'))<12){fileCone.t=0;envole(D);return false}fileCone.t=(fileCone.t||0)+dt;if(fileCone.t>20){envole(D);return false}return true}
function envole(D){D.e='livre';D.t=60;D.T.g.visible=false;D.T.x=1e5}
function creeChauf(){CAMP.forEach((n,i)=>{const T=equipe(engin('toupie'),'toupie'),p=perso(['luc','francois','thomas'][i]||'ouvrier');p.cli=1;GENS.push(p);T.sd=0;CHAUF.push({i,n,T,p,nom:NOMCH[i],e:'repos',t:0,at:0,co:i})});placeChauf()}
/* au départ, chacun est à un moment différent de sa journée */
function placeChauf(){coins();PARTIS.length=0;CHAUF.forEach((D,i)=>{D.site=0;D.S=D.S||null;poseE(D.T,baie(D.n));Object.assign(D,{e:'repos',t:[-4,-60,0][i],at:4+3*i,W:null,k:0,bl:0});[D.p.x,D.p.z]=COINS[D.co=i];D.p.g.visible=true});const [,B,C]=CHAUF;poseToupie(B.T);Object.assign(B,{e:'charge',ph:'pese',t:0,k:0});B.p.g.visible=false;envole(C);C.t=FILM?0:18;C.p.g.visible=false}
function aPiedVers(D,q){D.W=parCour([D.p.x,D.p.z],q);D.W=D.W.filter((_,k)=>k%2===0);D.W.push(q);D.p.i=0}
/* le trajet commence exactement où se trouve le camion, puis rejoint sa voie */
function depuis(E,P){const c=Math.cos(E.cap),s=Math.sin(E.cap),i=Math.max(1,P.findIndex(p=>(p[0]-E.x)*c+(p[1]-E.z)*s>9));E.sd=6;return trajet([[E.x-6*c,E.z-6*s],[E.x,E.z],[E.x+4*c,E.z+4*s],...P.slice(i)])}
/* de la centrale à la sortie : par la bascule, à bonne distance de la chargeuse garée, puis le chemin d'accès */
function versSortie(E){const B=d=>[BASC[0]+Math.cos(BQ)*d,BASC[1]+Math.sin(BQ)*d],P=droite(lisse(trajetDe(E,cible(cmd('garage')))),1.1),i=P.findIndex(p=>p[1]>-2.6&&p[0]<46);return depuis(E,i<0?P:lisse([espace([13.5,-47.2]),espace([17,-45]),B(-11),B(-6),B(0),B(6),B(11),espace([41.5,-20]),espace([45,-16.4]),[49.6,-13],[51,-8.5],[50.4,-4.6],[47.8,-1.6],...P.slice(i)]))}
const loc=(E,a,b)=>[E.x+Math.cos(E.cap)*a-Math.sin(E.cap)*b,E.z+Math.sin(E.cap)*a+Math.cos(E.cap)*b];
function chauffeurs(dt){if(!CHAUF.length)creeChauf();if(FILM&&!CEN.f){CEN.f=1;placeChauf()}else if(!FILM)CEN.f=0;const jo=coneJoueur(),occ=CHAUF.some(D=>/^(va|recule|charge|monte|sort)$/.test(D.e));for(const h of HAN.P)h.ext=0;
  for(const D of CHAUF){if(D.site||D.p.sal)continue;const E=D.T,p=D.p,h=HAN.P[D.n],s=PORTE_(D.n);D.t+=dt;const dv=ecart(V.x,V.z,E.x,E.z),go=(r,vm)=>{if(gene2(D,E,r.r,dt))vm=0;return rail(E,r,dt,vm)},pas_=e=>{D.e=e;D.t=0;D.bl=0;E.v=0;E.sd=0};if(!D.S&&!/repos|livre|charge/.test(D.e)||D.e==='repos'&&!D.S&&D.t>0)D.S=voies(D.n);
    if(D.e==='repos'){/* il attend une commande, discute, change de place */if(D.W){if(promene(p,D.W,dt,1.4)){D.W=null;D.at=9+12*Math.random();const o=GENS.find(o=>o!==p&&o.g.visible&&ecart(o.x,o.z,p.x,p.z)<4)||CHEF;if(o&&ecart(o.x,o.z,p.x,p.z)<6)p.vi=[o.x,o.z]}}
      else{p.v=0;const vo=ecart(V.x,V.z,p.x,p.z)<4&&V===pieton;p.geste=vo||p.vi?'parle':'';if(vo||p.vi){const q=vo?[V.x,V.z]:p.vi;p.cap+=ang(Math.atan2(q[1]-p.z,q[0]-p.x),p.cap)*Math.min(1,dt*3)}foulee(p,dt);if(vo&&!D.dit&&SALUES.has(p)&&!SAL){D.dit=1;dire(['J\'attends mon bon, et je file livrer.','Ma toupie est au hangar, je repars bientôt.','Ça roule ! Encore deux tournées aujourd\'hui.'][D.i],D.nom,4)}else if(!vo)D.dit=0;D.at-=dt;if(D.at<0&&!vo){p.vi=null;p.geste='';const L=COINS.map((_,k)=>k).filter(k=>!CHAUF.some(o=>o.co===k));D.co=L[Math.floor(Math.random()*L.length)];aPiedVers(D,COINS[D.co])}}
      if(D.t>30&&!occ&&!jo&&!LIV&&!FILM){p.geste='';p.vi=null;const a=loc(E,-9.4,-1.72);aPiedVers(D,a);D.W.push(loc(E,-3,-1.72),loc(E,4.9,-1.72));D.e='monte';D.t=0}}
    else if(D.e==='monte'){if(h&&ecart(p.x,p.z,h.x,h.z)<9)h.ext=1;const dedans_=HAN.R.l(p.x,p.z)[1]>-1.6;if(dedans_&&h.o<.75&&HAN.R.l(p.x,p.z)[1]<.5){p.v=0;foulee(p,dt)}else if(D.mt?joueP(D.mt,dt):promene(p,D.W,dt,1.6)||D.t>70){if(!D.mt&&dv<45&&D.t<=70){D.mt=sceneP(p,E,1);continue}D.mt=null;E.prt&&E.prt.met(0);p.geste='';p.g.visible=false;D.W=null;pas_('demarre');if(dv<60){bip(82,.9,'sawtooth',.05);bip(120,.4,'sawtooth',.04,.2)}}}
    else if(D.e==='demarre'){h.ext=1;if(D.t>2.4&&h.o>.98&&!courPrise(D)&&!CHAUF.some(o=>o!==D&&o.e==='charge'))pas_('sort')}
    else if(D.e==='sort'){h.ext=E.sd<11?1:0;D.bi=(D.bi||0)-dt;if(D.bi<0&&dv<80){D.bi=.85;bip(1020,.3,'square',.014)}if(go(D.S.sort,2.3))pas_('va')}
    else if(D.e==='va'){if(go(D.S.va,E.sd<14?3.4:5)&&!jo&&!CHAUF.some(o=>o!==D&&/recule|charge/.test(o.e)))pas_('recule')}
    else if(D.e==='recule'){D.bi=(D.bi||0)-dt;if(D.bi<0&&dv<80){D.bi=.85;bip(1020,.3,'square',.014)}if(go(D.S.recule,2.6)){pas_('charge');D.k=0;D.ph='pese'}}
    else if(D.e==='charge'){const A=TPS_[D.ph][D.k?1:0];if(FILM){D.ph='vide';D.t=0}else if(D.t>A){D.t=0;if(D.ph==='pese')D.ph='mal';else if(D.ph==='mal')D.ph='vide';else if(D.ph==='vide'){D.k++;D.ph=D.k<3&&!toupieJoueur()?'pese':'rince'}else if(cheminPris(D)||courPrise(D))D.t=A-.6;else{pas_('part');E.T=versSortie(E)}}else if(toupieJoueur()&&D.ph!=='vide'&&D.ph!=='rince'){D.ph='rince';D.t=0}if(D.ph==='vide')E.vb-=dt*.4*Math.random();E.v=0}
    else if(D.e==='part'){const l=ecart(E.x,E.z,20,-30);suivre(E,E.T,dt,gene2(D,E,0,dt)?0:l<75?4.4:11);if(E.sd>420||E.T.L-E.sd<20){if(dv>150||E.T.L-E.sd<2){envole(D);D.t=0}}}
    else if(D.e==='livre'){if(D.t>85+D.i*14&&!FILM&&!LIV&&!entreePrise(D)&&!(VIE.ben&&VIE.ben.e==='charge')&&!courPrise(D)){const Q=D.S||(D.S=voies(D.n));E.sd=0;E.v=6;[E.x,E.z]=Q.entre.T.P[0];if(ecart(V.x,V.z,E.x,E.z)<45){D.t=70;E.x=1e5}else{const q=Q.entre.T.at(3);E.cap=Math.atan2(q[1]-E.z,q[0]-E.x);D.e='rentre';D.bl=0}}}
    else if(D.e==='rentre'){const S_=D.S.entre,r=S_.T.L-E.sd;h.ext=r<27?1:0;let vm=r>S_.T.L*.6?9:r>30?5:r>14?3:1.9;if(r<15&&r>12&&h.o<.98)vm=0;if(go(S_,vm)){pas_('descend')}}
    else if(D.e==='descend'){h.ext=1;if(D.t>1.6){[p.x,p.z]=loc(E,4.9,-1.72);p.cap=E.cap+Math.PI;p.g.visible=true;D.co=[2,3,4][D.i];const o=loc(E,-9.6,-1.72);D.W=[loc(E,-3,-1.72),o,...parCour(o,COINS[D.co]).filter((_,k)=>k%2===0),COINS[D.co]];p.i=0;D.e='pieton';D.t=0}}
    else if(D.e==='pieton'){h.ext=ecart(p.x,p.z,h.x,h.z)<11&&D.W.length-p.i>3?1:0;if(promene(p,D.W,dt,1.4)||D.t>90){D.W=null;D.at=8;pas_('repos');E.v=0}}
    /* affichage et place au sol */
    const b=/^(repos|monte|demarre|descend|pieton)$/.test(D.e);E.g.visible=D.e!=='livre'&&(b?hangarVu():dv<430);E.cuve.rotation.x+=dt*(D.e==='charge'?3:D.e==='repos'?0:1.1);if(E.vb||E.bo){E.vb+=(-E.bo*95-E.vb*7)*dt;E.bo+=E.vb*dt}if(b)p.g.visible=(D.e==='repos'||D.e==='pieton'||D.e==='monte')&&ecart(V.x,V.z,p.x,p.z)<120;
    if(D.e!=='livre')for(const q of [-.9,1.4,3.6,5.5]){const [x,z]=loc(E,q,0);VIE.obs.push([x,z,1.3,E])}if(p.g.visible)VIE.obs.push([p.x,p.z,.3,p])}}
function cacheChauf(){for(const D of CHAUF){if(D.site)continue;D.T.g.visible=false;D.p.g.visible=false}}
/* balise de l'employé à pied : le camion qu'il faut prendre */
function baliseCamion(){const b=BAL[2];if(!b)return;const c=!estClient()&&V===pieton&&!S.du&&MISS()[0];let E=null;if(c&&!FILM)E=c.mat?null:S.met==='pompe'?FLO[pompeDe(c)]:FLO.toupie&&(FLO.toupie.q||0)>=Math.min(c.v,FLO.toupie.legal)-.35?FLO.toupie:FLO.pumi&&(FLO.pumi.q||0)>=c.v-.35?FLO.pumi:FLO.toupie;if(c&&c.mat&&!FILM)E=FLO[camPour(c.t)];b.visible=!!E;b.k=E?true:null;if(!E)return;const q=enBaie(E.x,E.z),p=q&&q[1]>1?HAN.R.p(PORTE_(q[0]),-1.6):loc(E,5,-2);b.position.set(p[0],204.6,p[1])}

/* ---------- Reculer sous la centrale : une vue fixe et dégagée, deux lignes au sol, et le camion reste droit tout seul ---------- */
/* a : distance à la trémie dans l'axe, b : écart de côté */
const repC=(x,z)=>{const c=Math.cos(TREMIE[2]),s=Math.sin(TREMIE[2]),u=x-TREMIE[0],v=z-TREMIE[1];return[u*c+v*s,-u*s+v*c]},locC=(a,b)=>{const c=Math.cos(TREMIE[2]),s=Math.sin(TREMIE[2]);return[TREMIE[0]+a*c-b*s,TREMIE[1]+a*s+b*c]};
function recCentrale(E,y,s){const [a,b]=repC(E.x,E.z);return !G.ch&&(y||s&&G.q<voulu(E)-.05)&&a>-1&&a<17&&Math.abs(b)<4&&Math.abs(ang(E.cap,TREMIE[2]))<.5&&E.v<1.2?1:0}
function alignCentrale(E,main,dt){const [a,b]=repC(E.x,E.z);if(E.v<-.1&&!main){E.br=0;const k=Math.min(1,dt*1.6),p=locC(a,b*(1-k));E.x=p[0];E.z=p[1];E.cap-=ang(E.cap,TREMIE[2])*k}const m=Math.max(.7,Math.min(2.6,a*.35));if(E.v<-m)E.v=-m}
let marqC=null;function vueCentrale(E,p,l){const on=!!G.sc&&E===camion;if(!marqC&&on){const L=new Lot(),y=.07;for(const s of [-1.55,1.55])for(let a=-1;a<15;a+=1.5)L.box(a,y,s,1,.02,.16,'#35c46a');for(const s of [-1,1])L.box(6.4,y,s*1.1,.2,.02,1.05,'#ffc531');marqC=L.fin(new T3.MeshBasicMaterial({vertexColors:true,toneMapped:false}));marqC.position.set(TREMIE[0],sol(TREMIE[0],TREMIE[1]),TREMIE[1]);marqC.rotation.y=-TREMIE[2];scene.add(marqC)}if(marqC)marqC.visible=on;
  if(!on||vueN!==0||op!==null||orbt>temps){vueCentrale.o=0;return false}if(!vueCentrale.o){vueCentrale.o=1;cpi=true}const t=innerWidth<innerHeight,y=E.g.position.y,q=locC(t?33:25,t?13:12),c=locC(t?8:7.5,t?.6:0);p.set(q[0],y+(t?14:10),q[1]);l.set(c[0],y+(t?1.5:1.8),c[1]);return true}
