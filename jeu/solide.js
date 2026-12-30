'use strict';
/* Rien ne se traverse : les véhicules se bloquent entre eux, les gens gardent leurs distances et contournent. */
/* place au sol d'un véhicule : un ou deux rectangles (tracteur et remorque) : centre, direction, demi-longueur, demi-largeur */
const _bt=(x,z,cap,a,d,w)=>{const c=Math.cos(cap),s=Math.sin(cap),m=(a+d)/2;return{x:x+c*m,z:z+s*m,c,s,l:(d-a)/2,w}};
function boites(E){const g=E.dim||GABV(E),L=[_bt(E.x,E.z,E.cap,g[0],g[1],g[2])];if(E.tc!==undefined&&E.tx<9e8&&(E.rq||E.TA))L.push(_bt(E.tx,E.tz,E.tc,-2.6,E.TA?10.4:7.4,1.25));return L}
/* recouvrement de deux rectangles : 0 si libre, sinon profondeur et sens pour ressortir */
function recouvre(A,B){const X=B.x-A.x,Z=B.z-A.z;if(X*X+Z*Z>(A.l+A.w+B.l+B.w)**2)return null;let m=1e9,nx=0,nz=0;const k=Math.abs(A.c*B.c+A.s*B.s),q=Math.abs(A.c*B.s-A.s*B.c);for(const [x,z,r] of [[A.c,A.s,A.l+B.l*k+B.w*q],[-A.s,A.c,A.w+B.l*q+B.w*k],[B.c,B.s,B.l+A.l*k+A.w*q],[-B.s,B.c,B.w+A.l*q+A.w*k]]){const d=X*x+Z*z,p=r-Math.abs(d);if(p<=0)return null;if(p<m){m=p;const s=d>0?-1:1;nx=x*s;nz=z*s}}return{p:m,nx,nz}}
/* tous les véhicules présents, sauf un camion couché et sa dépanneuse */
function corps(){const L=[],aj=E=>{if(E&&!E.cou&&!L.includes(E)&&Math.abs(E.x)<9e4)L.push(E)};if(FLO.auto)for(const k in FLO)if(!FLO[k].abs)aj(FLO[k]);if(camion&&camion.g.parent)aj(camion);if(typeof charg!=='undefined'&&charg&&charg.g.parent)aj(charg);
  for(const D of CHAUF)if(D.e!=='livre')aj(D.T);const W=VIE;if(W.on){if(W.cli&&W.cli.v&&W.cli.e!=='loin')aj(W.cli.v);if(W.ben&&W.ben.v&&W.ben.e!=='loin')aj(W.ben.v);if(W.semi&&W.semi.e!=='loin'){W.semi.dim=[-.9,5.4,1.25];aj(W.semi)}}
  for(let i=0;i<VO.length;i++){const c=VO[i];if(c.e>=0){c.dim=c.dim||(S=>[-S.L/2,S.L/2,S.W])(VEH[TYP[i]]);aj(c)}}GAR.forEach((c,i)=>{if(c.on){c.dim=c.dim||(S=>[-S.L/2,S.L/2,S.W])(VEH[flotte.T[TYP.length+i]]);aj(c)}});return L}
