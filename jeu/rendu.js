'use strict';
/* L'image : ciel et nuages calculés, soleil selon l'heure, ombres proches et lointaines, creux ombrés, halo, rayons, étalonnage.
   La finesse s'ajuste en continu pour garder une image fluide. */
const T3=THREE,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,doux=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x)},hz=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)},ecart=(x,z,X,Z)=>Math.hypot(x-X,z-Z);
const TEMPS={value:0},CIELU={uS:{value:new T3.Vector3(0,1,0)},uZ:{value:new T3.Color()},uH:{value:new T3.Color()},uC:{value:new T3.Color()},uB:{value:null},uT:TEMPS,uD:{value:1},uA:{value:0}};
/* ---------- Morceaux de matière communs à tout le jeu ---------- */
{const K=T3.ShaderChunk;
  /* deux cartes d'ombre pour un seul soleil : très fine près de nous, plus large au loin */
  K.shadowmap_pars_fragment+=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
float ombreLoin(sampler2D m,vec2 sz,float bi,vec4 c){vec3 p=c.xyz/c.w;p.z+=bi;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;vec2 t=p.xy*sz-.5,f=fract(t);t=(floor(t)+.5)/sz;vec2 e=1./sz;
return mix(mix(texture2DCompare(m,t,p.z),texture2DCompare(m,t+vec2(e.x,0.),p.z),f.x),mix(texture2DCompare(m,t+vec2(0.,e.y),p.z),texture2DCompare(m,t+e,p.z),f.x),f.y);}
#endif`;
  const a=K.lights_fragment_begin,i=a.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'),j=a.indexOf('#if ( NUM_RECT_AREA_LIGHTS');
  K.lights_fragment_begin=a.slice(0,i)+`#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
{DirectionalLight dl=directionalLights[0];getDirectionalLightInfo(dl,directLight);
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
if(receiveShadow){DirectionalLightShadow ds=directionalLightShadows[0];
#if NUM_DIR_LIGHT_SHADOWS > 1
vec3 sc=vDirectionalShadowCoord[0].xyz;float de=smoothstep(.43,.49,max(abs(sc.x-.5),abs(sc.y-.5))),o0=1.,o1=1.;
if(de<1.)o0=getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowBias,ds.shadowRadius,vDirectionalShadowCoord[0]);
if(de>0.){DirectionalLightShadow d2=directionalLightShadows[1];o1=ombreLoin(directionalShadowMap[1],d2.shadowMapSize,d2.shadowBias,vDirectionalShadowCoord[1]);}
directLight.color*=mix(o0,o1,de);
#else
directLight.color*=getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowBias,ds.shadowRadius,vDirectionalShadowCoord[0]);
#endif
}
#endif
RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
#endif
`+a.slice(j);
  /* brume : bleutée à mi-distance, puis la couleur de l'horizon */
  K.fog_fragment=`#ifdef USE_FOG
float bf=1.-exp(-vFogDepth*fogNear);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(vec3(.62,.84,1.16),vec3(1.),bf),bf);
#endif`}
/* relief fin tiré du grain des matières : la lumière accroche les pierres, l'herbe et l'enrobé */
const RELIEF=(h,f)=>`{float dz=length(vViewPosition),fo=${f}*(1.-smoothstep(10.,42.,dz));if(fo>.001){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hh=${h};vec2 dh=vec2(dFdx(hh),dFdy(hh));vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dh.x*r1+dh.y*r2);normal=normalize(abs(dt)*normal-fo*gr);}}`;
/* ---------- Ciel ---------- */
function bruitNuage(){const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n),R1=(i,j,p,s)=>hz(((i%p+p)%p)*1.7+((j%p+p)%p)*57.3+s*13.1),val=(u,v,p,s)=>{const X=u*p,Y=v*p,i=Math.floor(X),j=Math.floor(Y);let a=X-i,b=Y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(R1(i,j,p,s),R1(i+1,j,p,s),a),mix(R1(i,j+1,p,s),R1(i+1,j+1,p,s),a),b)};
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){const u=i/n,v=j/n;let a=0,b=0,w=.5;for(let o=0;o<6;o++){a+=w*val(u,v,4<<o,o);b+=w*(1-Math.abs(2*val(u,v,6<<o,o+9)-1));w*=.5}im.data[k]=255*a;im.data[k+1]=255*b;im.data[k+2]=255*val(u,v,32,30);im.data[k+3]=255}x.putImageData(im,0,0);const t=new T3.CanvasTexture(c);t.colorSpace='';t.wrapS=t.wrapT=T3.RepeatWrapping;return t}
const matCiel=()=>{CIELU.uB.value=CIELU.uB.value||bruitNuage();return new T3.ShaderMaterial({uniforms:CIELU,side:T3.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 vD;uniform vec3 uS,uZ,uH,uC;uniform sampler2D uB;uniform float uT,uD,uA;
float nu(vec2 p){vec3 a=texture2D(uB,p*.21+uT*vec2(.00045,.0002)).rgb,b=texture2D(uB,p*.83+uT*vec2(.0008,.0001)+.37).rgb;return a.r*.52+a.g*.2+b.g*.19+b.r*.13;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.),mu=max(dot(d,uS),0.);vec3 c=mix(uH,uZ,1.-pow(1.-y,3.2));c=mix(c,uH*1.12,exp(-y*9.)*.75);
c+=uC*(pow(mu,6.)*.09+pow(mu,48.)*.22+pow(mu,420.)*.6);
if(d.y>.015){vec2 p=d.xz/(d.y+.13);float n=nu(p),de=smoothstep(.54,.67,n);if(de>.002){float n2=nu(p+uS.xz/(uS.y+.25)*.055),om=exp(-max(0.,n2-.51)*5.5),ep=exp(-(n-.54)*3.2);vec3 lu=uC*(.62+.5*pow(mu,5.)*ep)+uZ*.35,ob=mix(uH,uZ,.3)*.74+uC*.1;vec3 q=mix(ob,lu,om*ep);q+=uC*pow(mu,10.)*(1.-de)*.7;float f=smoothstep(.015,.17,d.y);c=mix(c,mix(uH,q,f),de*f*.96);}
float ci=smoothstep(.5,.95,texture2D(uB,d.xz/(d.y+.3)*vec2(.16,.5)+.2).r+.12*texture2D(uB,d.xz/(d.y+.3)*vec2(.7,2.2)).g);c=mix(c,uC*.55+uH*.4,ci*.28*smoothstep(.08,.4,d.y)*(1.-de));}
c+=uC*uD*smoothstep(.99965,.99985,mu)*14.;if(d.y<0.)c=mix(c,uH*.75,smoothstep(0.,-.12,d.y));gl_FragColor=vec4(c,uA);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})};
/* ---------- Eau de la rivière : rides, reflet du ciel, éclats de soleil ---------- */
const matEau=()=>{const m=grene(new T3.MeshLambertMaterial({color:'#36564f',transparent:true}),''),av=m.onBeforeCompile;m.onBeforeCompile=s=>{av(s);Object.assign(s.uniforms,CIELU);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uS,uZ,uH,uC;uniform float uT;uniform sampler2D uB;').replace('#include <opaque_fragment>',`
vec2 q=vWp.xz;vec3 e1=texture2D(uB,q*.055+uT*vec2(.013,.006)).rgb,e2=texture2D(uB,q.yx*.19-uT*vec2(.02,.011)).rgb,e3=texture2D(mati,q*.23+uT*vec2(.05,.02)).rgb;
vec3 vv=normalize(cameraPosition-vWp);float dl=length(cameraPosition-vWp),ri=.55/(1.+dl*.02);vec3 nn=normalize(vec3((e1.r-.5)*.5+(e2.g-e2.r-.1)*.35+(e3.r-.5)*.4,1./ri,(e1.g-.6)*.5+(e2.b-.5)*.3+(e3.g-.5)*.4));
float fr=.03+.97*pow(1.-max(dot(vv,nn),0.),4.);vec3 rr=reflect(-vv,nn);rr.y=abs(rr.y);vec3 ci=mix(uH*.72,uZ*1.05,1.-pow(1.-rr.y,2.4));ci=mix(ci,uC*.55+uH*.3,smoothstep(.52,.75,texture2D(uB,rr.xz/(rr.y+.25)*.21).r)*.55);
float om=clamp(dot(reflectedLight.directDiffuse,vec3(1.))*6.,0.,1.);vec3 fo=outgoingLight*(.75+.6*e1.g);outgoingLight=mix(fo,ci*mix(.55,1.,om),clamp(fr*1.1,0.,1.))+uC*om*pow(max(dot(rr,uS),0.),320.)*5.;diffuseColor.a=.93;
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'eau';return m};
/* hauteur de l'eau : le point bas des environs, pour une surface plane d'une rive à l'autre */
const niveauEau=(x,z)=>{let m=1e9;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)m=Math.min(m,naturel(x+i*13,z+j*13));return m-.35},creuse=(x,z)=>{let n=0;for(const [a,b] of [[0,0],[5,0],[-5,0],[0,5],[0,-5]])if(couv(x+a,z+b)===5)n++;return n/5};
/* ---------- Herbe autour de la caméra ---------- */
const HN=80,HP_=.56;let HB=null;function herbes(x,z){if(!ARB)return;if(!HB){const g=ARB.touffe.clone(),m=VEG.face.clone();m.onBeforeCompile=s=>{VEG.face.onBeforeCompile(s);s.vertexShader=s.vertexShader.replace('position.y*length(instanceMatrix[1].xyz)','position.y*length(instanceMatrix[1].xyz)*(1.-smoothstep(15.,23.,distance(cameraPosition.xz,ip.xz)))')};m.customProgramCacheKey=()=>'herbes';m.alphaTest=.3;{const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,.12)}HB=new T3.InstancedMesh(g,m,HN*HN);HB.frustumCulled=false;HB.receiveShadow=true;HB.castShadow=false;HB.k=new Int32Array(HN*HN*2).fill(1e9);HB.setColorAt(0,_C.set('#fff'));scene.add(HB)}
  const i0=Math.round(x/HP_)-HN/2,j0=Math.round(z/HP_)-HN/2;if(HB.i0===i0&&HB.j0===j0)return;HB.i0=i0;HB.j0=j0;let ch=0;const u=n=>(n%HN+HN)%HN;
  for(let j=j0;j<j0+HN;j++)for(let i=i0;i<i0+HN;i++){const k=u(j)*HN+u(i);if(HB.k[k*2]===i&&HB.k[k*2+1]===j)continue;HB.k[k*2]=i;HB.k[k*2+1]=j;ch=1;const a=hz(i*1.13+j*7.31),b=hz(i*3.7-j*1.9),X=(i+a)*HP_,Z=(j+b)*HP_,c=couv(X,Z),pr=pres(X,Z),t=hz(Math.floor(X/9)*5.1+Math.floor(Z/9)*2.3);let s=0;
    if(c!==5&&pr>.9&&!(X>-75&&X<135&&Z>-135&&Z<45&&dedans(COUR,X,Z)<2)){const de=c===2||c===3?.34:c===1||c===4||c===7?.8:.62;if(hz(i*.7+j*4.3)<de*(pr<3?.75:1))s=(.5+.75*b)*(pr<2?.6:1)*(.75+.5*t)}
    const y=s?terre(X,Z)-.03:-50;_fm2.compose(_V.set(X,y,Z),_fq2,_W.set(s*1.15||.001,s||.001,1));HB.setMatrixAt(k,_fm2);const v=.7+.45*a,se=lim(t*.9+(c===1?-.35:0),0,1);HB.setColorAt(k,_C.setRGB(mix(.34,.78,se)*v,mix(.52,.7,se)*v,mix(.14,.34,se)*v))}
  if(ch){HB.instanceMatrix.needsUpdate=true;HB.instanceColor.needsUpdate=true}}
