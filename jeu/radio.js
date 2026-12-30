'use strict';
/* L'autoradio. Les morceaux sont composés sur le moment par le jeu : rien à télécharger, aucun droit d'auteur.
   On peut aussi écouter ses propres morceaux, choisis sur l'appareil ; ils ne quittent jamais l'appareil. */
const STATIONS=[
 {n:'BV FM',g:'Pop funk',b:[104,112],sw:.12,pr:[[0,5,7,5],[0,9,5,7],[2,7,0,9],[5,7,4,9]],k:'x..x..x...x.x...',s:'....x.......x..x',h:'x.xxx.xxx.xxx.xx',ba:'x..x.xx.x..x.x.x',ac:'..x..x....x..x..',le:'cle',i:'touche'},
 {n:'Ventoux Détente',g:'Guitare et calme',b:[78,86],sw:.22,pr:[[0,9,5,7],[0,4,5,7],[9,5,0,7],[0,2,5,7]],k:'x.........x.....',s:'........x.......',h:'..x...x...x...x.',ba:'x.....x.x.......',ac:'x.x.xx.xx.x.xx.x',le:'flute',i:'guitare',ar:1},
 {n:'Cour Électro',g:'Électro',b:[122,126],sw:0,pr:[[9,5,0,7],[9,9,5,7],[2,9,5,7],[9,7,5,5]],k:'x...x...x...x...',s:'....x.......x...',h:'..x...x...x...xx',ba:'..x...x...x..xx.',ac:'x..x..x...x..x..',le:'synthe',i:'nappe',po:1},
 {n:'Rock Toupie',g:'Rock',b:[126,138],sw:0,pr:[[0,0,5,7],[9,5,0,7],[0,10,5,0],[2,5,0,7]],k:'x..x..x.x..x....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',ba:'x.x.x.x.x.x.x.x.',ac:'x..x..x.x.x..x..',le:'sature',i:'sature'}];
const RDO={i:-1,on:0,F:[],f:0};
const hzN=n=>440*2**((n-69)/12);
function sonRad(){if(RDO.g||!ac)return !!RDO.g;const g=RDO.g=ac.createGain(),c=ac.createDynamicsCompressor(),h=ac.createBiquadFilter(),l=ac.createBiquadFilter();g.gain.value=0;/* le son d'un autoradio : un peu moins de graves et d'aigus */h.type='highpass';h.frequency.value=60;l.type='lowpass';l.frequency.value=9500;c.threshold.value=-16;c.ratio.value=4;RDO.e=ac.createGain();RDO.e.connect(h).connect(l).connect(c).connect(g).connect(ac.destination);
  const n=ac.sampleRate,b=RDO.b=ac.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const ir=ac.createBuffer(2,n*1.3|0,n);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*(1-i/q.length)**3.2}const cv=ac.createConvolver();cv.buffer=ir;RDO.r=ac.createGain();RDO.r.gain.value=.22;RDO.r.connect(cv).connect(RDO.e);return true}
/* ---- les instruments ---- */
const env_=(t,a,v,d,s=.0001)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(Math.max(s,.0001),t+a+d);g.connect(RDO.e);return g},
 osc=(ty,f,t,d,g,de=0)=>{const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);o.detune.value=de;o.connect(g);o.start(t);o.stop(t+d);return o},
 bruitR=(t,d,v,ty,f,q=.7)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=env_(t,.001,v,d);s.buffer=RDO.b;b.type=ty;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(g);s.start(t,Math.random()*.7,d+.05)},
 filtre=(t,g,f0,f1,d,q=1)=>{const b=ac.createBiquadFilter();b.type='lowpass';b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);b.connect(g);return b};
