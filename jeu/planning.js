'use strict';
/* Le planning du jour : Jean-Philippe accueille et envoie au bureau, la secrétaire remet la feuille, un bouton la garde sous la main. */
/* les rendez-vous sont à heure fixe : on les fait dans l'ordre, et l'horloge tourne dès qu'on sort du bureau */
const HPD=[525,630,840,960],DEB=450,hT=i=>(S.plan&&S.plan.h||HPD)[i]??960,hP=i=>hr(hT(i));let ACCUEIL=0;
const planOk=()=>!!(S.plan&&S.plan.met===S.met&&S.plan.l&&S.plan.l.length),resteP=()=>planOk()?S.plan.l.filter(t=>!t.f):[];
/* faut-il passer au bureau chercher une feuille ? */
const besoinPlan=()=>!estClient()&&!S.mis.length&&!resteP().length;
function creePlan(){journeeNeuve();garde();suivantP()}
const suiteId=()=>{const t=resteP()[0];S.mis=t&&t.id?[t.id]:[]};
/* la première tâche non faite devient la tâche en cours */
function suivantP(){const t=resteP()[0];S.mis=t&&t.id?[t.id]:[];missions();if(V&&V!==pieton)suggere();else if(V)chemin(V.x,V.z)}
function faitP(id){if(!planOk())return'';const t=S.plan.l.find(t=>!t.f&&(id==='client'||t.id===id));if(!t)return'';if(!t.r){t.r=heureP()>hT(S.plan.l.indexOf(t))?2:1}t.f=1;const r=tacheP(),i=r?S.plan.l.indexOf(r):0;let m='';
  /* la pause de midi, entre la deuxième et la troisième tâche */if(r&&i===2&&heureP()<780){S.plan.t=780;m='Pause de midi. '}if(r&&i>1){m+=imprevu(i);suiteId()}garde();
  if(!r){if(S.plan.l.every(t=>t.r===1)){S.p+=40;garde();return'Journée finie, tout à l\'heure : prime de 40 pièces'}return'Journée finie'}return`${m}Prochain rendez-vous à ${hP(i)}`}
const tacheP=()=>planOk()?S.plan.l.find(t=>!t.f):null,heureP=()=>S.plan&&S.plan.t||DEB;
const etatP=t=>t.r===1?'À l\'heure':t.r===2?'En retard':'Faite';
function voirPlan(neuf){if(!planOk())return;const r=resteP()[0];
  const li=S.plan.l.map((t,i)=>{const c=t.id&&cmd(t.id),en=t===r;return`<li><div class="${en?'pro':''}"><span class="hh">${hP(i)}</span><span class="x"><b>${c?c.n:'Servir un client'}</b><small>${c?`${besoin(c)}, ${LIEU[c.s].v}`:`1 t de ${t.mat}, à la chargeuse`}</small></span><span class="pr">${t.f?etatP(t):en?'En cours':''}</span></div></li>`}).join('');
  fiche(`<div class="tete pl_t"><h2 style="flex:1;font-size:calc(22px*var(--f))">Mon planning</h2><button class="fx" data-f="x" aria-label="Fermer">✕</button></div><p style="margin:2px 0 0">Il est <b>${hr(heureP())}</b>. ${r?`Prochain rendez-vous à <b>${hP(S.plan.l.indexOf(r))}</b>.`:'Tout est fait. Allez voir Jean-Philippe pour finir la journée.'}</p><ul class="lst">${li}</ul>${!neuf&&r?'<button class="ok b" data-f="t">Appeler Thomas</button>':''}<button class="ok" data-f="x">${neuf?'C\'est parti':'Fermer'}</button>`,{x(){ecran(null)},t(){appelTh(0)}});$('fc').classList.add('pl_')}
