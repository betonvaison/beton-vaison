"use strict";
/* On se dit bonjour : quand on croise le patron ou un collègue, il s'arrête, salue et serre la main. */
let SAL=null,SALUES=new Map();
const mainFermee=E=>{if(E.tn)return;E.tn=E.role;E.mm[0].geometry=_hp[E.role]||(_hp[E.role]=tenue(E.role,1))};
function saluts(){const P=pieton;if(ARR&&ARR.e<2||SAL||V!==P||FILM||G.pause||G.compt||G.acc||!P.g.visible||G.po)return;
  const L=[[CHEF,'Jean-Philippe'],...CHAUF.map(D=>[D.p,D.nom]),...GENS.filter(e=>!e.cli&&e.te!==3).map(e=>[e,estClient()?'Un employé':'Un collègue'])];
  for(const [e,n] of L){if(!e||!e.g.visible||e.geste==='signe')continue;const d=ecart(P.x,P.z,e.x,e.z),q=SALUES.get(e);if(d>1.75||q!==undefined&&temps-q<420||Math.abs(e.g.position.y-P.g.position.y)>.6)continue;
    if(Math.abs(ang(Math.atan2(e.z-P.z,e.x-P.x),P.cap))>1.7&&d>1.1)continue;const re=q!==undefined;SALUES.set(e,temps);/* le patron est fâché : pas de poignée de main */if(e===CHEF&&S.col&&!estClient())return;
    dire(e===CHEF?estClient()?'Bonjour et bienvenue chez Béton Vaison !':re?'Rebonjour !':'Bonjour ! Content de te voir.':estClient()?'Bonjour ! Bienvenue.':re?'Re-salut !':['Bonjour ! Ça va ?','Salut ! Bien dormi ?','Bonjour ! Bonne journée à toi.'][SALUES.size%3],n,3);
    SAL={e,t:0,main:!P.tn&&!e.outil,o:orb,s:0};e.sal=1;e.v=0;return}}
/* les deux se tournent l'un vers l'autre, se rapprochent d'un pas, se serrent la main, puis chacun reprend sa route */
function serrer(dt){const S=SAL,e=S.e,P=pieton,a=Math.atan2(e.z-P.z,e.x-P.x),d=ecart(P.x,P.z,e.x,e.z),D=.86,fin=S.main?2.5:1.3;S.t+=dt;const t=S.t,k=Math.min(1,dt*7);P.cap+=ang(a,P.cap)*k;e.cap+=ang(a+Math.PI,e.cap)*k;
  P.v=0;let v=lim((d-D)*4,-.8,1.1);if(Math.abs(d-D)<.02)v=0;e.x-=Math.cos(a)*v*dt;e.z-=Math.sin(a)*v*dt;P.v=0;e.v=Math.abs(v)>.15?Math.abs(v):0;
  const q=S.main?doux(.35,.85,t)*(1-doux(fin-.45,fin,t)):0,y=.028*Math.sin((t-.85)*13)*doux(.8,.95,t)*(1-doux(1.75,1.95,t));for(const E of [P,e]){E.sk=q;E.sy=y;E.sd_=Math.max(.8,d);E.geste=S.main?'serre':E===e?'coucou':'';if(S.main){if(q>.6)mainFermee(E);else lache_(E)}regarde(E,E===P?e.x:P.x,E===P?e.z:P.z,dt)}
  if(!S.s)S.s=orb>0?1:-1;if(!S.fixe){orbt=temps+.4;orb+=(S.s*1.05-orb)*Math.min(1,dt*4)}foulee(e,dt);foulee(P,dt);if(t>=fin){for(const E of [P,e]){E.geste='';E.sk=0;if(S.main)lache_(E)}e.sal=0;SAL=null}}
