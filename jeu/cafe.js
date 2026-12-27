'use strict';
/* Le café de l'accueil : la secrétaire va à la machine derrière elle, le prépare, met le sucre demandé et vous le tend. */
/* e : 0 rien, 4 choix du sucre, 1 préparation, 2 elle le tend, 3 vous le buvez ; k : étape de la préparation */
const CAF={e:0,t:0,bu:0,k:0,su:0,lib:1},POSTE=[2.75,1.85],DEVANT=[3.36,1.45],TENDRE=[3.3,2.04],BEC=[3.84,1.075,.98];
/* un gobelet en plastique blanc : paroi fine, nervures, bord roulé, café dedans */
function gobelet(){const g=new T3.Group(),n=32,H_=.078,ray=y=>.0232+.0118*y/H_,P=[[0,.0032],[.0195,.0032],[.0212,0],[.0228,.0006]];for(let i=0;i<=26;i++){const y=.002+i/26*(H_-.006),s=y/H_,c=s>.22&&s<.8?.00075*Math.sin((s-.22)/.58*Math.PI*14):0;P.push([ray(y)+c+(s>.8?.0011:0),y])}
  P.push([ray(H_)+.0009,H_-.002],[ray(H_)+.0026,H_-.0012],[ray(H_)+.003,H_+.0004],[ray(H_)+.0018,H_+.0018],[ray(H_)-.0002,H_+.001]);const bord=P.length;for(let i=0;i<=6;i++){const y=H_-.002-(H_-.006)*i/6;P.push([ray(y)-.0011,y])}P.push([0,.004]);
  const p=[],c=[],I=[],m=P.length;for(let i=0;i<m;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(m-1,i+1)],nr=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nr,ny)||1;for(let j=0;j<=n;j++){const t=j/n*TAU,x=Math.cos(t),z=Math.sin(t);p.push(P[i][0]*x,P[i][1],P[i][0]*z);const e=Math.max(0,(nr*x*.62+nr*z*.45)/l),h=ny/l,d=i>=bord?mix(.62,.93,P[i][1]/H_):.8+.17*e+.06*h;c.push(d,d*.995,d*.98)}}
  for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;I.push(a,b,a+1,b,b+1,a+1)}const q=new T3.BufferGeometry();q.setAttribute('position',new T3.Float32BufferAttribute(p,3));q.setAttribute('color',new T3.Float32BufferAttribute(c,3));q.setIndex(I);const o=new T3.Mesh(q,matB('gob',()=>new T3.MeshBasicMaterial({vertexColors:true,side:T3.DoubleSide})));o.castShadow=true;g.add(o);
  const k=g.ca=new T3.Mesh(new T3.CircleGeometry(1,28),matB('kfe',()=>new T3.MeshBasicMaterial({map:toile(128,128,x=>{const d=x.createRadialGradient(64,64,6,64,64,64);d.addColorStop(0,'#3b2010');d.addColorStop(.72,'#2c160a');d.addColorStop(.86,'#7d4f28');d.addColorStop(1,'#a87a48');x.fillStyle=d;x.fillRect(0,0,128,128);x.fillStyle='rgba(190,140,90,.5)';for(let i=0;i<14;i++){const a=i*2.4,r=44+i%3*6;x.beginPath();x.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,1.5+i%3,0,7);x.fill()}})})));k.rotation.x=-Math.PI/2;g.add(k);g.niv=v=>{const y=.006+.056*v;k.visible=v>.02;k.position.y=y;k.scale.setScalar(ray(y)-.0012)};g.niv(1);
  g.ag=new Lot().box(0,0,0,.0045,.105,.0014,'#d9b98a').fin(matB('agi',()=>new T3.MeshBasicMaterial({vertexColors:true})));g.ag.position.set(.006,.006,.004);g.ag.rotation.set(.12,0,-.2);g.ag.visible=false;g.add(g.ag);
  g.va=[0,1,2].map(()=>{const v=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:matB('vap',()=>toile(64,64,x=>{const d=x.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'rgba(255,255,255,.55)');d.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=d;x.fillRect(0,0,64,64)})),transparent:true,depthWrite:false,color:'#c9cfd2'}));g.add(v);return v});scene.add(g);return g}
