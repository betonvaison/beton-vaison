'use strict';
/* Le bon véhicule pour le planning du jour, et le lavage de la pompe entre deux chantiers. */
/* ---------- Le véhicule prévu ---------- */
let DERNV=null;/* dernier véhicule conduit : si on descend en route, on peut toujours y remonter */
function permisV(e){if(estClient()||!S.met||e===vehiculeP()||e.sale)return true;const c=MISS()[0];if(e===charg)return S.met==='charge'||!!clientBen()||!!(c&&c.mat);
  if(e===DERNV&&(e.t==='auto'?ecart(e.x,e.z,...GARE.auto)>9:!dansCour(e.x,e.z)))return true;if(e.t==='auto')return!c&&!besoinPlan()&&!S.du&&!planFini();if(!c)return false;return c.mat?e.t===camPour(c.t)||!!e.ben&&(e.q||0)>.3:e.t===camMission(c)}
function mauvaisV(e){const c=MISS()[0],q=NOMV[e.t],v=c?camMission(c):S.met==='charge'?'chargeuse':null;let t;
  if(e===charg)t='Personne n\'attend à la chargeuse pour le moment. Ton travail du jour, c\'est '+(v?NOMV[v]:'ton planning')+'.';
  else if(!v)t=S.du||planFini()?'Va d\'abord voir Jean-Philippe, devant le bureau.':'Passe d\'abord au bureau : la secrétaire te donne ton planning, et le véhicule qui va avec.';
  else t=`Ce n'est pas le véhicule prévu sur ton planning du jour. Avec ${q}, tu ne pourras pas bien faire ton travail : prends ${NOMV[v]}.`;
  bip(220,.16,'triangle',.12);dire(t,'Thomas',7)}
