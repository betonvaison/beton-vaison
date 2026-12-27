'use strict';
/* Le planning du jour : Jean-Philippe accueille et envoie au bureau, la secrétaire remet la feuille, un bouton la garde sous la main. */
const HPLAN=['7 h 30','10 h','13 h 30','15 h 30'];let ACCUEIL=0;
const planOk=()=>!!(S.plan&&S.plan.met===S.met&&S.plan.l&&S.plan.l.length),resteP=()=>planOk()?S.plan.l.filter(t=>!t.f):[];
/* faut-il passer au bureau chercher une feuille ? */
const besoinPlan=()=>!estClient()&&!S.mis.length&&!resteP().length;
function creePlan(){let l;if(S.met==='charge')l=['sable','gravier','gravier','sable'].map(mat=>({mat,f:0}));else{const c=CMD.filter(c=>pourMetier(c)&&c.min<=S.nb+3);c.sort((a,b)=>(S.fait[a.id]||0)*10+a.min*.1-(S.fait[b.id]||0)*10-b.min*.1);const g=c.slice(0,4);if(!g.length)g.push(secours());l=g.map(c=>({id:c.id,f:0}))}S.plan={met:S.met,l,j:(S.plan&&S.plan.j||0)+1};suivantP()}
/* la première tâche non faite devient la tâche en cours */
function suivantP(){const t=resteP()[0];S.mis=t&&t.id?[t.id]:[];missions();if(V&&V!==pieton)suggere();else if(V)chemin(V.x,V.z)}
function faitP(id){if(!planOk())return'';const t=S.plan.l.find(t=>!t.f&&(id==='client'||t.id===id));if(t)t.f=1;garde();const n=S.plan.l.length,r=resteP().length;return r?`Tâche ${n-r} sur ${n} faite`:'Planning du jour terminé'}
/* au comptoir */
function demandePlan(){const neuf=!resteP().length;if(neuf){creePlan();dire('Voilà votre planning du jour. Vous pouvez le consulter à tout moment avec le bouton en haut.','La secrétaire',6)}voirPlan(neuf)}
function voirPlan(neuf){if(!planOk())return;const libre_=!G.ow&&!G.ch,cur=S.mis[0];let vu=0;
  const li=S.plan.l.map((t,i)=>{const c=t.id&&cmd(t.id),en=!t.f&&(c?t.id===cur:!vu++),e=t.f?'Faite':en?'En cours':'';return`<li><button data-f="t" data-t="${i}" class="${en?'pro':''}" ${t.f||!libre_||!c?'disabled':''}><span class="hh">${HPLAN[i]||''}</span><span class="x"><b>${c?c.n:'Servir un client'}</b><small>${c?`${besoin(c)}, ${LIEU[c.s].v}`:`1 t de ${t.mat}, à la chargeuse`}</small></span><span class="pr">${t.f?'✓ ':''}${e}</span></button></li>`}).join('');
  fiche(`<div class="tete"><h2 style="flex:1;font-size:calc(22px*var(--f))">Mon planning</h2><button class="fx" data-f="x" aria-label="Fermer">✕</button></div><p style="margin:2px 0 0">${resteP().length?`${METIER[S.met]?METIER[S.met][0]+', ':''}${S.plan.l.length-resteP().length} sur ${S.plan.l.length} faites.${S.plan.l.some(t=>t.id&&!t.f)&&libre_?' Touchez une tâche pour la faire en premier.':''}`:'Tout est fait. Passez au bureau pour le prochain planning.'}</p><ul class="lst">${li}</ul><button class="ok" data-f="x">${neuf?'C\'est parti':'Fermer'}</button>`,{x(){ecran(null)},t(b){const t=S.plan.l[+b.dataset.t];if(!t||t.f||!t.id)return;if(CH&&!LIV)finChantier();G.mi=null;G.det=null;S.mis=[t.id];missions();if(V!==pieton)suggere();else chemin(V.x,V.z);ecran(null);dit(`En cours : ${cmd(t.id).n}`,'bien',2.5)}})}
/* ce que dit Jean-Philippe, une fois la paie donnée */
function motChef(){ACCUEIL=1;missions();if(besoinPlan())return planOk()?'Le planning est bouclé. Repasse au bureau, il y en a un nouveau !':'Bienvenue chez Béton Vaison ! Va voir au bureau, la secrétaire te donnera tes tâches de la journée.';return resteP().length?'Tout est sur ton planning. Bon courage !':'Bon courage !'}
function boutonPlan(){const b=$('pla'),v=!estClient()&&planOk()&&!!(G.libre||G.ow);if(b.hidden===v)b.hidden=!v;if(v){const n=resteP().length;if(b.n!==n){b.n=n;$('pln').textContent=n;$('pln').hidden=!n}}}
document.getElementById('pla').onclick=()=>{if(!G.pol&&!(V&&V.cou))voirPlan()};