const _fm2=new T3.Matrix4(),_fq2=new T3.Quaternion();
/* ---------- Soleil et heure ---------- */
let sun2=null;function heureSoleil(){return G.h||(S.j&&(!G.c||G.jo)?S.j.t:typeof planOk==='function'&&planOk()?heureP():560)}
const ATM={k:-1};function atmosphere(c,so){/* c : 0 à midi, 1 matin et soir */const l=Math.hypot(so.x,so.y,so.z);CIELU.uS.value.set(so.x/l,so.y/l,so.z/l);const k=Math.round(c*40);if(k===ATM.k)return;ATM.k=k;const m=(o,a,b)=>o.setRGB(mix(a[0],b[0],c),mix(a[1],b[1],c),mix(a[2],b[2],c));m(CIELU.uZ.value,[.07,.2,.62],[.12,.23,.54]);m(CIELU.uH.value,[.56,.74,.95],[1.02,.67,.42]);m(CIELU.uC.value,[1.25,1.17,1.02],[1.5,1.0,.55]);
  m(sun.color,[1,.93,.82],[1,.69,.38]);sun.intensity=mix(5,6.4,c);m(hemi.color,[.5,.68,1],[.6,.67,.86]);m(hemi.groundColor,[.42,.36,.27],[.46,.34,.23]);hemi.intensity=mix(3,4.1,c);scene.fog.color.copy(CIELU.uH.value).multiplyScalar(.86);scene.fog.near=mix(.000085,.00006,c);if(sun2)sun2.shadow.needsUpdate=true;if(rendu3d.env&&Math.abs((ATM.e??c)-c)>.3||ATM.e===undefined){ATM.e=c;reflets()}}
