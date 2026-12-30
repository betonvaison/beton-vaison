'use strict';
/* Le sol de la centrale. La photo aérienne gardait l'ombre d'anciens tas et bâtiments : dans la cour, elle est remplacée par un sol dessiné.
   Béton propre là où l'indique le plan du client, terrain calcaire tassé partout ailleurs, usure sur le passage des camions. */
const TERR={x:-60,z:-140,L:200,N:512};
/* les points sont ceux du plan envoyé par le client (hangar, bassins, bureau, cases, centrale) */
const pdc=(a,b)=>[20+(a-650)*.1092,-50.5+(b-550)*.1092];
const BETONNE=[[462,425],[520,405],[560,392],[688,392],[722,440],[768,515],[812,560],[880,630],[888,672],[850,770],[806,868],[640,796],[612,742],[560,772],[500,790],[440,700],[430,560],[418,505],[478,488]].map(p=>pdc(...p));
const ORNIERES=[[[905,1030],[955,965],[950,860],[885,770],[735,630],[650,575],[560,568]],[[735,630],[640,500],[560,340],[530,190],[640,95],[720,70]],[[885,770],[720,760],[610,655],[520,640]],[[950,860],[985,740],[965,610],[880,470],[800,300],[770,90]],[[965,610],[930,480],[850,380]],[[640,500],[560,430],[440,330]],[[610,655],[560,470],[430,250]]].map(l=>l.map(p=>pdc(...p)));
/* deux coins hors de la cour où la photo garde des ombres : entre la centrale et le chemin, et sous le bout du chemin */
const BORDS=[[[330,650],[430,600],[535,800],[600,850],[585,885],[530,885],[465,830],[380,745]],[[830,1062],[900,1052],[945,1100],[1010,1190],[960,1260],[860,1230],[790,1130]]].map(l=>l.map(p=>pdc(...p)));
function masqueSol(){const {x,z,L,N}=TERR,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true}),k=N/L;g.fillStyle='#000';g.fillRect(0,0,N,N);g.lineCap=g.lineJoin='round';
  for(const l of ORNIERES)for(const [d,w,a] of [[0,4.6,.13],[0,3.4,.12],[-1.02,1,.2],[1.02,1,.2],[-1.02,.6,.22],[1.02,.6,.22]]){g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=w*k;g.beginPath();const P=lisse(l);P.forEach((p,i)=>{const q=P[Math.min(P.length-1,i+1)],o=P[Math.max(0,i-1)],m=Math.hypot(q[0]-o[0],q[1]-o[1])||1,X=(p[0]-(q[1]-o[1])/m*d-x)*k,Z=(p[1]+(q[0]-o[0])/m*d-z)*k;i?g.lineTo(X,Z):g.moveTo(X,Z)});g.stroke()}
  const D=g.getImageData(0,0,N,N),d=D.data;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=x+(i+.5)/k,Z=z+(j+.5)/k,o=(j*N+i)*4,b=X>-20&&X<60&&Z>-75&&Z<-10?-dedans(BETONNE,X,Z):-9;let q=-dedans(COUR,X,Z);if(X>-20&&X<70&&Z>-50&&Z<35)for(const b of BORDS)q=Math.max(q,-dedans(b,X,Z)+1);if(X>-30&&X<56&&Z>-45&&Z<30)q=Math.min(q,(.2-talusH(X,Z))*14);d[o+2]=d[o];d[o]=255*lim(.5+b/12,0,1);d[o+1]=255*lim(.5+q/24,0,1);d[o+3]=255}
  g.putImageData(D,0,0);const t=new T3.CanvasTexture(c);t.colorSpace='';t.flipY=false;t.anisotropy=8;return t}
const SOL_COUR=`{vec3 mq=texture2D(masq,(vWp.xz-vec2(-60.,-140.))/200.).rgb;float dq=(mq.g-.5)*24.;if(dq>-7.){
  vec3 a1=texture2D(mati,vWp.xz*.13+.4).rgb,a2=texture2D(mati,vWp.zx*.029+.2).rgb,a3=texture2D(mati,vWp.xz*.62).rgb,a4=texture2D(mati,vWp.xz*.0091+.6).rgb;float us=mq.b;
  /* terrain calcaire tassé : grandes nuances douces, cailloux de près, quelques herbes au bord */
  float po=smoothstep(.0,.5,us+(a1.b-.5)*.5);vec3 gr=mix(vec3(.46,.405,.295),vec3(.53,.478,.365),smoothstep(.3,.7,a2.r*.6+a4.b*.4));gr*=1.+(a2.b-.5)*.32+(a4.r-.5)*.34+(a1.r-.5)*.4+(a3.b-.5)*.5+(t4.r*.4+t4.b*.6-.5)*.75*pr;gr=mix(gr,gr*vec3(.84,.83,.81),po);
  float he=smoothstep(9.,1.,dq)*smoothstep(.5,.72,a1.g*.55+a2.g*.45+(.5-us)*.1);gr=mix(gr,vec3(.17,.2,.085)*(.6+.9*a3.r),he*.6);
  /* béton propre et uni, sans joint ni trace ; un peu de poussière du terrain tout au bord */
  float d0=(mq.r-.5)*12.,db=d0+(a1.b-.5)*1.1+(a3.b-.5)*.5,kb=smoothstep(-.05,.14,db);if(d0>-1.5){
    vec3 be=vec3(.352,.35,.332)*(.62+.42*a3.b+.34*a2.b);be*=1.+(a4.r-.5)*.16+(a1.r-.5)*.1+(t4.b-.5)*.3*pr;
    float du=.03+.45*smoothstep(2.2,.0,db)*smoothstep(.34,.62,a1.b*.5+a2.r*.5);be=mix(be,gr*.94,du);gr=mix(gr,be,kb);}
  diffuseColor.rgb=mix(diffuseColor.rgb,gr,smoothstep(-3.,2.5,dq+(a1.b-.5)*5.+(a2.r-.5)*6.));}}`;
function solCour(m){const a=m.onBeforeCompile,k=m.customProgramCacheKey,t=masqueSol();m.onBeforeCompile=(s,r)=>{a.call(m,s,r);s.uniforms.masq={value:t};s.fragmentShader=s.fragmentShader.replace('uniform sampler2D mati;','uniform sampler2D mati;uniform sampler2D masq;').replace('/*COUR*/',SOL_COUR)};m.customProgramCacheKey=()=>'cour'+k.call(m);return m}
