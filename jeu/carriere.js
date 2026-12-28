'use strict';
/* La carrière : un profil par personne, une journée différente à chaque fois, et le bilan du soir. Tout est gardé sur l'appareil. */
/* ---------- Des chantiers toujours nouveaux ---------- */
const auH=(a,b,p=1)=>Math.round((a+Math.random()*(b-a))/p)*p,unDe=l=>l[Math.floor(Math.random()*l.length)];
const PLATS=['s1','s2','s3','s5','s6','s8','s9'],TIPB=['Le béton est fabriqué à la demande dans la centrale de Vaison-la-Romaine, selon la norme NF EN 206.','On prévoit toujours un peu plus de béton que le calcul : il en reste sur les parois et dans les creux.','Un béton frais se met en place dans les deux heures : on ne traîne pas en route.','On n\'ajoute pas d\'eau sur le chantier : le béton perdrait de sa résistance.','Par temps chaud, une dalle fraîche se protège du soleil et du vent.','Avant de couler, on vérifie que le camion peut accéder et qu\'il est bien calé.'],TIPG=['Sables & graviers : livrés chez vous ou à prendre au dépôt.','Le sable humide pèse plus lourd que le sable sec : la bascule fait foi.','On ne roule jamais benne levée.','Un camion trop chargé freine moins bien : on respecte le poids autorisé.','Avant de lever la benne, on regarde s\'il y a des fils au-dessus.'];
/* modèle : clé, nom, à qui, longueur, largeur, épaisseur en cm */
const GENB=[
 ['garage','Dalle de garage',['Un particulier refait son garage.','Une maison neuve attend son garage.'],[5,8],[3.5,5],[12,15]],
 ['terr','Terrasse',['Une terrasse derrière la maison.','Un restaurant agrandit sa terrasse.','Un gîte prépare la saison.'],[5,9],[3,5],[10,12]],
 ['abri','Dalle d\'abri de jardin',['Une petite dalle, vite faite.','Un retraité installe son atelier.'],[3,5],[3,4],[12,15]],
 ['fond','Fondations de maison',['Des fouilles en longueur, ferraillage déjà posé.','Un maçon démarre une maison.'],[20,32],[.5,.5],[25,35]],
 ['exten','Fondations d\'extension',['On ajoute une pièce à la maison.'],[12,20],[.5,.6],[30,40]],
 ['allee','Allée en béton',['L\'accès à la maison, en béton désactivé.','Une entrée carrossable.'],[8,14],[2.5,3.5],[12,15]],
 ['cuve','Socle de citerne',['Un viticulteur installe une citerne.','Un agriculteur pose une cuve à eau.'],[3,5],[3,4],[20,25]],
 ['carport','Dalle d\'abri voiture',['De quoi garer deux voitures.'],[5,6],[5,6],[12,15]],
 ['cave','Sol de cave viticole',['Une cave refait son sol avant les vendanges.'],[8,12],[4,5],[12,14]],
 ['trott','Trottoir de village',['La mairie refait un trottoir.'],[16,26],[1.4,1.8],[12,15]],
 ['ecole','Cour d\'école',['Un morceau de cour à refaire avant la rentrée.'],[7,10],[4,5],[12,14]],
 ['camp','Dalle de sanitaires',['Un camping construit un bloc sanitaire.'],[6,8],[4,5],[15,15]],
 ['velo','Dalle pour vélos',['Un gîte prépare un abri pour les cyclistes du Ventoux.'],[4,6],[3,4],[12,12]],
 ['pisc','Fond de piscine',['La piscine est derrière la maison : seule la pompe peut passer.'],[7,10],[3.5,4.5],[18,20],1],
 ['plan','Plancher de maison',['Le plancher est à l\'arrière : il faut la pompe.'],[7,10],[5,6],[10,12],1],
 ['mur','Mur de soutènement',['En haut d\'un chemin raide. Attention à la pente.','Le terrain est retenu par un nouveau mur.'],[8,14],[.25,.3],[160,200],2]];