let hemi=null;function lumiere(E){TEMPS.value=temps;const so=soleil(),c=Math.round(so.c*40)/40,l=Math.hypot(so.x,so.y,so.z),nx=so.x/l,ny=so.y/l,nz=so.z/l,dx=cam.position.x-E.x,dz=cam.position.z-E.z,dc=Math.hypot(dx,dz)||1,av=dc>9?-10/dc:0;
  const cale=(L,x,z,pas)=>{x=Math.round(x/pas)*pas;z=Math.round(z/pas)*pas;const y=Math.round(sol(x,z)/2)*2;L.target.position.set(x,y,z);L.position.set(x+nx*130,y+ny*130,z+nz*130);L.target.updateMatrixWorld()};cale(sun,E.x+dx*av,E.z+dz*av,2);
  if(sun2&&sun2.visible){const d=ecart(E.x,E.z,sun2.x0??1e9,sun2.z0);lumiere.n=(lumiere.n||0)+1;if(d>14||lumiere.n%150===0){sun2.x0=E.x;sun2.z0=E.z;cale(sun2,E.x+dx*av*3,E.z+dz*av*3,4);sun2.position.x+=nx*120;sun2.position.y+=ny*120;sun2.position.z+=nz*120;sun2.shadow.needsUpdate=true}}
  atmosphere(c,so);const q=RENDU.ciel;if(q)q.position.set(cam.position.x,0,cam.position.z);if(!FILM||nf%3===0)herbes(cam.position.x-Math.sign(1)*0+(E.x-cam.position.x)*.9,cam.position.z+(E.z-cam.position.z)*.9)}