const INST={caisse(t,v){const g=env_(t,.002,.85*v,.26),o=osc('sine',135,t,.32,g);o.frequency.exponentialRampToValueAtTime(44,t+.11)},claire(t,v){bruitR(t,.17,.34*v,'bandpass',1900,.6);osc('triangle',188,t,.12,env_(t,.001,.24*v,.09))},charley(t,v,o){bruitR(t,o?.2:.04,.11*v,'highpass',7800)},
 basse(t,n,d,v,s){const g=env_(t,.006,.36*v,d),b=filtre(t,g,s?900:520,s?240:150,d,2);osc(s?'sawtooth':'triangle',hzN(n),t,d+.05,b);osc('sine',hzN(n),t,d+.05,g)},
 touche(t,n,d,v){const g=env_(t,.004,.085*v,d*1.5);g.connect(RDO.r);osc('sine',hzN(n),t,d*1.6,g);osc('sine',hzN(n)*2.002,t,d*.8,env_(t,.002,.03*v,d*.5));osc('triangle',hzN(n),t,d*1.4,g,5)},
 guitare(t,n,d,v){const g=env_(t,.003,.13*v,.9);g.connect(RDO.r);const b=filtre(t,g,3400,500,.5,.6);osc('sawtooth',hzN(n),t,1,b);osc('triangle',hzN(n)*1.003,t,1,g)},
 nappe(t,n,d,v){const g=env_(t,.012,.075*v,d*1.1);g.connect(RDO.r);const b=filtre(t,g,2600,600,d,3);for(const e of [-9,9])osc('sawtooth',hzN(n),t,d*1.2,b,e)},
 sature(t,n,d,v){const g=env_(t,.004,.05*v,d*1.5),b=filtre(t,g,2300,1100,d*1.4,1);for(const [m,e] of [[1,-6],[1.5,5],[2,0]])osc('sawtooth',hzN(n-12)*m,t,d*1.6,b,e);osc('square',hzN(n-12),t,d*1.6,b,8)},
 cle(t,n,d,v){const g=env_(t,.01,.075*v,d*1.3);g.connect(RDO.r);const b=filtre(t,g,2800,900,d,2);osc('square',hzN(n),t,d*1.4,b);osc('sawtooth',hzN(n),t,d*1.4,b,7)},
 flute(t,n,d,v){const g=env_(t,.045,.1*v,d*1.4);g.connect(RDO.r);const o=osc('triangle',hzN(n),t,d*1.6,g),l=ac.createOscillator(),k=ac.createGain();l.frequency.value=5.2;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(hzN(n)*.006,t+.3);l.connect(k).connect(o.frequency);l.start(t);l.stop(t+d*1.6)},
 synthe(t,n,d,v){const g=env_(t,.006,.06*v,d*1.2);g.connect(RDO.r);const b=filtre(t,g,4200,700,d,6);for(const e of [-12,0,12])osc('sawtooth',hzN(n),t,d*1.3,b,e)}};