const GENG=[
 ['g_allee','Allée en gravier','gravier',['Une belle allée devant la maison.','Un domaine refait son entrée.'],[5,12]],
 ['g_drain','Gravier pour un drain','gravier',['Un voisin assainit le tour de sa maison.','Un terrain qui garde trop l\'eau.'],[4,9]],
 ['g_macon','Sable pour un maçon','sable',['Du sable à bâtir pour monter les murs.','Le maçon est en panne de sable.'],[6,14]],
 ['g_jeux','Sable pour une aire de jeux','sable',['Du sable lavé pour une école.','La commune refait le bac à sable du parc.'],[4,8]],
 ['g_forme','Fond de forme en gravier','gravier',['Un gros terrassement avant une dalle.','Un parking à préparer.'],[14,24]],
 ['g_boules','Terrain de boules','gravier',['Le club de pétanque refait son terrain.'],[5,10]],
 ['g_piscine','Sable pour poser une piscine','sable',['Un lit de sable avant de poser la coque.'],[5,10]],
 ['g_chemin','Chemin de vigne','gravier',['Un vigneron répare son chemin après l\'orage.'],[10,20]],
 ['g_pave','Sable pour des pavés','sable',['Une cour pavée à refaire.'],[4,8]],
 ['g_jardin','Gravier de jardin','gravier',['Un paysagiste termine un jardin sec.'],[4,8]]];
function chiffre(c){c.km=KM[c.s];if(!c.mat){c.v=Math.round(c.l*c.w*c.e)/100;c.paie=Math.round(c.v*PRIX.m3+25)}else c.paie=c.t*PRIX.tonne+20;c.paie+=Math.round(c.km*5);c.cout=Math.round(c.mat?c.t*PRIX.livre:c.v*(2*PRIX.livre+.3*PRIX.ciment));c.gaz=Math.round(c.km*PRIX.gasoil*2*(c.mat?1:Math.ceil(c.v/LEGAL-.01)));c.net=c.paie-c.cout-c.gaz;return c}
/* on évite ce qu'on a fait récemment : même travail, même endroit */
function nouvelleTache(pris){const H=S.hist||(S.hist=[]),benne=S.met==='benne',L=benne?GENG:GENB;let best=null,bs=1e9;
  for(let i=0;i<40;i++){const m=unDe(L),pl=benne?PLATS.filter(s=>s!=='s3'):m[6]===1?['s4','s9']:m[6]===2?['s7']:PLATS,s=unDe(pl),k=m[0]+'@'+s;if(pris.some(q=>q.k===m[0]||q.s===s))continue;
    const a=H.lastIndexOf(k),b=H.map(x=>x.split('@')[0]).lastIndexOf(m[0]),v=(a<0?0:60-(H.length-a)*.5)+(b<0?0:30-(H.length-b))+Math.random()*4+(m[6]&&S.met!=='pompe'?6:0);if(v<bs){bs=v;best=[m,s,k]}}
  if(!best){const m=L[0];best=[m,'s1',m[0]+'@s1']}const [m,s,k]=best,id='j'+Date.now().toString(36)+Math.floor(Math.random()*1e4);H.push(k);if(H.length>60)H.splice(0,H.length-60);
  if(benne)return chiffre({id,k:m[0],n:m[1],mat:m[2],d:unDe(m[3]),s,t:auH(...m[4]),min:0,a:unDe(TIPG)});
  const c={id,k:m[0],n:m[1],d:unDe(m[2]),s,l:auH(...m[3],.5),w:m[4][0]<1?m[4][1]:auH(...m[4],.5),e:auH(...m[5]),min:0,a:unDe(TIPB)};if(m[6]===1)c.pompe=1;if(m[6]===2)c.h=1;
  /* une toupie suffit : les gros volumes à deux tours arrivent avec l'expérience */const mx=S.nb>12&&Math.random()<.15?11:LEGAL;while(c.l*c.w*c.e/100>mx)c.l-=.5;return chiffre(c)}
const HTYPE=[[510,630,840,960],[495,615,825,945],[525,645,855,960],[510,645,840,975],[500,620,830,950]];
function journeeNeuve(){const j=(S.plan&&S.plan.j||S.jn||0)+1;S.jn=j;let l;S.gen=[];if(S.met==='charge')l=[0,1,2,3].map(()=>({mat:unDe(['sable','gravier']),f:0}));else l=[0,1,2,3].map(()=>{const c=nouvelleTache(S.gen);S.gen.push(c);return{id:c.id,f:0}});
  S.plan={met:S.met,l,j,h:unDe(HTYPE),g:0}}
