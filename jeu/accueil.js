'use strict';
/* Les conversations : un seul panneau pour tout le monde, une phrase et de grands choix qui se ressemblent. Jean-Philippe dans le parc, la secrétaire au bureau. */
const ICO={oui:'<path d="M10 25l9 9 19-20"/>',non:'<path d="M14 14l20 20M34 14 14 34"/>',sortir:'<path d="M27 9H10v30h17M20 24h20M32 16l8 8-8 8"/>',cafe:'<path d="M9 18h24v12a9 9 0 0 1-9 9h-6a9 9 0 0 1-9-9zM33 21h3a5 5 0 0 1 0 11h-3M16 6v6M25 6v6"/>',plan:'<path d="M11 9h26v32H11zM18 5h12v8H18zM18 22h12M18 30h8"/>',atelier:'<path d="M30 8a10 10 0 0 0-9 13L8 34l6 6 13-13a10 10 0 0 0 13-12l-6 6-6-6z"/>',devis:'<path d="M11 6h18l8 8v28H11zM18 22h12M18 30h12"/>',travail:'<path d="M9 30a15 15 0 0 1 30 0M5 30h38v5H5zM21 15h6v12h-6z"/>',client:'<path d="M7 24 24 9l17 15M12 21v18h24V21M20 39V28h8v11"/>',s0:'<circle cx="24" cy="24" r="13"/><path d="M15 33 33 15"/>',s1:'<path d="M15 15h18v18H15z"/>',s2:'<path d="M5 16h16v16H5zM27 16h16v16H27z"/>',vite:'<path d="M10 11l13 13-13 13M25 11l13 13-13 13"/>',info:'<circle cx="24" cy="24" r="16"/><path d="M24 22v10M24 15v1"/>',beton:IC.toupie,granu:IC.benne,blocs:'<path d="M5 26h18v14H5zM25 26h18v14H25zM15 10h18v14H15z"/>',heure:''};
const PAROLE={q:'',t:''};let DIA='';
function dialogue(o){const e=$('dia');if(!o){if(DIA){DIA='';e.hidden=true;$('hud').classList.remove('dia')}return}
  const cle=o.k+'|'+PAROLE.t+'|'+o.l.map(l=>l[1]+(l[4]||'')).join();if(DIA===cle)return;const neuf=DIA.split('|')[0]!==String(o.k);DIA=cle;panneau(null);
  e.innerHTML='<p><b></b><span></span></p><div class="dl"></div>';e.querySelector('b').textContent=PAROLE.q;e.querySelector('span').textContent=PAROLE.t;
  e.lastChild.replaceChildren(...o.l.map(([i,t,s,f,h])=>{const b=document.createElement(f?'button':'div');if(f)b.type='button';b.className='lg';b.innerHTML=(h?`<em class="${h[1]||''}">${h[0]}</em>`:`<svg viewBox="0 0 48 48" aria-hidden="true">${ICO[i]||IC[i]||''}</svg>`)+'<span><strong></strong><small></small></span>'+(f?'<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>':'');b.querySelector('strong').textContent=t;b.querySelector('small').textContent=s||'';if(!s)b.querySelector('small').remove();if(f)b.onclick=()=>{son();if(temps-(dialogue.t||-9)<.25)return;dialogue.t=temps;f()};return b}));
  e.hidden=false;$('hud').classList.add('dia');if(neuf){e.style.animation='none';void e.offsetWidth;e.style.animation=''}}