/* ---- un morceau : une tonalité, une suite d'accords, deux motifs qui se répondent ---- */
const GAMME=[0,2,4,5,7,9,11],PENTA=[0,2,4,7,9];
function composeR(st){const h=()=>Math.random(),motif=()=>{const L=[];let t=0,n=2+Math.floor(h()*4);while(t<32){const d=[2,2,3,4,1,2,6][Math.floor(h()*7)];if(h()<.72)L.push([t,n,Math.min(d,32-t)]);n=lim(n+Math.floor(h()*5)-2,0,9);t+=d}return L},p=()=>st.pr[Math.floor(h()*st.pr.length)];return{bpm:st.b[0]+h()*(st.b[1]-st.b[0]),to:55+Math.floor(h()*8),A:p(),B:p(),m:[motif(),motif(),motif()],st,p:0,ho:h()<.5}}
const accordR=(M,d)=>{/* accord construit sur la gamme : mineur ou majeur selon le degré */const mi=[2,4,9,11].includes(d),r=M.to+d;return[r,r+(mi?3:4),r+7,...(M.st.i==='sature'?[]:[r+(d===0||d===5?11:10)])]};
/* chaque note est fabriquée une seule fois, puis rejouée comme un enregistrement : le téléphone n'a presque rien à calculer */
const SONS=new Map();let _liste=null;const DEC=Object.fromEntries(['caisse','claire','charley'].map(k=>[k,1]));
function note_(k,t,a,b,c,d){const p=DEC[k],v=p?a:c,q=p?[k,b?1:0]:[k,a,Math.round(b*100)/100,d?1:0],id=q.join();if(_liste){_liste.set(id,q);return}const s=SONS.get(id);if(!s)return;const n=ac.createBufferSource(),g=ac.createGain();n.buffer=s.b;g.gain.value=v;n.connect(g).connect(RDO.e);if(s.w)g.connect(RDO.r);n.start(t)}
function fabrique([k,a,d,s]){const p=DEC[k],R0=ac,e0=RDO.e,r0=RDO.r,sec=p?.45:k==='guitare'?1.05:d*1.75+.12,O=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,Math.ceil(R0.sampleRate*sec),R0.sampleRate),w=O.createGain();let m=0;w.gain.value=0;const c=w.connect;ac=O;RDO.e=O.destination;RDO.r=w;try{if(p)INST[k](.001,1,a);else INST[k](.001,a,d,1,s);m=!p&&k!=='basse'&&k!=='sature'}finally{ac=R0;RDO.e=e0;RDO.r=r0}return new Promise((f,x)=>{O.oncomplete=e=>f({b:e.renderedBuffer,w:m});const q=O.startRendering();if(q&&q.catch)q.catch(x)})}
/* un morceau est prêt quand toutes ses notes le sont */
async function prepare(st){const M=composeR(st),L=_liste=new Map();try{for(let i=0;i<16*48;i++)pasR(M,0,60/M.bpm/4)}finally{_liste=null}M.p=0;if(SONS.size>420)for(const k of [...SONS.keys()].slice(0,200))SONS.delete(k);for(const [id,q] of L)if(!SONS.has(id)){SONS.set(id,await fabrique(q));if(RDO.i>=0&&STATIONS[RDO.i]!==st)return null}return M}
function pasR(M,t,dp){const s=M.p%16,me=Math.floor(M.p/16),ph=Math.floor(me/8)%4,S=M.st,intro=me<2,calme=ph===2&&S.po&&me%8<4,D=(ph===1||ph===3?M.B:M.A)[me%4],A=accordR(M,D),bas=M.to+D-(D>4?24:12)-(M.to>58?12:0),fin=me%8===7,T=t+(s%2?S.sw*dp:0),h=.92+.12*Math.random();
  if(!intro&&!calme&&S.k[s]==='x')note_('caisse',T,1);if(!intro&&(S.s[s]==='x'||fin&&s>12))note_('claire',T,(S.i==='guitare'?.45:.9)*(fin&&s>12?.6:1));if(S.h[s]==='x'&&!calme)note_('charley',T,(s%4?.7:1)*h,s===14&&me%2);
  if(!intro&&S.ba[s]==='x')note_('basse',T,bas+(s===10&&me%2?12:s===13?7:0),dp*(S.i==='guitare'?3.4:1.7),1,S.po||S.i==='sature');
  if(S.ac[s]==='x'){if(S.ar)note_(S.i,T,A[[0,2,1,3,2,1,3,2][Math.floor(s/2)%8]]+(s>8?12:0),dp*3,h);else for(const n of A)note_(S.i,T,n+(S.i==='sature'?0:12)-(n>69?12:0),dp*(S.i==='sature'?2.2:1.6),h*(s?.85:1))}
  if(!intro&&ph!==2||calme){const mo=M.m[ph===3?2:me%4<2?0:1],q=(me%2)*16+s;for(const [a,n,d] of mo)if(a===q){let x=M.to+12+PENTA[n%5]+12*Math.floor(n/5);if(!(q%8))x=A.map(k=>k+12).reduce((b,k)=>Math.abs(k-x)<Math.abs(b-x)?k:b);note_(S.le,T,x,dp*d*.92,h)}}
  M.p++}