/* la chargeuse a le droit de passer son godet au-dessus de la benne qu'elle remplit */
const benneE=E=>E.ben||VIE.ben&&VIE.ben.v===E;
function choque(E,o){let A=boites(E),B=boites(o),b=null;if(E===charg&&benneE(o))A=[_bt(E.x,E.z,E.cap,-2.4,2.1,1.25)];if(o===charg&&benneE(E))B=[_bt(o.x,o.z,o.cap,-2.4,2.1,1.25)];for(const a of A)for(const c of B){const r=recouvre(a,c);if(r&&(!b||r.p>b.p))b=r}return b}
/* ---------- Chacun son tour : un seul engin de la centrale à la fois sur le chemin d'accès, un seul qui manœuvre dans la cour ---------- */
/* le carrefour du quai : quand le semi arrive et tourne, les voitures le laissent passer */
const JCT=()=>route(LIEU.depot.acces).b,semiTourne=()=>{const s=VIE.semi;return s&&VIE.on&&s.e==='arrive'&&ecart(s.tx,s.tz,...N[JCT()])<48&&!(s.tx>-46&&s.s>40)};
const enCour=E=>E.x>1&&E.z<-6&&!(E.x<16&&E.z>-22);
function cheminPris(q){const W=VIE,c=W.cli,b=W.ben,s=W.semi;if(s&&s!==q&&s.e!=='loin'&&!(s.e==='part'&&s.x>58))return true;if(c&&c.v&&c!==q&&(c.e==='arrive'&&!enCour(c.v)||c.e==='recule'||c.e==='part'))return true;if(b&&b.v&&b!==q&&(b.e==='entre'||b.e==='part'))return true;return CHAUF.some(D=>D!==q&&!D.site&&(D.e==='rentre'&&(D.T.z>-50||D.T.x<-20)||D.e==='part'&&ecart(D.T.x,D.T.z,0,-20)<100))}
/* pour entrer, il faut aussi que le carrefour du quai soit dégagé */
const entreePrise=q=>cheminPris(q)||VO.some(c=>c.e>=0&&ecart(c.x,c.z,...N[JCT()])<19);
function courPrise(q){const b=VIE.ben;if(b&&b.v&&b!==q&&(/^(entre|tare|va|recule|sort|plein)$/.test(b.e)||b.e==='part'&&enCour(b.v)))return true;if(b&&b.l&&b.l!=='pause'&&q!==charg)return true;return CHAUF.some(D=>D!==q&&!D.site&&(/^(sort|va|recule|rentre)$/.test(D.e)||D.e==='part'&&enCour(D.T)))}
let CORPS=[];
const horsVue=E=>{const d=ecart(E.x,E.z,cam.position.x,cam.position.z);return d>170||d>14&&(E.x-cam.position.x)*Math.cos(cc+orb)+(E.z-cam.position.z)*Math.sin(cc+orb)<-6};
/* ce déplacement fait-il entrer le véhicule dans un autre ? */
const POSE=['x','z','cap','sd','s','tx','tz','tc'];
function refuse(E,av){let r=false;const now={};for(const o of CORPS){if(o===E||o===V&&E.trav>temps||Math.abs(o.x-E.x)>26||Math.abs(o.z-E.z)>26)continue;const c=choque(E,o);if(!c||c.p<.03)continue;for(const k of POSE){now[k]=E[k];E[k]=av[k]}const a=choque(E,o);for(const k of POSE)E[k]=now[k];if(c.p>(a?a.p:0)+1e-4){r=o;break}}return r}
const garde_=E=>{const o={};for(const k of POSE)o[k]=E[k];return o};
/* véhicules de la centrale : s'ils entreraient dans un autre, ils restent où ils étaient et attendent */
function arretsV(dt){CORPS=corps();for(const E of CORPS){const a=E.so;if(E===V){/* pendant l'arrivée filmée, rien ne le retient */if(!FILM)pousseV(E);E.so=garde_(E);continue}if(E.e>=0||E.on!==undefined&&E.dim)continue;
    if(a&&(a.x!==E.x||a.z!==E.z)&&ecart(a.x,a.z,E.x,E.z)<1.5&&!((E.sd??0)<(a.sd??0)-.001)&&!(E.TA&&E.T!==a.T)){const o=refuse(E,a);if(o&&!((E.blq||0)>22&&horsVue(E)&&horsVue(o))){E.blq=(E.blq||0)+dt;E.qui=o;for(const k of POSE)E[k]=a[k];E.v=0;if(E.TA)E.pose(E.T,E.s);else assise(E)}else E.blq=Math.max(0,(E.blq||0)-dt*(o?0:2))}
    E.so=garde_(E);E.so.T=E.T}}