/* un imprévu, comme dans la vraie vie : un rendez-vous change en cours de journée */
function imprevu(i){const P=S.plan,t=P.l[i];if(P.imp||S.met==='charge'||!t||t.f||Math.random()>.35)return'';P.imp=1;const c=nouvelleTache(S.gen);S.gen=S.gen.filter(x=>x.id!==t.id);S.gen.push(c);P.l[i]={id:c.id,f:0};return`Changement : le client de ${hP(i)} reporte, à la place ${c.n.toLowerCase()}. `}

/* ---------- Le profil ---------- */
const GRADES=[[0,'Nouvelle recrue'],[2,'Équipier'],[5,'Confirmé'],[10,'Référent'],[20,'Pilier de la centrale']],grade=()=>GRADES.filter(g=>g[0]<=(S.st&&S.st.j||0)).pop()[1],ech=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),NOMS=false,/* demander le prénom et plusieurs joueurs par appareil : retiré pour le moment, à la demande du client */prenom=()=>NOMS&&S.nom?' '+S.nom:'';
const stat=()=>S.st||(S.st={j:0,l:0,h:0,g:0});
function litProfils(){let P=null;try{P=JSON.parse(localStorage.getItem('bv-profils'))}catch(_){}return P&&P.l?P:{a:'1',l:{1:S.nom||''}}}
function ecritProfils(P){try{localStorage.setItem('bv-profils',JSON.stringify(P))}catch(_){}}
function nomme(n){S.nom=n;const P=litProfils();P.l[P.a]=n;ecritProfils(P);garde()}
/* donner son prénom */
function demandeNom(fin){fiche(`<h2>Votre prénom</h2><p>Pour retrouver votre travail la prochaine fois sur cet appareil.</p><input id="pn" class="chp" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Prénom" value="${ech(S.nom||'')}"><button class="ok" data-f="o">C'est moi</button><button class="ok b" data-f="n">Sans prénom</button>`,{o(){const v=$('pn').value.replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim();if(!v)return $('pn').focus();nomme(v);ecran(null);fin()},n(){ecran(null);fin()}});$('pn').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')FA.o()}}
/* changer de personne : chacun garde sa carrière */
function changeProfil(fin){garde();const P=litProfils();fiche(`<h2>Qui travaille aujourd'hui ?</h2><ul class="lst">${Object.entries(P.l).map(([k,n])=>`<li><button data-f="p" data-p="${k}" class="${k===P.a?'pro':''}"><span class="x"><b>${ech(n||'Sans prénom')}</b></span></button></li>`).join('')}</ul>${Object.keys(P.l).length<6?'<button class="ok" data-f="n">Nouvelle personne</button>':''}<button class="ok b" data-f="r">Retour</button>`,{p(b){charge_(b.dataset.p);ecran(null);fin()},n(){let k=1;while(P.l[k]!==undefined)k++;P.l[k]='';ecritProfils(P);charge_(String(k));demandeNom(fin)},r(){ecran(null)}})}
function charge_(k){const P=litProfils();P.a=k;ecritProfils(P);const N={p:400,sable:12,gravier:12,ciment:3,fait:{},nb:0,am:{},muet:S.muet,voix:S.voix,aide:true,aidel:S.aidel,j:null,mis:[]};CLE=k==='1'?CLE0:CLE0+'-'+k;let s=null;try{s=JSON.parse(localStorage.getItem(CLE))}catch(_){}S={...N,...(s||{})};garde()}
function voirProfil(){const t=stat(),n=t.h&&t.l?Math.round(t.h/t.l*100):0,pr=GRADES.find(g=>g[0]>t.j);fiche(`<div class="tete"><h2 style="flex:1">${ech(NOMS&&S.nom||'Mon profil')}</h2><button class="fx" data-f="r" aria-label="Fermer">✕</button></div><p><b>${grade()}</b>${pr?`. Encore ${pr[0]-t.j} journée${pr[0]-t.j>1?'s':''} pour devenir ${pr[1].toLowerCase()}.`:'.'}</p><ul class="fac"><li><span>Journées de travail</span><span>${t.j}</span></li><li><span>Clients servis</span><span>${t.l}</span></li><li><span>À l'heure</span><span>${t.l?n+' %':'-'}</span></li><li><span>En caisse</span><span>${pcs(S.p)}</span></li></ul><button class="ok" data-f="r">Reprendre</button>${NOMS?'<button class="ok b" data-f="c">Changer de personne</button>':''}`,{r(){ecran(null)},c(){changeProfil(()=>{dehors();debutVisite()})}})}

/* ---------- Le soir : le bilan, puis le lendemain ---------- */
const planFini=()=>planOk()&&!resteP().length&&!S.plan.fin;
function bilanJour(){const P=S.plan;if(!P||P.fin)return;const t=stat(),h=P.l.filter(x=>x.r===1).length,av=grade();P.fin=1;t.j++;t.l+=P.l.length;t.h+=h;t.g+=P.g||0;const ap=grade(),tip=(S.gen||[]).map(c=>c.a).filter((a,i,l)=>a&&l.indexOf(a)===i)[0]||TIPG[1];garde();joie();
  fiche(`<h2>Fin de journée</h2><p>${h===P.l.length?`Bravo${ech(prenom())}, tous les clients servis à l'heure !`:`Bon travail${ech(prenom())}, à demain !`}</p><ul class="fac">${P.l.map((x,i)=>{const c=x.id&&cmd(x.id);return`<li><span>${hP(i)} ${c?c.n:'Client servi'}</span><span class="${x.r===1?'':'m'}">${etatP(x)}</span></li>`}).join('')}<li><span>Gagné aujourd'hui</span><span>${pcs(Math.round(P.g||0))}</span></li><li><span>Journées de travail</span><span>${t.j}</span></li></ul>${ap!==av?`<p><b>Vous passez ${ap.toLowerCase()} !</b></p>`:''}<p class="ast">À retenir : ${tip}</p><button class="ok" data-f="ok">Journée suivante</button>`,{ok(){lendemain()}})}
function lendemain(){const n=$('noir');n.classList.add('on');ecran(null);setTimeout(()=>{S.plan=S.plan?{j:S.plan.j}:null;S.mis=[];dehors();role('bv',1);ACCUEIL=1;CAF.bu=0;const p=pkg(-1,-1.2,1.7);pieton.x=p[0];pieton.z=p[1];const b=BUV.R.p(5.15,3.6);pieton.cap=cc=Math.atan2(b[1]-p[1],b[0]-p[0]);foulee(pieton,.01);cpi=true;G.vu=1;missions();bandeau(`Jour ${(S.jn||0)+1}`,`Bonjour${prenom()} ! Passez au bureau`);setTimeout(()=>n.classList.remove('on'),200)},420)}

/* ---------- Le tour du camion, une fois par jour, avant le premier départ ---------- */
function tourCamion(E){if(!planOk()||S.plan.tour||!camionne(E)||estClient())return false;G.tour={E,n:0,t:temps};dire('Avant de partir, on fait toujours le tour du camion.',unDe(['Jean-Luc','Antoine','Thomas']),7);return true}
const VERIF=[['Les pneus','Gonflés, pas abîmés'],['Les feux et les rétros','Propres, et ils marchent'],['Les niveaux','Huile, eau, gasoil'],['Autour du camion','Personne derrière, rien qui traîne']];
function panneauTour(){const T_=G.tour;if(!T_)return false;const E=T_.E;pieton.v=0;pieton.cap+=ang(Math.atan2(E.z-pieton.z,E.x-pieton.x),pieton.cap)*.1;const fini=T_.n>=VERIF.length;
  dialogue({k:'tour',l:[...VERIF.map(([a,b],i)=>i===T_.n?['oui',a,b+' : touchez pour vérifier',()=>{T_.n++;bip(700+90*T_.n,.09)}]:['oui',a,i<T_.n?'Vérifié':b,null,[i<T_.n?'✓':'…',i<T_.n?'on':'']]),...(fini?[['oui','Tout est bon, je monte','',()=>{S.plan.tour=1;garde();G.tour=null;G.acc=0;dialogue(null);monter(E)}]]:[])]});return true}