const _pq=new T3.Quaternion();function vapeur(g,on){g.va.forEach((v,i)=>{const t=(temps*.5+i/3)%1;v.visible=!!on;if(!on)return;v.position.set(.008*Math.sin(temps*2+i*2),.08+t*.11,.008*Math.cos(temps*1.7+i));g.getWorldQuaternion(_pq);v.quaternion.copy(_pq.invert()).multiply(cam.quaternion);v.scale.setScalar(.03+t*.05);v.material.opacity=.4*Math.sin(t*Math.PI)})}
/* pose le gobelet dans la pièce (repère de la salle), hors de toute main */
function pose_(g,a,h,b){if(g.parent!==scene)scene.add(g);const p=BUV.S.p(a,b);g.position.set(p[0],205+h,p[1]);g.rotation.set(0,.6,0)}
/* le coin café : meuble, machine, piles de gobelets, sucre */
function coinCafe(){const g=new T3.Group(),L=new Lot(),bx=(x,h,z,w,ht,d,c)=>L.box(x,h,z,w,ht,d,c),N='#24272a',I='#b9bec0';
  bx(3.82,.06,.27,1.12,.8,.44,'#e4e1dc');bx(3.82,0,.27,1.04,.06,.38,'#8b8a87');bx(3.82,.86,.27,1.16,.035,.48,'#b8966c');for(const x of [3.64,4.02]){bx(x+(x<3.8?.13:-.13),.62,.494,.012,.14,.012,'#6d6f70')}bx(3.82,.07,.491,.006,.77,.004,'#a9a6a1');
  /* machine à grains */
  bx(3.84,.895,.25,.32,.02,.42,N);bx(3.84,.915,.15,.32,.4,.22,N);bx(3.84,1.155,.3,.32,.16,.32,'#2e3235');bx(3.84,1.315,.25,.28,.012,.34,'#191b1d');L.cyl(3.84,1.325,.22,.1,.125,.11,'#5b4636',20).cyl(3.84,1.435,.22,.128,.128,.012,N,20);bx(3.84,.935,.38,.24,.014,.16,I);for(let i=0;i<6;i++)bx(3.75+i*.036,.949,.38,.012,.003,.14,'#5c6265');bx(3.84,1.105,.4,.075,.05,.05,I);for(const s of [-1,1])L.cyl(3.84+s*.014,1.085,.4,.006,.008,.022,'#8f9699',10);bx(3.78,1.2,.461,.13,.075,.004,'#0d2c1b');bx(3.95,1.215,.461,.03,.03,.006,'#38c96c');bx(3.95,1.172,.461,.03,.03,.006,'#d9dcdc');bx(4.02,.915,.16,.03,.3,.2,'#7f959e');
  /* gobelets empilés, sucre, touillettes */
  for(const [x,z,n] of [[3.38,.2,9],[3.47,.27,6]]){L.cyl(x,.895,z,.0232,.035,.078,'#f3f3ef',22);for(let i=1;i<n;i++)L.cyl(x,.895+.078+(i-1)*.011,z,.0335,.036,.0095,i%2?'#dfdfda':'#f6f6f2',22);L.cyl(x,.895+.078+(n-1)*.011-.001,z,.031,.031,.001,'#c9c9c3',22)}
  bx(3.42,.895,.4,.13,.055,.09,'#d9dcdc');for(let i=0;i<8;i++)bx(3.375+(i%4)*.03,.94+(i>3?.006:0),.383+(i>3?.034:0),.02,.02,.02,'#fbfbf7',i*.4);L.cyl(4.2,.895,.36,.032,.035,.085,'#0b7a38',18);for(let i=0;i<9;i++)L.poutre([4.2+.018*Math.cos(i*2.3),.93,.36+.018*Math.sin(i*2.3)],[4.2+.034*Math.cos(i*2.3),1.05,.36+.034*Math.sin(i*2.3)],.004,'#d9b98a');
  const m=L.fin(matB('coin',()=>new T3.MeshBasicMaterial({vertexColors:true})));ombreFace(m);m.position.z=.58;g.add(m);{const o=BUV.S.p(0,0),u=BUV.S.p(1,0),w=BUV.S.p(0,1);new T3.Matrix4().makeBasis(new T3.Vector3(u[0]-o[0],0,u[1]-o[1]),_ax.set(0,1,0),new T3.Vector3(w[0]-o[0],0,w[1]-o[1])).setPosition(o[0],205,o[1]).decompose(g.position,g.quaternion,g.scale)}scene.add(g);
  g.jet=new Lot().cyl(-.014,0,0,.0016,.0022,1,'#2c160a',8).cyl(.014,0,0,.0016,.0022,1,'#2c160a',8).fin(matB('coin'));g.jet.visible=false;g.add(g.jet);g.mor=[0,1].map(()=>{const c=new T3.Mesh(new T3.BoxGeometry(.015,.015,.015),new T3.MeshBasicMaterial({color:'#fbfaf5'}));c.visible=false;scene.add(c);return c});return g}