/* ---------- Le lavage de la pompe ---------- */
const LAVP=()=>LAVP.l||(LAVP.l={n:'Aire de lavage',cour:1,p:[57.5,-29],r:6});
let LAV=null,_lv=null;
/* l'aire de lavage : une dalle, un regard, une borne d'eau et son tuyau */
function aireLavage(){const t=toile(1024,384,x=>{x.fillStyle='#8f918d';x.fillRect(0,0,1024,384);for(let i=0;i<420;i++){x.fillStyle=`rgba(${i%2?'60,64,66':'205,206,200'},${.03+.07*hz(i)})`;x.beginPath();x.ellipse(1024*hz(i+.2),384*hz(i+.6),10+50*hz(i+.4),6+22*hz(i+.8),0,0,7);x.fill()}x.fillStyle='#3a3f41';x.fillRect(494,20,36,344);x.fillStyle='#6d7375';for(let i=0;i<30;i++)x.fillRect(498,26+i*11.4,28,5);x.strokeStyle='#e9e9e2';x.lineWidth=9;x.strokeRect(12,12,1000,360);x.fillStyle='#e9e9e2';x.font='700 74px Arial';x.textAlign='center';x.fillText('LAVAGE',250,220);x.fillText('LAVAGE',774,220)}),[a,b]=LAVP().p,
  m=new T3.Mesh(new T3.PlaneGeometry(13,4.9),new T3.MeshStandardMaterial({map:t,roughness:.55,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));m.rotation.set(-Math.PI/2,0,Math.PI/2);m.position.set(a,sol(a,b)+.05,b);m.receiveShadow=true;scene.add(m);
  const L=new Lot(),X=a+3.4,Z=b+3,y=sol(X,Z);L.box(X,y,Z,.34,1.25,.34,'#1c5fa8').box(X,y+1.25,Z,.42,.08,.42,'#e8ebec').box(X-.2,y+.8,Z,.12,.06,.06,'#c9ced0');for(let i=0;i<14;i++){const u=i/14*6.283,v=(i+1)/14*6.283;L.poutre([X-.24,y+.62+.26*Math.cos(u),Z+.26*Math.sin(u)],[X-.24,y+.62+.26*Math.cos(v),Z+.26*Math.sin(v)],.05,'#2f8f4e')}const g=L.fin(MATN);g.castShadow=true;scene.add(g);obst(X,Z,.4)}
/* le béton qui reste collé dans le bac, derrière */
function saleV(E,k){if(!E.sa&&k<=0)return;if(!E.sa){const g=E.sa=new T3.Group(),m=new T3.MeshLambertMaterial({color:'#9a9d99'}),pp=E.t==='pompe';for(let i=0;i<(pp?26:14);i++){const o=new T3.Mesh(new T3.SphereGeometry(1,8,6),m),r=.07+.11*hz(i*3.7);o.scale.set(r,r*.45,r*1.2);o.r0=o.scale.clone();if(pp){const bo=i%3===0;o.position.set(bo?-2.82:-2.72+1.0*hz(i+.3),bo?1.45+.5*hz(i+.9):1.86+.08*hz(i+.5),-1.08+2.16*hz(i+.7))}else o.position.set(-2.15+.5*hz(i+.3),1.35+.75*hz(i+.9),-.42+.84*hz(i+.7));o.castShadow=true;g.add(o)}E.c.add(g)}
  E.sa.visible=k>.02;E.sa.children.forEach((o,i)=>{const n=E.sa.children.length,q=lim(k*n-i,0,1);o.visible=q>0;o.scale.copy(o.r0).multiplyScalar(Math.max(.01,q))})}
const nomPompe=E=>E.t==='pumi'?'Le Pumi':'La pompe';
/* fin de chantier : laver ici et filer au suivant, ou rentrer laver à la centrale */
function laveChoix(dt,fin){const E=V;G.fige=1;if(LAV)return lave(dt);E.sale=1;saleV(E,1);const s=resteP()[1];tache(`${nomPompe(E)} est à laver`,'Les tuyaux et le bac à béton');
  if(!G.lvd){G.lvd=1;$('stt').style.marginBottom='66px';dire(`Avant ${s?'le prochain chantier':'de ranger'}, il faut rincer les tuyaux et le bac. Tu laves ici, ou à la centrale ?`,'Thomas',7)}
  panneau({mini:1,k:'lvc',s:[['Laver ici','v',()=>lanceLave(E,fin)],['Laver à la centrale','',()=>{$('stt').style.marginBottom='';panneau(null);G.fige=0;fin();dit('Direction l\'aire de lavage de la centrale','',3)}]]})}
function lanceLave(E,fin){$('stt').style.marginBottom='';LAV={E,k:1,b:0,fin,t:0,auto:0};T.act=0;E.v=0;const P=pieton,[x,z]=loc(E,-4.15,E.t==='pompe'?.75:1.15);P.x=x;P.z=z;P.v=0;P.g.visible=true;cpi=true;panneau(null)}
function finLave(){const L=LAV;if(!L)return;LAV=null;if(_lv)_lv.visible=false;pieton.geste='';pieton.vk=0;if(V!==pieton)pieton.g.visible=false;T.act=0;panneau(null);G.fige=0;cpi=true}
function lave(dt){const L=LAV,E=L.E,P=pieton;if(V!==E||E.cou)return finLave();G.fige=1;E.v=0;L.t+=dt;const on=(T.act||L.auto)&&L.t>.5,h=loc(E,E.t==='pompe'?-2.3:-2.1,0),y=E.g.position.y;
  P.g.visible=true;P.v=0;P.cap=Math.atan2(h[1]-P.z,h[0]-P.x);foulee(P,dt);P.g.position.y=sol(P.x,P.z)+.02;const bal=Math.sin(temps*2.2);P.geste='atteint';P.vk=1;P.vi=[P.x+(h[0]-P.x)*.42,y+1.22+.05*bal,P.z+(h[1]-P.z)*.42];
  if(on){L.b=Math.min(1,L.b+dt/(L.auto?7:5.5));if((L.s=(L.s||0)-dt)<0){L.s=.12;bruitEau()}}
  if(L.k===1){saleV(E,1-L.b);tache('Rincez le bac à béton','Gardez le bouton appuyé');if(on){/* jet d'eau, de la lance jusque dans le bac */const a=P.vi,lz=E.t==='pompe'?bal*1.0:bal*.35,c=loc(E,E.t==='pompe'?-2.3:-2.05,lz),T_v=.3,ty=y+(E.t==='pompe'?1.95:1.75);for(let i=0;i<4;i++){const e=()=>(Math.random()-.5)*.5;part(a[0],a[1],a[2],(c[0]-a[0])/T_v+e(),(ty-a[1])/T_v+4.9*T_v+e(),(c[1]-a[2])/T_v+e(),.035,i%2?'#cfe6ef':'#a9cfdd',.32)}if(Math.random()<.6){const q=loc(E,-2.85,lz);part(q[0],y+1.1,q[1],Math.random()*.4-.2,-.5,Math.random()*.4-.2,.05,L.b<.6?'#8f9490':'#b7c6ca',.5)}}
    panneau({k:'lv1',t:'Bac à béton, derrière',q:`${Math.round(L.b*100)} %`,b:L.b,g:'Rincer le bac',s:L.auto?[]:[['Laver tout seul','',()=>{L.auto=1}]]});if(L.b>=1){L.k=2;L.b=0;L.t=0;bip(990,.12);dit('Bac propre. Maintenant les tuyaux','bien',2.4)}return}
  tache('Rincez les tuyaux','L\'eau pousse la balle de mousse jusqu\'au bout');if(on){/* l'eau sort chargée de béton, puis claire */const q=loc(E,-2.95,-.55),c=Math.cos(E.cap),s=Math.sin(E.cap),co=L.b<.35?'#858a86':L.b<.7?'#a4aeae':'#c4dde6';for(let i=0;i<5;i++)part(q[0],y+.95,q[1],-c*(1.8+Math.random())+(Math.random()-.5)*.5,.5+Math.random()*.6,-s*(1.8+Math.random())+(Math.random()-.5)*.5,.055+.03*Math.random(),co,.6);if(Math.random()<.05)flaque(q[0]-c*(1.2+Math.random()),q[1]-s*(1.2+Math.random()),.3+.35*Math.random())}
  if(!_lv){_lv=new T3.Mesh(new T3.SphereGeometry(.11,14,10),new T3.MeshLambertMaterial({color:'#e8792b'}));_lv.castShadow=true;scene.add(_lv)}{const u=lim((L.b-.86)/.14,0,1);_lv.visible=u>0;if(u>0){const q=loc(E,-2.95-1.9*u,-.55),yy=sol(...q);_lv.position.set(q[0],yy+.11+Math.max(0,(y+.85-yy)*(1-u*2.2),.3*Math.sin(Math.max(0,u-.45)*5.7)),q[1])}}
  panneau({k:'lv2',t:'Tuyaux',q:`${Math.round(L.b*100)} %`,b:L.b,g:'Envoyer l\'eau',s:L.auto?[]:[['Laver tout seul','',()=>{L.auto=1}]]});
  if(L.b>=1&&(L.f=(L.f||0)+dt)>.7){E.sale=0;saleV(E,0);const f=L.fin;finLave();bip(780,.12);bip(1040,.2,'sine',.12,.12);dit(`${nomPompe(E)} est propre`,'bien',2.6);f&&f()}}
function bruitEau(){try{bip(1900+Math.random()*900,.12,'sawtooth',.006);bip(300+Math.random()*120,.14,'triangle',.012)}catch(_){}}
/* la vue : derrière, sur le côté, on voit le bac et celui qui lave */
function vueLavage(E,p,l){if(!LAV||LAV.E!==E)return false;const port=innerWidth<innerHeight,a=loc(E,port?-8.2:-7.4,port?-3.6:-4.2),b=loc(E,-2.9,port?.1:.4),y=E.g.position.y;p.set(a[0],Math.max(y+2.9,sol(...a)+1.6),a[1]);l.set(b[0],y+(port?.95:1.1),b[1]);return true}
/* on a quitté le camion ou abandonné la mission : rien ne reste en suspens */
function veilleLave(){if(LAV&&V!==LAV.E)finLave()}