/* ---------- Image finale ---------- */
const RENDU={ech:1,ok:false,ciel:null,P:{},w:0,h:0,plaf:1};
function scenes(){/* le lointain et le proche dans une seule passe : la profondeur est remise à zéro entre les deux */
  scene.fog=new T3.Fog('#cfdde4',.000085,1);hemi=new T3.HemisphereLight('#cfe2ff','#8f8264',1.5);sun=new T3.DirectionalLight('#ffedcc',5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const f=(L,d,n,z)=>{const c=L.shadow.camera;c.left=c.bottom=-d;c.right=c.top=d;c.near=1;c.far=z;L.shadow.normalBias=n};f(sun,42,.035,300);sun.shadow.bias=-.0002;sun2=new T3.DirectionalLight('#fff',0);sun2.castShadow=true;sun2.shadow.mapSize.set(1536,1536);f(sun2,190,.3,600);sun2.shadow.bias=-.0006;sun2.shadow.autoUpdate=false;scene.add(hemi,sun,sun.target,sun2,sun2.target);
  RENDU.ciel=lointain.getObjectByName('ciel');for(const o of lointain.children)o.renderOrder=o===RENDU.ciel?-19:-20;const v=new T3.Mesh(new T3.BufferGeometry(),new T3.MeshBasicMaterial({fog:false}));v.geometry.setAttribute('position',new T3.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3));v.frustumCulled=false;v.renderOrder=-10;v.onBeforeRender=()=>{const g=R.getContext();g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT)};scene.add(lointain,v)}