/* le véhicule que l'on conduit : il bute et glisse le long de l'autre */
function pousseV(E){for(let k=0;k<3;k++){let n=0;for(const o of CORPS){if(o===E||o.trav>temps)continue;const c=choque(E,o);if(!c||c.p<.02)continue;const p=Math.min(c.p-.01,.6);E.x+=c.nx*p;E.z+=c.nz*p;if(E.tx<9e8&&E.rq){E.tx+=c.nx*p;E.tz+=c.nz*p}n=1;const f=(Math.cos(E.cap)*c.nx+Math.sin(E.cap)*c.nz)*Math.sign(E.v||1);if(f<-.35)E.v*=.3}if(!n)break;assise(E)}}
/* ---------- Les gens ---------- */
const RP=.31;const gensLa=()=>{const L=GENS.filter(e=>e.g.visible);for(const e of [CHEF,SEC,pieton])if(e&&e.g.visible&&!L.includes(e))L.push(e);return L};
/* fixes : ceux qui sont à leur poste, et vous (ce sont les autres qui vous contournent) */
const poste=e=>e===SEC||e.te===3||e===pieton&&V===pieton||e.sal;
function ecarte(e,x,z){if(Math.abs(x)+Math.abs(z)<1e-6)return;if(!dansBureau(e.x,e.z)&&CLAIR&&clair(e.x+x*3,e.z+z*3)<.2&&clair(e.x,e.z)>clair(e.x+x*3,e.z+z*3))return;e.x+=x;e.z+=z;e.g.position.x=e.x;e.g.position.z=e.z}
function foule(dt){const L=gensLa(),P=pieton;for(let n=0;n<2;n++)for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],X=b.x-a.x,Z=b.z-a.z;if(Math.abs(X)>1.6||Math.abs(Z)>1.6||a.sal&&b.sal||SAL&&(a===SAL.e||b===SAL.e)&&(a===P||b===P))continue;const d=Math.hypot(X,Z)||.001,nx=X/d,nz=Z/d;
    /* on se croise : chacun fait un pas sur sa droite, avant de se toucher */
    if(!n&&d<1.35)for(const [e,s] of [[a,1],[b,-1]])if((e.v||0)>.25&&!poste(e)){const u=(Math.cos(e.cap)*nx+Math.sin(e.cap)*nz)*s;if(u>.45){const k=.95*dt*Math.min(1,(1.35-d)*2.5);ecarte(e,-Math.sin(e.cap)*k,Math.cos(e.cap)*k)}}
    const m=2*RP-d;if(m<=0)continue;const fa=poste(a),fb=poste(b);if(fa&&fb){if(a===P||b===P){const s=a===P?-1:1;ecarte(P,nx*m*s,nz*m*s)}continue}const wa=fa?0:fb?1:(a.v||0)>.2===(b.v||0)>.2?.5:(a.v||0)>.2?1:0;ecarte(a,-nx*m*wa,-nz*m*wa);ecarte(b,nx*m*(1-wa),nz*m*(1-wa))}
  /* personne ne traverse un véhicule */
  for(const e of L){if(e===SEC||e.te===3||dansBureau(e.x,e.z))continue;for(const E of CORPS){if(Math.abs(E.x-e.x)>13||Math.abs(E.z-e.z)>13)continue;for(const b of boites(E)){const X=e.x-b.x,Z=e.z-b.z,u=X*b.c+Z*b.s,w=-X*b.s+Z*b.c,pu=b.l+.26-Math.abs(u),pw=b.w+.26-Math.abs(w);if(pu<=0||pw<=0)continue;let du=0,dw=0;if(pw<pu)dw=(w>=0?1:-1)*pw;else du=(u>=0?1:-1)*pu;/* il longe la carrosserie plutôt que d'y buter */if(e!==P&&(e.v||0)>.2)if(dw)du=(Math.cos(e.cap)*b.c+Math.sin(e.cap)*b.s>=0?1:-1)*.7*dt;else dw=(w>=0?1:-1)*1.1*dt;const k=e===P?1:Math.min(1,.12/Math.hypot(du,dw)+dt*6);e.x+=(b.c*du-b.s*dw)*k;e.z+=(b.s*du+b.c*dw)*k;e.g.position.x=e.x;e.g.position.z=e.z}}}}