/* éclairage simple cuit dans les couleurs : chaque face un peu plus claire ou plus sombre selon son orientation */
function ombreFace(m){const n=m.geometry.attributes.normal,c=m.geometry.attributes.color;for(let i=0;i<n.count;i++){const k=.8+.2*Math.max(0,n.getY(i))+.08*n.getZ(i)-.05*Math.abs(n.getX(i));c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)}c.needsUpdate=true}
/* ---------- Ce qu'on peut répondre au comptoir ---------- */
function cafeB(){const C=CAF,sucre=n=>()=>{C.su=n;C.e=1;C.k=1;C.t=0;C.bu=1;SEC.i=0;dire(n?`${n===1?'Un sucre':'Deux sucres'}, c'est noté. Je vous le prépare.`:'Sans sucre, très bien. Je vous le prépare.','La secrétaire',3.5)};
  return C.e===0&&!C.bu?[['Un café','v',()=>{C.e=4;C.t=0;dire('Avec plaisir ! Vous prenez du sucre ?','La secrétaire',8)}]]:C.e===4?[['Sans','v',sucre(0)],['1 sucre','v',sucre(1)],['2 sucres','v',sucre(2)]]:C.e===2?[['Prendre','v',()=>{C.e=3;C.t=0;C.de=null}]]:[]}