function chaine(){const g=R.getContext();if(!g.getExtension('EXT_color_buffer_float')&&!g.getExtension('EXT_color_buffer_half_float'))return;g.getExtension('OES_texture_float_linear');
  const U={uv0:{value:new T3.Vector2(1,1)}},V_='varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',M=(f,u)=>new T3.ShaderMaterial({uniforms:u,vertexShader:V_,/* un reflet calculé de travers par la carte graphique ne doit jamais s'étaler en rond noir : chaque valeur est vérifiée */fragmentShader:'varying vec2 vU;vec3 sain(vec3 c){uvec3 b=floatBitsToUint(c)&uvec3(2139095040u);return vec3(b.r==2139095040u?0.:clamp(c.r,0.,300.),b.g==2139095040u?0.:clamp(c.g,0.,300.),b.b==2139095040u?0.:clamp(c.b,0.,300.));}'+f,depthTest:false,depthWrite:false,toneMapped:false}),v=x=>({value:x}),v2=()=>v(new T3.Vector2());
  const P=RENDU.P;P.geo=new T3.BufferGeometry();P.geo.setAttribute('position',new T3.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));P.m=new T3.Mesh(P.geo);P.m.frustumCulled=false;P.s=new T3.Scene();P.s.add(P.m);
  P.ao=M(`uniform sampler2D tD;uniform vec2 uE,uP,uK;uniform vec2 uN;float li(vec2 u){float d=texture2D(tD,u*uE).r;return uN.x*uN.y/(uN.y-d*(uN.y-uN.x));}vec3 po(vec2 u,float z){return vec3((u*2.-1.)*uK*z,-z);}
void main(){float z=li(vU);if(z>90.){gl_FragColor=vec4(1.);return;}vec3 p=po(vU,z);vec2 e=1.5*uP;vec3 a=po(vU+vec2(e.x,0.),li(vU+vec2(e.x,0.)))-p,b=p-po(vU-vec2(e.x,0.),li(vU-vec2(e.x,0.))),c=po(vU+vec2(0.,e.y),li(vU+vec2(0.,e.y)))-p,d=p-po(vU-vec2(0.,e.y),li(vU-vec2(0.,e.y)));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
float ra=mix(.55,1.6,smoothstep(3.,25.,z)),rs=min(ra/(uK.y*z)*.5,.16),t=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.;for(int i=0;i<10;i++){float k=(float(i)+.6)/10.,w=t+float(i)*2.4;vec2 u=vU+vec2(cos(w)*uK.y/uK.x,sin(w))*rs*k;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;vec3 v=po(u,li(u))-p;float l=dot(v,v);o+=max(0.,dot(v,n)-.012*z-.015)/(l+.03)*smoothstep(ra*ra*2.2,ra*ra*.4,l);}
float f=clamp(1.-min(o,9.)*.2*ra*1.5,0.,1.);gl_FragColor=vec4(vec3(mix(f,1.,smoothstep(45.,88.,z))),1.);}`,{tD:v(null),uE:v2(),uP:v2(),uK:v2(),uN:v2()});
  P.lum=M(`uniform sampler2D t;uniform vec2 uE,uP;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec4 a=texture2D(t,min(vU+o*uP,.999)*uE);vec3 c=min(sain(a.rgb),vec3(12.));float l=dot(c,vec3(.3,.59,.11)),k=1./(1.+l);s+=c*smoothstep(1.3,3.2,l)*k*mix(.35,1.,sain(a.aaa).r);w+=k;}gl_FragColor=vec4(sain(s/w),1.);}`,{t:v(null),uE:v2(),uP:v2()});
  P.flou=M(`uniform sampler2D t,t2;uniform vec2 uP;uniform float uA;void main(){vec3 s=texture2D(t,vU).rgb*.25;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);s+=texture2D(t,vU+o*uP*1.2).rgb*.125;s+=texture2D(t,vU+(i<2?vec2(o.y,0.):vec2(0.,o.y))*uP*2.1).rgb*.0625;}if(uA>0.)s=s*uA+texture2D(t2,vU).rgb;gl_FragColor=vec4(sain(s),1.);}`,{t:v(null),t2:v(null),uP:v2(),uA:v(0)});
  P.ray=M(`uniform sampler2D t;uniform vec2 uE,uS;uniform float uF;void main(){if(uF<=0.){gl_FragColor=vec4(0.);return;}vec2 d=(uS-vU)/18.*.82,u=vU+d*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float s=0.,w=1.;for(int i=0;i<18;i++){u+=d;vec2 q=clamp(u,.002,.998);s+=(1.-min(sain(texture2D(t,q*uE).aaa).r,1.))*w;w*=.955;}float r=length((uS-vU)*vec2(1.,.8));gl_FragColor=vec4(vec3(s/12.5*uF*exp(-r*2.1)),1.);}`,{t:v(null),uE:v2(),uS:v2(),uF:v(0)});
  P.fin=M(`uniform sampler2D t,tA,tB,tR;uniform vec2 uE,uP;uniform vec3 uC;uniform float uX,uO,uV,uT;
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
void main(){vec2 u=vU*uE,m=uE-uP*uE*.5;vec3 c0=texture2D(t,u).rgb,c=sain(c0),n=sain(texture2D(t,min(u+vec2(0.,uP.y*uE.y),m)).rgb),s=sain(texture2D(t,u-vec2(0.,uP.y*uE.y)).rgb),e=sain(texture2D(t,min(u+vec2(uP.x*uE.x,0.),m)).rgb),o=sain(texture2D(t,u-vec2(uP.x*uE.x,0.)).rgb);if(any(equal(floatBitsToUint(c0)&uvec3(2139095040u),uvec3(2139095040u))))c=max(max(n,s),max(e,o));
vec3 mi=min(c,min(min(n,s),min(e,o))),ma=max(c,max(max(n,s),max(e,o)));vec3 k=sqrt(clamp(min(mi,2.-min(ma,2.))/max(ma,.001),0.,1.))*-.15;c=max(vec3(0.),((n+s+e+o)*k+c)/(1.+4.*k));
if(uO>0.){vec2 q=uP*2.;float a=(texture2D(tA,vU+q*vec2(-.75,-.75)).r+texture2D(tA,vU+q*vec2(.75,-.75)).r+texture2D(tA,vU+q*vec2(-.75,.75)).r+texture2D(tA,vU+q*vec2(.75,.75)).r)*.25;float l=dot(c,vec3(.3,.59,.11));c*=mix(vec3(1.),mix(vec3(a),vec3(1.),c*.18),mix(1.,.55,smoothstep(.5,1.6,l))*uO);}
c+=sain(texture2D(tB,vU).rgb)*.12;c+=uC*texture2D(tR,vU).r*.2;
vec2 g=(vU-.5)*vec2(.92,.8);c*=mix(1.,smoothstep(1.15,.25,dot(g,g)*2.),uV);c=aces(c*uX);
float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.9+max(0.,uC.r-1.25)*.7+.2*smoothstep(-.02,.12,max(c.g,c.b)-c.r));c=mix(c,c*c*(3.-2.*c),.1);c+=mix(vec3(-.006,.0,.012),vec3(.014,.005,-.012),l);
c=mix(1.055*pow(max(c,0.),vec3(.41667))-.055,c*12.92,step(c,vec3(.0031308)));c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5453)-.5)*.011;gl_FragColor=vec4(c,1.);}`,{t:v(null),tA:v(null),tB:v(null),tR:v(null),uE:v2(),uP:v2(),uC:CIELU.uC,uX:v(1),uO:v(1),uV:v(.5),uT:v(0)});RENDU.ok=true}
function cibles(){const c=R.getContext(),w=c.drawingBufferWidth,h=c.drawingBufferHeight,Q=RENDU;if(!Q.ok||Q.w===w&&Q.h===h&&Q.q===qual)return;for(const k of ['rt','ra','rr',...[0,1,2,3].flatMap(i=>['d'+i,'u'+i])])if(Q[k]){Q[k].depthTexture&&Q[k].depthTexture.dispose();Q[k].dispose()}Q.w=w;Q.h=h;Q.q=qual;const T=(W,H,o)=>new T3.WebGLRenderTarget(Math.max(1,Math.round(W)),Math.max(1,Math.round(H)),{depthBuffer:false,...o});
  Q.rt=T(w,h,{type:T3.HalfFloatType,samples:qual>1?4:2,depthBuffer:true,depthTexture:new T3.DepthTexture(w,h)});Q.ra=T(w/2,h/2);Q.rr=T(w/4,h/4);for(let i=0;i<4;i++){Q['d'+i]=T(w/(4<<i),h/(4<<i),{type:T3.HalfFloatType});Q['u'+i]=T(w/(4<<i),h/(4<<i),{type:T3.HalfFloatType})}}