/* le temps réel qu'il faut, à l'aise, pour être au rendez-vous : l'horloge avance à ce rythme-là, jamais au galop */
function budgetP(t){const c=t.id&&cmd(t.id);if(!c)return 300;const l=LIEU[c.s].p;return 260+ecart(45,-35,l[0],l[1])*1.4/9+(c.mat?60:0)}
/* on est arrivé chez le client : l'heure est notée */
function pointeP(id){const t=tacheP();if(!t||t.r||(t.id||'client')!==id)return;const i=S.plan.l.indexOf(t),d=heureP()-hT(i);t.r=d>0?2:1;t.d=Math.max(0,Math.round(d));garde();if(d>0)dit(`Arrivé avec ${dureeP(d)} de retard`,'mal',3);else dit('Vous êtes à l\'heure','bien',3)}
const dureeP=m=>{m=Math.max(1,Math.round(m));return m<60?`${m} minute${m>1?'s':''}`:hr(m)};
/* la prime ou la retenue, sur la paie de la tâche */
function primeP(id,paie){const t=planOk()&&S.plan.l.find(t=>!t.f&&t.id===id);return!t||!t.r?null:t.r===1?['Client servi à l\'heure',Math.round(paie*.08)]:['Retard',-Math.round(paie*Math.min(.25,.06+t.d/500))]}
function horlogeP(dt){const e=$('hor');if(G.jo)return;const t=!estClient()&&!FILM&&!ARR&&planOk()?tacheP():null,ok=!estClient()&&!FILM&&!ARR&&planOk();if(e.hidden===ok)e.hidden=!ok;if(!ok)return;const P=S.plan;if(!(P.t>0))P.t=DEB;
  if(!t){const x=`<b>${hr(P.t)}</b> journée finie`;if(cadrans.h!==x){cadrans.h=x;e.innerHTML=x;e.className='hor'}return}
  const i=P.l.indexOf(t),h=hT(i);if(P.i!==i){P.i=i;P.a=0;P.c=lim((h-P.t)/budgetP(t),.04,.5)}
  const a=P.t;if(!t.r&&!G.acc){const v=P.t+dt*P.c;/* cariste : tant que personne n'attend, il n'y a pas de retard possible */if(t.id||clientBen()||v<h-20)P.t=v}
  const re=h-P.t,c=t.id&&cmd(t.id),qui='Thomas';
  if(!t.r&&!G.acc){if(P.a<1&&re<=30&&re>12){P.a=1;alerteP();dire(`Il est ${hr(P.t)}. ${c?'Le client t\'attend':'Le client passe'} à ${hr(h)}, c'est le moment d'y aller.`,qui,5)}
   else if(P.a<2&&re<=10&&re>0){P.a=2;alerteP();dire(`Plus que 10 minutes avant ton rendez-vous de ${hr(h)} !`,qui,5)}
   else if(P.a<3&&re<=0){P.a=3;alerteP(1);dire(`Il est ${hr(h)}, tu es en retard. Je préviens le client.`,qui,5)}
   else if(P.a<4&&re<=-30){P.a=4;alerteP(1);dire('Alors, qu\'est-ce que tu fais ? Le client vient de m\'appeler, il attend !','Jean-Philippe',5)}}
  const cl=t.r?'':re<=0?'tard':re<=12?'vite':'',x=t.r?`<b>${hr(P.t)}</b> ${etatP(t).toLowerCase()}`:re<=0?`<b>${hr(P.t)}</b> retard, client à ${hr(h)}`:`<b>${hr(P.t)}</b> client à ${hr(h)}`;if(cadrans.h!==x+cl){cadrans.h=x+cl;e.innerHTML=x;e.className='hor '+cl}}
function alerteP(m){bip(m?440:880,.14);bip(m?330:1175,.2,'sine',.12,.18);if(navigator.vibrate)try{navigator.vibrate(m?[120,80,120]:90)}catch(_){}}
/* ce que dit Jean-Philippe, une fois la paie donnée */
function motChef(){ACCUEIL=1;missions();if(besoinPlan())return planOk()?'Le planning est bouclé, bravo ! C\'est bon pour aujourd\'hui.':'Bienvenue chez Béton Vaison ! Va voir au bureau, la secrétaire te donnera tes tâches de la journée.';return resteP().length?'Tout est sur ton planning. Bon courage !':'Bon courage !'}
function boutonPlan(){const b=$('pla'),v=!estClient()&&planOk()&&!!(G.libre||G.ow);if(b.hidden===v)b.hidden=!v;if(v){const n=resteP().length;if(b.n!==n){b.n=n;$('pln').textContent=n;$('pln').hidden=!n}}}
document.getElementById('pla').onclick=()=>{if(!G.pol&&!(V&&V.cou))voirPlan()};
/* toucher à côté de la feuille la range aussi */
document.getElementById('fiche').addEventListener('click',e=>{if(e.target.id==='fiche'&&$('fc').classList.contains('pl_'))ecran(null)});