/* ---------- Personne ne reste coincé ---------- */
/* si l'on est arrêté face à quelqu'un : d'abord il manœuvre au pas, puis, s'il n'y a vraiment pas la place, il passe quand même */
let GEL=0;function gele(dt){const E=V;if(!E||E===pieton||E===charg||FILM||G.pause||G.ch||G.sh||G.acc||LAV||PA&&!PA.o.mini||!T.gaz||E.cou||toupieJoueur()&&ecart(E.x,E.z,TREMIE[0],TREMIE[1])<26&&CHAUF.some(D=>D.e==='recule'||D.e==='charge')&&!(gele.b>40)){gele.b=T.gaz&&!G.ch?(gele.b||0)+dt:0;GEL=0;return}/* on juge au déplacement réel : les roues peuvent tourner contre un mur */if(gele.E!==E||ecart(E.x,E.z,gele.x,gele.z)>1.6){Object.assign(gele,{E,x:E.x,z:E.z,s:0,r:0});if(Math.abs(E.v)>.9){gele.b=0;GEL=Math.max(0,GEL-1.5);return}}gele.s+=dt;if(Math.abs(E.v)>.9&&gele.s<4)return;
  /* du mauvais côté d'un mur dans la cour : nouveau trajet, puis on est ramené doucement dessus */
  if(gele.s>6&&!gele.r&&(dansCour(E.x,E.z)||GEL>20)&&CHEM.length){gele.r=1;chemin(E.x,E.z,GBUT())}if(gele.s>13&&CHEM.length&&(dansCour(E.x,E.z)||GEL>20)){const p=CHEM[Math.min(CHEM.length-2,CI+3)],q=CHEM[Math.min(CHEM.length-1,CI+4)];if(p&&q){E.x=p[0];E.z=p[1];E.cap=Math.atan2(q[1]-p[1],q[0]-p[0]);E.v=0;assise(E);cc=E.cap;gele.s=0}}GEL+=dt;
  if(GEL>4&&(gele.t||-99)<temps-20){const s=corps().find(o=>o!==E&&o.v!==undefined&&ecart(o.x,o.z,E.x,E.z)<24&&(o===VIE.semi||CHAUF.some(D=>D.T===o)||VIE.cli&&VIE.cli.v===o||VIE.ben&&VIE.ben.v===o));if(s){gele.t=temps;dit(s===VIE.semi?'Le semi manœuvre, laissez-le finir':'Laissez passer, il manœuvre','',3.5)}}
  if(GEL>13)for(const o of CORPS)if(o!==E&&ecart(o.x,o.z,E.x,E.z)<20&&(!engins().includes(o)||o===charg&&VIE.ben&&VIE.ben.l!=='pause'))o.trav=temps+7}
/* un trajet dans la cour qui contourne aussi les engins garés */
function contourne(a,f,pi,pr_=2.4,av=5){if(!CLAIR)clairiere();const o=CLAIR.slice(),L=engins().filter(e=>e!==V);if(charg&&V!==charg){const p=PLACH();L.push({x:p[0],z:p[1],cap:p[2],t:'chargeuse',cer:charg.cer})}if(VIE.cli&&/descend|va|guichet|revient/.test(VIE.cli.e))L.push(VIE.cli.v);for(const e of L)for(const [x,z,r] of GAB[e.t]?ronds(e):[[e.x-1,e.z,1],[e.x+1,e.z,1]]){if(ecart(x,z,...f)<r+pr_||ecart(x,z,...a)<r+(pi?0:1.2))continue;const n=Math.ceil(r+av);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const X=Math.round(x-CX)+i,Z=Math.round(z-CZ)+j;if(X<0||Z<0||X>=CN||Z>=CN)continue;const d=Math.hypot(CX+X-x,CZ+Z-z)-r;if(d<CLAIR[Z*CN+X])CLAIR[Z*CN+X]=d}}const P=parCour(a,f,pi);CLAIR=o;return P}
function solide(dt){if(!pieton||!dt)return;gele(dt);if(window.sansSolide)return void(CORPS=corps());arretsV(dt);if(!FILM)foule(dt)}
/* contrôle : qui se chevauche en ce moment ? */
function chevauche(){const R=[],C=corps(),n=E=>typeof E.t==='string'?E.t+(CHAUF.find(D=>D.T===E)?'*'+CHAUF.find(D=>D.T===E).e:E===V?'!':'')+(E===(VIE.ben||{}).v?'B'+VIE.ben.e:'')+(E===(VIE.cli||{}).v?'C'+VIE.cli.e:'')+(E===charg&&VIE.ben?'/'+VIE.ben.l:''):E.TA?'semiR':E.e>=0?'VO':'GAR';for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const c=choque(C[i],C[j]);if(c&&c.p>.06)R.push([n(C[i])+' x '+n(C[j]),c.p])}
  const L=gensLa(),m=e=>e===pieton?'moi':e===CHEF?'JP':e===SEC?'sec':(CHAUF.find(D=>D.p===e)||{}).nom||(e.cli?'client':'ouv'+GENS.indexOf(e));for(let i=0;i<L.length;i++){for(let j=i+1;j<L.length;j++){const d=ecart(L[i].x,L[i].z,L[j].x,L[j].z);if(d<2*RP-.06)R.push([m(L[i])+' = '+m(L[j]),2*RP-d])}if(!dansBureau(L[i].x,L[i].z))for(const E of C)for(const b of boites(E)){const X=L[i].x-b.x,Z=L[i].z-b.z,p=Math.min(b.l+.12-Math.abs(X*b.c+Z*b.s),b.w+.12-Math.abs(-X*b.s+Z*b.c));if(p>0)R.push([m(L[i])+' DANS '+n(E),p])}}return R}