function passe_(m,rt){const P=RENDU.P;P.m.material=m;R.setRenderTarget(rt);R.render(P.s,cam)}
/* à pleine vitesse, le champ s'ouvre un peu : on sent la route défiler */
function champ(){const b=innerWidth<innerHeight?72:55,v=V&&V!==pieton&&!FILM&&vueN!==1?doux(6,26,Math.abs(V.v)):0;champ.k=mix(champ.k||0,v,.04);cam.fov=b+champ.k*7+(vueN===2&&V&&V!==pieton&&!FILM?innerWidth<innerHeight?4:13:0)}
function dessine(){souplesse();champ();cam.near=.3;cam.far=90000;cam.updateProjectionMatrix();const Q=RENDU,P=Q.P;if(!Q.ok||!qual){R.toneMapping=T3.ACESFilmicToneMapping;R.toneMappingExposure=dedans_()?1.25:.8;CIELU.uA.value=1;R.setRenderTarget(null);R.clear();R.shadowMap.autoUpdate=true;R.render(scene,cam);return}
  CIELU.uA.value=0;cibles();const e=Q.ech,w=Math.round(Q.w*e),h=Math.round(Q.h*e),E=[w/Q.w,h/Q.h],px=[1/w,1/h];Q.rt.viewport.set(0,0,w,h);Q.rt.scissor.set(0,0,w,h);Q.rt.scissorTest=true;R.setRenderTarget(Q.rt);if(!Q.vu){Q.vu=1;const g=R.getContext();if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE){/* appareil qui ne sait pas faire : image simple */Q.ok=false;return dessine()}}R.shadowMap.autoUpdate=true;R.clear();R.render(scene,cam);R.shadowMap.autoUpdate=false;
  if(qual>1){const u=P.ao.uniforms,t=Math.tan(cam.fov*Math.PI/360);u.tD.value=Q.rt.depthTexture;u.uE.value.set(...E);u.uP.value.set(...px);u.uK.value.set(t*cam.aspect,t);u.uN.value.set(cam.near,cam.far);passe_(P.ao,Q.ra)}
  {const u=P.lum.uniforms;u.t.value=Q.rt.texture;u.uE.value.set(...E);u.uP.value.set(px[0],px[1]);passe_(P.lum,Q.d0)}
  const F=P.flou.uniforms,n=qual>1?4:3;for(let i=1;i<n;i++){F.t.value=Q['d'+(i-1)].texture;F.uA.value=0;F.uP.value.set(1/Q['d'+(i-1)].width,1/Q['d'+(i-1)].height);passe_(P.flou,Q['d'+i])}
  for(let i=n-2;i>=0;i--){F.t.value=(i===n-2?Q['d'+(i+1)]:Q['u'+(i+1)]).texture;F.t2.value=Q['d'+i].texture;F.uA.value=1.05;F.uP.value.set(1/Q['d'+(i+1)].width,1/Q['d'+(i+1)].height);passe_(P.flou,Q['u'+i])}
  {const u=P.ray.uniforms;_V.copy(CIELU.uS.value).multiplyScalar(1000).add(cam.position);cam.updateMatrixWorld();_W.copy(CIELU.uS.value).transformDirection(cam.matrixWorldInverse);_V.project(cam);u.t.value=Q.rt.texture;u.uE.value.set(...E);u.uS.value.set(_V.x*.5+.5,_V.y*.5+.5);u.uF.value=doux(.25,.75,-_W.z)*(dedans_()?0:1);passe_(P.ray,Q.rr)}
  {const u=P.fin.uniforms,i=dedans_()?1:0;{const p=cam.position,q=Q.pc=Q.pc||p.clone();/* changement de plan : l'œil est déjà habitué, pas d'éclair blanc */Q.x=mix(Q.x??1.16,i?1.85:1.16,p.distanceTo(q)>1.3?1:.06);q.copy(p)}u.t.value=Q.rt.texture;u.tA.value=Q.ra.texture;u.tB.value=Q.u0.texture;u.tR.value=Q.rr.texture;u.uE.value.set(...E);u.uP.value.set(...px);u.uX.value=Q.x*(i?1:1+.13*soleil().c);u.uO.value=qual>1?(i?.6:1):0;u.uT.value=temps*7%19;passe_(P.fin,null)}}