/* ---- à chaque image ---- */
const radioOk=()=>V&&V!==pieton&&G.c&&!FILM&&!EMB;
function radio(){if(!ac)return;const on=RDO.on&&radioOk()&&!S.muet&&!G.pause&&!document.hidden;if(!RDO.g){if(!on||!sonRad())return}const v=on?(vueN===2?.62:.46)*(window.speechSynthesis&&speechSynthesis.speaking?.3:1):0;if(RDO.v!==v){RDO.v=v;RDO.g.gain.setTargetAtTime(v,ac.currentTime,.12)}
  if(RDO.mp){if(on===!!RDO.mp.pz){RDO.mp.pz=!on;RDO.mp.n.playbackRate.setValueAtTime(on?1:0,ac.currentTime+.05)}return}
  const s=STATIONS[RDO.i];if(!on||!s){RDO.t=0;return}if(RDO.M&&RDO.M.st===s&&RDO.M.p>=16*48){RDO.M=null;RDO.t=0}if((!RDO.M||RDO.M.st!==s||RDO.M.p>16*40)&&!(RDO.N&&RDO.N.st===s)&&RDO.pr!==s){RDO.pr=s;prepare(s).then(M=>{if(RDO.pr===s)RDO.pr=null;if(M)RDO.N=M}).catch(()=>{setTimeout(()=>{if(RDO.pr===s)RDO.pr=null},4000)})}if(!RDO.M||RDO.M.st!==s){if(RDO.N&&RDO.N.st===s){RDO.M=RDO.N;RDO.N=null;RDO.t=0}else return}if(!RDO.t||RDO.t<ac.currentTime-.3)RDO.t=ac.currentTime+.08;let n=0;while(RDO.t<ac.currentTime+.22&&n++<8){const dp=60/RDO.M.bpm/4;pasR(RDO.M,RDO.t,dp);RDO.t+=dp}}
function grese(){if(sonRad())bruitR(ac.currentTime,.28,.16,'bandpass',2600,.5)}
/* un appui : la station suivante, puis ses propres musiques s'il y en a, puis éteinte */
function radioSuiv(){son();arreteF();const n=STATIONS.length+(RDO.F.length?1:0);if(!RDO.on&&RDO.i<0)RDO.i=0;else RDO.i++;if(RDO.i>=n){RDO.i=-1;RDO.on=0}else RDO.on=1;S.rad=RDO.i;garde();RDO.t=0;$('rad').classList.toggle('on',!!RDO.on);if(!RDO.on)return dit('Radio éteinte','',1.6);if(S.muet)return dit('Le son du jeu est coupé','',2.4);grese();if(RDO.i===STATIONS.length)return joueF();const s=STATIONS[RDO.i];dit(`Radio : ${s.n}, ${s.g.toLowerCase()}`,'',2.4)}
/* ---- mes musiques ---- */
function arreteF(){const m=RDO.mp;RDO.mp=null;if(m){m.n.onended=null;try{m.n.stop()}catch(_){}}}
async function joueF(){const f=RDO.F[RDO.f%RDO.F.length];if(!f||!sonRad())return;const k=RDO.k=(RDO.k||0)+1,nom=f.name.replace(/\.[a-z0-9]+$/i,'').slice(0,40);dit(`Radio : ${nom}`,'',2.6);try{const b=await ac.decodeAudioData(await f.arrayBuffer());if(k!==RDO.k||RDO.i!==STATIONS.length||!RDO.on)return;arreteF();const n=ac.createBufferSource();n.buffer=b;n.connect(RDO.e);n.start();n.onended=()=>{RDO.mp=null;RDO.f++;if(RDO.on&&RDO.i===STATIONS.length)joueF()};RDO.mp={n,pz:false}}catch(_){dit('Ce morceau ne peut pas être lu','mal',2.6);RDO.F=RDO.F.filter(x=>x!==f);if(RDO.F.length)joueF();else{RDO.i=-1;RDO.on=0;$('rad').classList.remove('on')}}}
function mesMusiques(){const i=document.createElement('input');i.type='file';i.accept='audio/*';i.multiple=true;i.onchange=()=>{const l=[...i.files];if(!l.length)return;son();arreteF();RDO.F=l;RDO.f=0;RDO.i=STATIONS.length;RDO.on=1;$('rad').classList.add('on');if(radioOk())joueF();else{RDO.at=1;dit('Vos musiques joueront dans le véhicule','bien',3)}};i.click()}
/* en montant à bord, la radio reprend là où on l'avait laissée */
function radioBord(){if(RDO.i<0&&S.rad>=0&&S.rad<STATIONS.length&&!RDO.vu){RDO.vu=1;RDO.i=S.rad;RDO.on=1}if(RDO.at){RDO.at=0;joueF()}$('rad').classList.toggle('on',!!RDO.on)}
