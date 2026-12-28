'use strict';
/* Tout le monde fait attention : à pied, on s'arrête et on s'écarte devant un engin ; au volant, on ralentit et on laisse passer. */
const GABV=E=>E.t==='cli'?[(E.arx||0)-1,(E.avx||2.8)+1,1]:GAB[E.t]||GAB.chargeuse;
/* les engins qui bougent (ou qui voudraient avancer), vus dans leur sens de marche */
function mobiles(){const L=[],aj=(E,x,z,cap,a,d,w,v)=>{if(Math.abs(v)>.3)L.push({E,x,z,c:Math.cos(cap),s:Math.sin(cap),a,d,w,v})};
  if(V&&V!==pieton&&!FILM&&!V.cou){const [a,d,w]=GABV(V),k=(V.kx||0)>temps;let v=V.v;if(Math.abs(v)<1.4)v=T.frein&&v<.3?-1.4:T.gaz||k?1.4:v;if(k&&v>0)v=Math.max(v,3.4);V.rq?aj(V,V.tx,V.tz,V.tc,-2.6,11.6,1.3,v):aj(V,V.x,V.z,V.cap,a,d,w,v)}
  const n=E=>{const [a,d,w]=GABV(E),q=Math.max(E.v||0,E.arr>temps?1.6:0);aj(E,E.x,E.z,E.cap,a,d,w,(E.sg||1)*q)};
  for(const D of CHAUF)if(D.e!=='livre'&&!D.site&&D.T!==V)n(D.T);const W=VIE;if(W.cli&&W.cli.v&&W.cli.e!=='loin')n(W.cli.v);if(W.ben&&W.ben.v&&W.ben.e!=='loin'){n(W.ben.v);if(W.ben.l!=='pause'&&V!==charg)n(charg)}
  const S=W.semi;if(S&&S.e!=='loin')aj(S,S.tx,S.tz,S.tc,-2.6,11.6,1.3,(S.e==='recule'?-1:1)*Math.max(S.v,S.arr>temps?1.6:0));return L}
/* ce point est-il sur le passage d'un engin ? m : marge de côté, plus : temps d'anticipation */
function menace(M,x,z,m,plus){let b=null;for(const o of M){const X=x-o.x,Z=z-o.z,u=X*o.c+Z*o.s,w=-X*o.s+Z*o.c,l=o.d-o.a,f=o.v>0?u-o.d:o.a-u;if(Math.abs(w)<o.w+m&&f>-l-.2&&f<2.2+Math.abs(o.v)*plus&&(!b||f<b.f))b={o,f,w}}return b}
const PEAU=e=>e&&e.g.visible&&!e.sal&&e.te!==2&&e.te!==3&&!dansBureau(e.x,e.z);
function prudence(dt){if(!CLAIR)clairiere();const M=mobiles(),L=GENS.concat(CHEF?[CHEF]:[]);let frole=0;for(const e of L){if(!PEAU(e)||!M.length){e.dg=0;e.dw=0;continue}
    const m=menace(M,e.x,e.z,.8,2);
    if(m){const o=m.o,s0=m.w>=0?1:-1,v=Math.abs(o.v)>4?3.4:2.3,va=s=>[e.x-o.s*s*v*dt,e.z+o.c*s*v*dt],libre_=s=>clair(e.x-o.s*s*.7,e.z+o.c*s*.7)>.35;let s=e.ds&&e.do===o?e.ds:s0;if(!libre_(s)&&m.f>1.5&&libre_(-s))s=-s;
      if(e.do!==o)e.do=o;e.ds=s;e.dg=2;e.dp=.9;e.att=Math.min(e.att??0,.6);if(libre_(s)){[e.x,e.z]=va(s);e.v=v;e.cap+=ang(Math.atan2(o.c*s,-o.s*s),e.cap)*Math.min(1,dt*10)}else e.v=0;e.geste='';e.fz=1;foulee(e,dt);e.fz=0;if(o.E===V&&m.f<3&&Math.abs(V.v)>3.4)frole=1;continue}
    const c=Math.cos(e.cap),s=Math.sin(e.cap),n=e.v>.2||e.dg===1?menace(M,e.x+c*.8,e.z+s*.8,.9,2.6)||menace(M,e.x+c*1.7,e.z+s*1.7,.9,2.6):null;
    if(e.dp>0)e.dp-=dt;if((n||e.dp>0)&&(e.dw=(e.dw||0)+dt)<14){e.dg=1;const o=n?n.o:e.do;if(o){if(e.dp>0)e.cap+=ang(Math.atan2(o.z-e.z,o.x-e.x),e.cap)*Math.min(1,dt*3);regarde(e,o.x,o.z,dt)}}else{e.dg=0;e.ds=0;e.do=null;if(!n)e.dw=0}}
  if(frole&&temps-(prudence.t??-99)>22&&!(sousTitre.t>0)){prudence.t=temps;dire(['Oh, doucement ! Il y a du monde ici.','Attention, regarde devant toi !','Lève le pied dans la cour !'][Math.floor(Math.random()*3)],'Un collègue',3)}}