const dedans_=()=>{if(!V)return false;const p=cam.position;if(BUV.S&&dansBureau(p.x,p.z))return true;if(!HAN.R)return false;const [a,b]=HAN.R.l(p.x,p.z);return a>13&&a<51&&b>0&&b<14&&p.y<211};
/* ---------- Fluidité : la finesse suit ce que l'appareil peut tenir ---------- */
const FLU={ms:16.7,n:0,b:0,haut:0};function fluide(d){if(d>.2||window.figeQualite)return;const F=FLU,m=d*1000;F.ms+=(m-F.ms)*.06;F.v=(F.v||9)+(Math.abs(m-33.3)-(F.v||9))*.03;if(F.b>0)F.b--;if(++F.n<150||F.n%20)return;const Q=RENDU,cap=F.cap?35.5:18.4;
  if(F.ms>cap&&!F.b){if(!F.cap&&F.ms>31.5&&F.ms<34.6&&Q.ech<=.66&&F.v<2){/* appareil limité à 30 images : inutile d'enlaidir */F.cap=1;Q.ech=1;return}if(Q.ech>.62){Q.plaf=Q.ech;Q.ech=Math.max(.6,Q.ech-(F.ms>26?.12:.06));F.b=30;F.haut=0}else if(F.ms>25&&!FILM){if(qual>0){qual--;Q.ech=1;F.b=120;if(!qual){sun2.visible=false;sun2.castShadow=false;sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}taille()}else if(RAY>2){RAY=2;dalles.i=null;F.b=200}}}
  else if(F.ms<cap-1.2&&Q.ech<1&&++F.haut>(Q.ech+.05>=Q.plaf?40:6)){F.haut=0;Q.ech=Math.min(1,Q.ech+.05);F.b=20}}