/* ---------- L'arrivée : on descend de voiture et on va trouver Jean-Philippe, qui se promène dans le parc ---------- */
/* e : 0 on le cherche, 1 on parle, 2 il nous accompagne au bureau */
let ARR=null;const FLANE=()=>[espace([17,-40.5]),espace([21.5,-37]),espace([15.5,-36]),espace([19.5,-41.5])];
function debutVisite(){const x=pieton.x,z=pieton.z,av=S.met&&(S.pl||S.met==='charge')?1:0;role('client',1);pieton.x=x;pieton.z=z;ARR={e:0,av,n:'',F:FLANE(),k:1};placeVisite();pieton.cap=cc=Math.atan2(CHEF.z-z,CHEF.x-x);foulee(pieton,.01);cpi=true;missions();bandeau('Bienvenue','Allez voir Jean-Philippe')}
function placeVisite(){const e=CHEF;[e.x,e.z]=FLANE()[0];e.r=null;e.v=0;e.i=0;e.att=1;e.geste='';e.cap=2.2;SALUES.delete(e)}
/* à chaque image : le patron pendant la visite */
function chefVisite(dt){const e=CHEF,A=ARR,P=pieton,d=ecart(P.x,P.z,e.x,e.z),face=(x,z,v=4)=>{e.cap+=ang(Math.atan2(z-e.z,x-e.x),e.cap)*Math.min(1,dt*v)};e.g.visible=true;VIE.obs.push([e.x,e.z,.3,e]);if(e.sal)return;
  if(A.e===0){if(d<6&&V===P){e.v=Math.max(0,e.v-2.5*dt);e.geste=d<5&&d>2.6?'coucou':'';face(P.x,P.z);foulee(e,dt)}else{e.geste='';if((e.att-=dt)>0){e.v=Math.max(0,e.v-2*dt);foulee(e,dt)}else if(promene(e,A.w||(e.i=0,A.w=[A.F[A.k]]),dt,1.05)){A.k=(A.k+1)%A.F.length;A.w=null;e.att=2+Math.random()*2}}return}
  if(A.e===1){e.v=0;face(P.x,P.z,5);e.geste=A.n==='c2'&&sousTitre.t>1?'pointe':sousTitre.t>0?'parle':'';foulee(e,dt);return}
  /* il marche à côté de nous, et attend si on traîne */
  if(!A.w){A.w=parCour([e.x,e.z],CHEF.ho)||[CHEF.ho];e.i=0;A.L=ecart(e.x,e.z,...CHEF.ho)}
  const r=ecart(e.x,e.z,...CHEF.ho);if(r<1.2||e.i>=A.w.length){e.v=Math.max(0,e.v-3*dt);face(P.x,P.z);e.geste=sousTitre.t>0?'parle':'';foulee(e,dt);if(!A.fin){A.fin=1;A.t=0;ACCUEIL=1;if(S.du||S.col)parleChef();else sousTitre('Et voilà le bureau. La secrétaire va te donner ton planning. Bonne route, et doucement dans la cour !',6);missions()}if((A.t+=dt)>7||V!==P||dansBureau(P.x,P.z))finVisite();return}
  /* on est parti devant, déjà au bureau : la visite est finie, il ne la redemandera pas */if(V!==P||ENT||dansBureau(P.x,P.z))return finVisite();A.lo=devantJP()?false:A.lo?d>3.2:d>5.5;if(A.lo){e.v=Math.max(0,e.v-3*dt);face(P.x,P.z);foulee(e,dt);if(!((A.ap||-9)>temps-9)){A.ap=temps;sousTitre('Par ici, suis-moi !',2.5)}}else{e.geste='';promene(e,A.w,dt,1.75);/* si on est dans ses jambes, il nous contourne */A.bl=e.v<.12?(A.bl||0)+dt:0;if(A.bl>.5){A.bl=0;const q=A.w[e.i]||CHEF.ho,h=Math.atan2(q[1]-e.z,q[0]-e.x),c=Math.cos(h),s=Math.sin(h),o=-(P.x-e.x)*s+(P.z-e.z)*c>0?-1:1;A.w.splice(e.i,0,[e.x+c*.35-s*o*1.05,e.z+s*.35+c*o*1.05],[e.x+c*1.5-s*o*.95,e.z+s*1.5+c*o*.95])}regarde(e,d<4?P.x:null,P.z,dt)}
  const f=1-r/(A.L||1);if(!A.p1&&f>.12&&sousTitre.t<=0){A.p1=1;sousTitre('Ici, c\'est la centrale. On fabrique le béton par gâchées d\'un mètre cube et demi.',5)}else if(A.p1&&!A.p2&&f>.5&&sousTitre.t<=0){A.p2=1;sousTitre('La bascule, là : tous les camions chargés passent dessus avant de partir.',4.5)}}
