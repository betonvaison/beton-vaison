'use strict';
/* L'équipe : chacun a son nom, sa taille et sa carrure. Thomas, le fils du patron, conduit aussi et dirige la journée : c'est lui qu'on appelle. */
/* h : taille en mètres ; l : carrure (1 = moyenne) ; v : ventre ; e : épaules */
const CARRURE={chef:{h:1.74,l:1.03,v:.52,e:1.02},thomas:{h:1.72,l:.95,v:0,e:1},luc:{h:1.8,l:1.13,v:.16,e:1.12},francois:{h:1.65,l:1.07,v:.44,e:1.04},lucas:{h:1.68,l:.94,v:0,e:.97}},HREF=1.8;
Object.assign(TENUE,{thomas:{...TENUE.ouvrier},luc:{...TENUE.ouvrier,peau:'#c48a66',poil:'#2b2019'},francois:{...TENUE.ouvrier,peau:'#cd9571',poil:'#4a3a2c'},lucas:{...TENUE.ouvrier,casque:'',peau:'#cb9270',poil:'#38281c'}});for(const r in TENUE)TENUE[r].r=r;
/* la carrure se lit sur le torse : épaules, ventre rond ; la tête garde sa taille */
function sculpte(r){const c=CARRURE[r];return(q,k)=>{if(q[1]>1.02&&q[1]<1.5&&Math.abs(q[2])<.24){const t=doux(1.12,1.3,q[1])*doux(1.52,1.42,q[1]);q[2]*=mix(1,c.e,t)}
  if(c.v&&q[1]>.9&&q[1]<1.36&&Math.abs(q[2])<.21){const b=doux(.9,1.07,q[1])*doux(1.36,1.16,q[1]);q[2]*=1+.32*c.v*b;q[0]*=1+(q[0]>0?.8:.12)*c.v*b}}}
for(const r of ['thomas','luc','francois','lucas']){const f=sculpte(r);TRAIT[r]=(q,k)=>{f(q,k);if(k==='peau'||k==='oeil')traits(q,r);if(k==='peau')sourit(q,.115,1.563,.005)}}
/* la forme du visage : mâchoire, longueur du nez, joues */
const FORME={luc:{ma:.13,nez:.1,jo:.07},francois:{ma:.05,nez:-.05,jo:.09},lucas:{ma:-.06,nez:0,jo:-.05}};
function traits(q,r){const f=FORME[r];if(!f||q[1]<1.485||q[0]<.02)return;const y=q[1],w=Math.abs(q[2]);q[2]*=1+f.ma*doux(1.488,1.51,y)*doux(1.59,1.54,y)*doux(.01,.035,w)+f.jo*doux(1.54,1.57,y)*doux(1.625,1.595,y)*doux(.03,.05,w);if(w<.03)q[0]-=f.nez*Math.max(0,q[0]-.143)*doux(1.578,1.59,y)*doux(1.655,1.63,y)*doux(.03,.018,w)*1.6}
/* taille : tout le corps ; la tête compense la carrure pour ne pas s'élargir */
function tailleH(E,r){const c=CARRURE[r],h=c?c.h/HREF:1,l=c?h*c.l:1;E.th=h;E.tl=l;E.c.scale.set(l,h,l);E.X.tete.scale.set(c?1/c.l:1,1,c?1/c.l:1)}

/* ---------- Appeler Thomas : le client suivant est-il prêt ? ---------- */
const telTh=(l,b)=>`<div class="tel"><div class="tq"><img src="img/thomas.webp" width="60" height="60" alt=""><div><b>Thomas</b><span>Il dirige la journée</span></div></div>${l.map(([q,t])=>`<p class="${q?'moi':'lui'}">${t}</p>`).join('')}</div>${b}`;
/* sa réponse : le plus souvent tout est prêt ; parfois les maçons ont du retard et le rendez-vous est décalé */
function reponseTh(){const t=tacheP();if(!t)return'C\'était le dernier. Bravo ! Rentre tranquillement, mon père t\'attend pour finir la journée.';const P=S.plan,i=P.l.indexOf(t),c=t.id&&cmd(t.id),qui=!c?'Le client':c.mat?'Le client':'Les maçons',pl=qui!=='Le client',re=hT(i)-heureP(),mv=m=>{P.h=(P.h||HPD).slice();P.h[i]=Math.ceil((hT(i)+m)/5)*5;P.i=-1;garde()};
  if(t.tel)return`${pl?'Ils t\'attendent':'Il t\'attend'} toujours à ${hP(i)}. ${consigneTh(c)}`;t.tel=1;garde();
  if(re<25){mv(Math.max(20,35-re));return`Tu es un peu juste. ${pl?'Je les ai prévenus':'Je l\'ai prévenu'}, ${pl?'ils t\'attendent':'il t\'attend'} pour ${hP(i)}. Mais ne traîne pas, et roule prudemment !`}
  if(Math.random()<.3){mv(15+5*Math.floor(Math.random()*4));return pl?`Je viens de les avoir : ils finissent le coffrage. On décale à ${hP(i)}, prends ton temps. ${consigneTh(c)}`:`Il a un peu de retard. On décale à ${hP(i)}, prends ton temps. ${consigneTh(c)}`}
  return`${pl?'C\'est bon, les maçons sont prêts':'C\'est bon, le client est prêt'}. Rendez-vous à ${hP(i)}. ${consigneTh(c)}`}
/* le bon véhicule, et la pompe à laver */
function consigneTh(c){if(V&&V.sale)return'Et n\'oublie pas de laver la pompe avant.';if(!c)return'Reste près de la chargeuse.';const v=camMission(c);return V&&V!==pieton&&V.t===v?`Garde ${NOMV[v]}, c'est ${c.mat?`${fr(c.t)} tonnes de ${c.mat}`:`${fr(c.v)} mètres cubes`}.`:`Tu prendras ${NOMV[v]}.`}
function appelTh(fini){const c=tacheP(),n=fini?`J'ai fini chez le client${c?'. Le suivant est prêt ?':'.'}`:'Le client suivant est prêt ?';fiche(telTh([[0,'Ça sonne…']],''),{});for(const t of [0,.45])bip(440,.4,'sine',.07,t);clearTimeout(appelTh.m);appelTh.m=setTimeout(()=>{if(!planOk())return ecran(null);const r=reponseTh();bip(620,.12);parle(r);fiche(telTh([[1,`Allô Thomas ? ${n}`],[0,r]],'<button class="ok" data-f="f">Merci, à tout à l\'heure</button>'),{f(){try{speechSynthesis.cancel()}catch(_){}ecran(null);missions();if(V&&V!==pieton&&G.libre)suggere()}})},1300)}
/* chantier terminé : le résultat, puis on appelle Thomas */
function finiTh(s,l){fiche(`<h2>Chantier terminé</h2><p><b>${pcs(Math.abs(s))}</b> à toucher au bureau.</p><ul class="fac">${l.map(x=>`<li><span>${x}</span></li>`).join('')}</ul><button class="ok" data-f="a">Appeler Thomas</button><button class="ok b" data-f="n">Continuer sans appeler</button>`,{a(){appelTh(1)},n(){ecran(null)}})}