/* un véhicule de la centrale regarde devant lui (ou derrière s'il recule) : au pas près de vous, arrêt si vous êtes sur son passage */
function prudent(E,vm,sg=1,f=null){E.sg=sg;if(FILM||E===V||!V)return vm;const [a,d,w]=f?f.g:GABV(E),x=f?f.x:E.x,z=f?f.z:E.z,cap=f?f.cap:E.cap,c=Math.cos(cap)*sg,s=Math.sin(cap)*sg,F=sg>0?d:-a;let v0=vm,vi=0,ge=0;
  const voit=(X,Z,r,q)=>{const u=(X-x)*c+(Z-z)*s-F,l=Math.abs(-(X-x)*s+(Z-z)*c);if(u<-1.2||u>24)return;if(l<w+r+(q?.55:.22)){const k=Math.max(0,(u-2.4)*.5);if(k<vm)vm=k;if(k<.5)q?vi=1:ge=1}else if(q!==2&&l<w+3.6&&u<13)vm=Math.min(vm,l<w+1.2?1.5:2.4)};
  if(V===pieton){if(!dansBureau(V.x,V.z))voit(V.x,V.z,.35,1)}else if((E.pa||0)<temps&&GEL<5)for(const o of ronds(V))voit(o[0],o[1],o[2],2);
  for(const e of GENS)if(PEAU(e)&&ecart(e.x,e.z,x,z)<34)voit(e.x,e.z,.3,0);if(PEAU(CHEF))voit(CHEF.x,CHEF.z,.3,0);
  if(ge)E.arr=temps+.6;/* quelqu'un est devant : il comprend qu'il faut s'écarter */
  if(vi&&v0>.5){E.tb=E.tb||temps;const t=temps-E.tb;if(V!==pieton&&t>16){E.pa=temps+7;E.tb=0}else if(V===pieton&&t>5&&temps-(E.kl||-99)>9){E.kl=temps;if(ecart(V.x,V.z,x,z)<30){bip(415,.22,'square',.03);bip(415,.3,'square',.03,.3)}}}else E.tb=0;return vm}
/* sur la route : les voitures ralentissent de loin, laissent de la place, et vous laissent passer au carrefour */
function prudentRoute(c,vm,re,r){if(!V)return vm;const p=V===pieton,co=Math.cos(c.cap),si=Math.sin(c.cap),d=ecart(V.x,V.z,c.x,c.z);if(d>60)return vm;for(const o of p?[[V.x,V.z]]:ronds(V)){const a=o[0]-c.x,b=o[1]-c.z,l=a*co+b*si,w=Math.abs(-a*si+b*co);if(l<0||l>45)continue;if(w<(p?2.5:2.3))vm=Math.min(vm,Math.max(0,p?(l-7)*.45:(l-7.5)*.6));else if(p&&w<8&&l<32)vm=Math.min(vm,4.5);else if(!p&&w<5.5&&l<38)vm=Math.min(vm,Math.cos(V.cap-c.cap)<0?8:9)}
  if(!p&&re<30&&Math.abs(V.v)>1&&Math.cos(V.cap-c.cap)<.6){const n=c.d>0?r.P[r.P.length-1]:r.P[0],q=ecart(V.x,V.z,n.x,n.z),va=(n.x-V.x)*Math.cos(V.cap)+(n.z-V.z)*Math.sin(V.cap)>-4;if(q<32&&va&&(c.ce=(c.ce||0)+.03)<8)vm=Math.min(vm,Math.max(0,(re-8)*.5))}else c.ce=0;
  if(vm<.6&&p&&d<14){if((c.b||0)>3&&temps-(c.kl||-99)>8){c.kl=temps;bip(440,.2,'square',.03);bip(440,.28,'square',.03,.28)}}return vm}