/* ---------- La scène, image par image ---------- */
function cafe(dt){const C=CAF,S=BUV.S,E=SEC;if(!E||!S)return;C.t+=dt;C.co=C.co||coinCafe();C.co.visible=BUV.g.visible;const T=C.g=C.g||gobelet(),W=(...a)=>S.p(...a),suite=k=>{C.k=k;C.t=0},vers=(p,v=5)=>{E.cap+=ang(Math.atan2(p[1]-E.z,p[0]-E.x),E.cap)*Math.min(1,dt*v)};
  if(C.e&&(V!==pieton||!dansBureau(pieton.x,pieton.z))){C.e=0;C.k=0;lache_(pieton);pieton.geste=''}
  T.visible=C.e===3||C.e===2||C.e===1&&C.k>1;C.co.jet.visible=false;for(const m of C.co.mor)m.visible=false;
  if(C.e===1){const poste=()=>{E.v=0;foulee(E,dt)};
    if(C.k===1){E.geste='';if(promene(E,[W(3.05,1.65),W(...DEVANT)],dt,1.3)){suite(2);T.niv(0);T.ag.visible=false}}
    else if(C.k===2){vers(W(BEC[0],BEC[2]));E.geste=C.t<1?'sert':'';poste();pose_(T,BEC[0],.953,BEC[2]);const v=lim((C.t-1.2)/3.4,0,1);T.niv(v);if(C.t>1&&!C.br){C.br=1;bip(140,3.6,'sawtooth',.008)}if(v>0&&v<1){const y=.953+.006+.056*v;C.co.jet.visible=true;C.co.jet.position.set(BEC[0],y,BEC[2]);C.co.jet.scale.y=1.086-y}if(C.t>5){C.br=0;suite(3)}}
    else if(C.k===3){vers(W(BEC[0],BEC[2]));E.geste='sert';poste();if(C.t>.55){suite(C.su?4:5);E.i=0}}
    else if(C.k===4){vers(W(3.3,4));E.geste='porte';poste();tient(E,T);E.g.updateMatrixWorld(true);for(let i=0;i<C.su;i++){const t=C.t-.6-i*.8,m=C.co.mor[i];if(t>-.35&&t<.32){m.visible=true;T.getWorldPosition(m.position);const h=t<0?.17:Math.max(.05,.17-4.9*t*t*1.2);m.position.y+=h;m.rotation.set(t*3,t*5,.3)}else if(t>=.32&&!(C.pl>i)){C.pl=i+1;bip(900,.04,'sine',.03)}}if(C.t>.6+C.su*.8)T.ag.visible=true;if(T.ag.visible)T.ag.rotation.y=C.t*9;if(C.t>1.6+C.su*.8){C.pl=0;T.ag.rotation.y=.4;suite(5);E.i=0}}
    else{E.geste='porte';const f=promene(E,[W(3.2,1.7),W(...TENDRE)],dt,1.2);tient(E,T);if(f){C.e=2;C.t=0;dire(estClient()?'Voilà votre café. Attention, c\'est chaud.':'Voilà, tout chaud. Bonne route !','La secrétaire',5)}}}
  if(C.e===2){vers([pieton.x,pieton.z]);E.geste='tend';E.v=0;foulee(E,dt);tient(E,T)}
  if(C.e===3){const P=pieton;if(!C.de){T.updateWorldMatrix(true,false);C.de=T.getWorldPosition(new T3.Vector3());lache_(E);E.geste='';E.i=0;C.k=6}
    P.cap+=ang(Math.atan2(E.z-P.z,E.x-P.x),P.cap)*Math.min(1,dt*4);P.geste=C.t<1.3?'tend':C.t<2.2?'porte':'boit';poseH(P,P.ph,P.am||0,0);const b=P.geste==='boit'?.7*(P.bk||0):0;tient(P,T,b);if(C.t<.7){P.g.updateMatrixWorld(true);const f=T.getWorldPosition(new T3.Vector3()),k=doux(0,.7,C.t);scene.add(T);T.position.lerpVectors(C.de,f,k);T.rotation.set(0,.6,0)}T.niv(1-.8*doux(2.5,10,C.t));
    if(C.t>10.5){C.e=0;P.geste='';lache_(P);scene.add(T);T.visible=false;dire('Merci, ça fait du bien.',estClient()?'Vous':'Le chauffeur',3)}}
  else if(pieton.geste&&C.e!==3)pieton.geste='';
  /* elle retourne à son poste */
  if(C.k===6||C.e===0&&ecart(E.x,E.z,...W(...POSTE))>.35){lache_(E);if(!E.geste||E.geste==='porte'||E.geste==='tend')E.geste='';if(C.k!==6){C.k=6;E.i=0}if(promene(E,[W(3.05,1.6),W(...POSTE)],dt,1.2))C.k=0}
  else if(!C.k&&C.e!==1)vers(W(3.1,4),2);
  vapeur(T,T.visible&&(C.e!==1||C.k>2)&&!(C.e===3&&C.t>8));
  /* le client à l'accueil a le sien */
  const L=VIE.cli,on=L&&L.e==='guichet'&&L.t>8&&L.p.g.visible;C.h=C.h||gobelet();C.h.visible=!!on;if(on){tient(L.p,C.h,.7*(L.p.bk||0));vapeur(C.h,1)}}