function finVisite(){ARR=null;if(ENT||dansBureau(pieton.x,pieton.z))sousTitre.t=Math.min(sousTitre.t||0,.1);ACCUEIL=1;CHEF.r=null;CHEF.att=4;CHEF.geste='';CHEF.v=0;G.vu=1;missions()}
/* ce qu'on se dit */
const MOTS={beton:'du béton',granu:'des sables & graviers',blocs:'des blocs béton'};
function jpDit(n){const A=ARR,va=(q,t,s)=>{A.n=q;sousTitre(t,s||7)};A.n=n;
  if(n==='n0')va(n,A.av?unDe([`Ah, bonjour${prenom()} ! Content de te revoir. Prêt pour une nouvelle journée ?`,`Salut${prenom()} ! Toujours aussi vite dans le virage, à ce que je vois. On attaque ?`,`Bonjour${prenom()} ! Il y a du travail qui t'attend aujourd'hui.`]):'Oula, vous êtes arrivé bien vite chez Vaison Béton ! Qu\'est-ce qui vous amène ici ?');
  else if(n==='n1'){SAL={e:CHEF,t:0,main:true,o:orb,s:0,fixe:1};CHEF.sal=1;SALUES.set(CHEF,temps);va(n,'Ah, ça tombe bien, j\'ai besoin de monde ! Moi, c\'est Jean-Philippe, le patron. Vous avez votre permis poids lourd ?')}
  else if(n==='np')va(n,`Enchanté${prenom()} ! Vous avez votre permis poids lourd ?`)
  else if(n==='c1'){SAL={e:CHEF,t:0,main:true,o:orb,s:0,fixe:1};CHEF.sal=1;SALUES.set(CHEF,temps);va(n,'Enchanté ! Moi, c\'est Jean-Philippe, le patron. Et il vous faudrait quoi ?')}
  else if(n==='c2')va(n,`${A.q?`Très bien, on a ce qu'il faut. `:'Pas de souci. '}Pour toutes les informations et le devis, voyez la secrétaire au bureau, c'est juste là-bas. Bonne journée, et allez-y doucement en repartant !`,9)}
function prendMetier(k){const ch=S.met!==k;S.met=k;if(ch)S.mis=(S.mis||[]).filter(i=>{const c=cmd(i);return c&&pourMetier(c)});garde();ARR.n='n3';sousTitre(`${METIER[k][0]} ? Très bon choix. Ici on se tutoie ! Tiens, ton casque et ton gilet. Viens, je t'accompagne au bureau.`,7)}
/* on repart sur une journée toute neuve */
function neuf(){S.plan=S.plan?{j:S.plan.j}:null;S.mis=[];garde()}
function choixVisite(){const A=ARR,m=METIER[S.met];
  const cours=planOk()&&resteP().length&&resteP().length<S.plan.l.length;if(A.n==='n0'&&A.av&&m)return[...(cours?[['travail','Je finis ma journée',`Il reste ${resteP().length} rendez-vous`,()=>embauche(1)]]:[]),[S.met,'Nouvelle journée',m[0],()=>{neuf();embauche(1)}],['oui','Changer de métier','',()=>{neuf();A.n=S.pl?'n2':'np';sousTitre(S.pl?'Pas de problème. Quel métier aujourd\'hui ?':'Pas de problème. Vous avez votre permis poids lourd ?',6)}]];
  if(A.n==='n0')return[['travail','Je viens travailler','Conduire, livrer, toucher la paie',()=>jpDit('n1')],['client','Je suis client','Béton, sables & graviers, blocs',()=>jpDit('c1')]];
  if(A.n==='n1'||A.n==='np')return[['oui','Oui, je l\'ai','',()=>{S.pl=1;garde();A.n='n2';sousTitre('Parfait ! Mais ici on roule sur toutes ses roues, pas sur deux. Alors, quel métier vous plairait ?',7)}],['non','Non, pas encore','',()=>{S.pl=0;garde();A.n='n4';sousTitre('Ah, là c\'est obligatoire : pas de permis poids lourd, pas de camion. Par contre, il me faut un cariste à la chargeuse. Ça vous dit ?',8)}]];
  if(A.n==='n4')return[['charge','Oui, cariste','Servir les clients à la chargeuse',()=>prendMetier('charge')],['oui','Si, j\'ai mon permis !','Je l\'avais dans la voiture',()=>{S.pl=1;garde();A.n='n2';sousTitre('Ah, je préfère ça ! Alors, quel métier vous plairait ?',6)}],['client','Alors je suis client','',()=>{A.n='c1';sousTitre('Pas de souci ! Et il vous faudrait quoi ?',6)}]];
  if(A.n==='n2')return Object.entries(METIER).map(([k,[n]])=>[k,n,k==='pompe'?'Pumi jusqu\'à 5 m³, pompe au-delà':'',()=>prendMetier(k)]);
  if(A.n==='n3')return[['oui','On y va','Suivez Jean-Philippe',()=>embauche(0)]];
  if(A.n==='c1')return[...['beton','granu','blocs'].map(k=>[k,{beton:'Du béton',granu:'Des sables & graviers',blocs:'Des blocs béton'}[k],'',()=>{DV.k=k;A.q=k;jpDit('c2')}]),['info','Je viens me renseigner','',()=>jpDit('c2')]];
  return[['oui','Merci, j\'y vais','Le bureau est indiqué en jaune',()=>{const P=pieton;ARR=null;dialogue(null);G.acc=0;CHEF.r=null;CHEF.att=5;CHEF.geste='';G.vu=1;orb=0;cpi=true;P.cap=cc=Math.atan2(CHEF.ho[1]-P.z,CHEF.ho[0]-P.x);missions();bandeau('Allez au bureau','La secrétaire vous renseigne')}]]}
/* on met le casque et le gilet, et on suit le patron */
function embauche(reprise){const A=ARR;if(A.va)return;A.va=1;const x=pieton.x,z=pieton.z,n=$('noir');n.classList.add('on');setTimeout(()=>{dialogue(null);const c=[CHEF.x,CHEF.z,CHEF.cap];role('bv',1);[CHEF.x,CHEF.z,CHEF.cap]=c;pieton.x=x;pieton.z=z;SALUES.set(CHEF,temps);G.vu=1;const but=CHEF.ho;pieton.cap=cc=Math.atan2(but[1]-z,but[0]-x);foulee(pieton,.01);cpi=true;
  if(reprise){ARR=null;CHEF.att=5;CHEF.geste='';parleChef()}else{ARR={e:2,n:'',w:null};missions();sousTitre('Allez, suis-moi, c\'est par là.',3)}setTimeout(()=>n.classList.remove('on'),90)},260)}
/* à pied : vrai tant que la visite s'occupe de tout */
function aPiedVisite(){const A=ARR,P=pieton,d=ecart(P.x,P.z,CHEF.x,CHEF.z);
  if(A.e===0){G.acc=0;dialogue(null);panneau(null);tache('Allez voir Jean-Philippe','Suivez les flèches');const b=BAL[1];if(b){b.visible=true;b.k=true;b.position.set(CHEF.x,sol(CHEF.x,CHEF.z)-.4,CHEF.z)}if(d<2.5&&!FILM){A.e=1;P.v=0;jpDit('n0')}return true}
  if(A.e===1){if(BAL[1])BAL[1].visible=false;G.acc=1;P.v=0;P.cap+=ang(Math.atan2(CHEF.z-P.z,CHEF.x-P.x),P.cap)*.08;dialogue({k:'jp',l:SAL||A.va?[]:choixVisite()});return true}
  if(A.fin)tache('Entrez au bureau','La secrétaire a votre planning');else if(devantJP())tache('Allez au bureau','Jean-Philippe vous suit');else tache('Suivez Jean-Philippe','Il vous accompagne au bureau');return false}
/* la vue de la conversation : par-dessus l'épaule */
function cadreVisite(dt,E,p,l){const e=CHEF,port=innerWidth<innerHeight,a=Math.atan2(e.z-E.z,e.x-E.x),c=Math.cos(a),s=Math.sin(a),D=ecart(E.x,E.z,e.x,e.z),r=port?1.15:1.35,w=port?.62:.85,y=E.g.position.y,x=e.x-c*(D+r)-s*w,z=e.z-s*(D+r)+c*w;p.set(x,Math.max(y+1.78,sol(x,z)+.6),z);l.set(e.x+s*(port?.12:.3),e.g.position.y+(port?.98:1.32),e.z-c*(port?.12:.3))}

/* ---------- Au bureau : une question à la fois ---------- */
/* G.et : bon (bonjour), plan (la journée), menu ; client : cli */
function auBureau(){const C=CAF,cl=estClient(),q='La secrétaire',sucre=n=>()=>{C.su=n;C.e=1;C.k=1;C.t=0;C.bu=1;SEC.i=0;dire(n?`${n===1?'Un sucre':'Deux sucres'}, c'est noté. Je vous prépare ça.`:'Sans sucre, très bien. Je vous prépare ça.',q,3.5)},veut=()=>{C.e=4;C.t=0;dire('Avec plaisir ! Du sucre ?',q,8)},
   plan=()=>{const neuf=!resteP().length;if(neuf)creePlan();G.et='plan';const r=tacheP();dire(!r?'Votre journée est finie, bravo !':`${neuf?C.e===3?'Et voici votre journée. ':'Voici votre journée. ':''}${neuf?'Premier rendez-vous':'Prochain rendez-vous'} à ${hP(S.plan.l.indexOf(r))}, soyez à l'heure !`,q,7)},sors=['sortir','C\'est tout, merci','',sortBureau];
  if(!G.bj){G.bj=1;const b=!cl&&besoinPlan();G.et=cl?'cli':b?'bon':'menu';dire(cl?S.liv?'Votre commande est notée, elle part tout de suite.':'Bonjour ! Je peux vous faire un devis, et vous offrir un café.':b?`Bonjour${prenom()} ! Je vous offre un café, et on regarde votre planning ?`:'Rebonjour ! Qu\'est-ce que je peux faire pour vous ?',q,6)}
  let k=G.et,l;
  if(C.e===4){k='sucre';l=[['s0','Sans sucre','',sucre(0)],['s1','Un sucre','',sucre(1)],['s2','Deux sucres','',sucre(2)]]}
  else if(C.e===1||C.e===2){k='prep';l=C.e===1&&C.t>.4?[['vite','Passer','',()=>{C.e=3;C.k=6;C.t=1.6;C.de=null;SEC.geste='';SEC.i=0;C.pr=0}]]:[]}
  else{if(C.e===3&&!C.pr){C.pr=1;if(cl){if(!S.liv)dire('Voilà ! Et pendant votre café, je vous prépare un devis ?',q,6)}else if(G.et!=='plan')plan()}
    if(G.et==='plan'){const r=tacheP();l=S.plan.l.map((t,i)=>{const c=t.id&&cmd(t.id);return['',c?c.n:'Servir un client',t.f?etatP(t):c?besoin(c):`1 t de ${t.mat}`,null,[hP(i),t===r?'on':'']]});l.push(['oui','C\'est bon, j\'y vais','',sortBureau])}
    else if(G.et==='bon')l=[...(C.bu?[]:[['cafe','Oui, un café','',veut]]),['plan',C.bu?'Mon planning':'Non merci, juste mon planning','',plan],sors];
    else if(G.et==='cli')l=[...(S.liv?[]:[['devis','Demander un devis','Béton, sables & graviers, blocs',devis]]),...(C.bu?[]:[['cafe','Prendre un café','',veut]]),sors];
    else l=[['plan','Voir mon planning','',plan],...(C.bu?[]:[['cafe','Prendre un café','',veut]]),['atelier','Améliorer mon camion','',atelier],sors]}
  dialogue({k:'s'+k,l});tache(cl?'À l\'accueil':'Au bureau','')}
