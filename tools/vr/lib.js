// 共用工具: 亂數, 雜訊, SDF 轉網格, 材質, 左右眼輸出管線. 單位: 1 = 10 公分
import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from './node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE,mergeGeometries,mergeVertices};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h),PI=Math.PI;
let seed=7;export const reseed=n=>{seed=n};export const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},RR=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const hsh=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
export const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)};
export const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*ns(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
// ---- SDF ----
const H=Math.hypot;
export const S={sph:(x,y,z,a,b,c,r)=>H(x-a,y-b,z-c)-r,
 ell:(x,y,z,a,b,c,p,q,r)=>{x-=a;y-=b;z-=c;const k0=H(x/p,y/q,z/r),k1=H(x/p/p,y/q/q,z/r/r);return k1<1e-6?-Math.min(p,q,r):k0*(k0-1)/k1},
 cap:(x,y,z,a,b,r0,r1=r0)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],h=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));return H(px-bx*h,py-by*h,pz-bz*h)-(r0+(r1-r0)*h)},
 box:(x,y,z,a,b,c,p,q,r,e)=>{const X=Math.abs(x-a)-p+e,Y=Math.abs(y-b)-q+e,Z=Math.abs(z-c)-r+e;return H(Math.max(X,0),Math.max(Y,0),Math.max(Z,0))+Math.min(Math.max(X,Y,Z),0)-e},
 u:(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4},sub:(a,b,k)=>{const h=Math.max(k-Math.abs(-b-a),0)/k;return Math.max(a,-b)+h*h*k/4}};
export function mesh(f,lo,hi,h,col){const n=lo.map((l,i)=>Math.ceil((hi[i]-l)/h)+1),[X,Y,Z]=n,v=new Float32Array(X*Y*Z);let q=0;
 for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)v[q++]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
 const id=new Int32Array(X*Y*Z).fill(-1),P=[],I=[],A=(i,j,k)=>i+X*(j+Y*k),E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const g=[];let m=0;for(let c=0;c<8;c++){g[c]=v[A(i+(c&1),j+(c>>1&1),k+(c>>2))];if(g[c]<0)m++}if(!m||m==8)continue;let x=0,y=0,z=0,w=0;
  for(const [a,b] of E)if((g[a]<0)!=(g[b]<0)){const t=g[a]/(g[a]-g[b]);x+=mix(a&1,b&1,t);y+=mix(a>>1&1,b>>1&1,t);z+=mix(a>>2,b>>2,t);w++}
  id[A(i,j,k)]=P.length/3;P.push(lo[0]+(i+x/w)*h,lo[1]+(j+y/w)*h,lo[2]+(k+z/w)*h)}
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const s=v[A(i,j,k)]<0;const Q=(a,b,c,d,fl)=>{a=id[a];b=id[b];c=id[c];d=id[d];fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  if(s!=(v[A(i+1,j,k)]<0))Q(A(i,j-1,k-1),A(i,j,k-1),A(i,j,k),A(i,j-1,k),s);if(s!=(v[A(i,j+1,k)]<0))Q(A(i-1,j,k-1),A(i-1,j,k),A(i,j,k),A(i,j,k-1),s);if(s!=(v[A(i,j,k+1)]<0))Q(A(i-1,j-1,k),A(i,j-1,k),A(i,j,k),A(i-1,j,k),s)}
 const N=[],K=[],e=h*.5;for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];let a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e);const l=H(a,b,c)||1;N.push(a/l,b/l,c/l);const c2=col?col(x,y,z,a/l,b/l,c/l):{r:1,g:1,b:1};K.push(c2.r,c2.g,c2.b)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);return g}
// ---- 幾何小工具 ----
export const paint=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=typeof f=='function'?f(p.getX(i),p.getY(i),p.getZ(i)):f;c.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
export const bare=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);if(!g.attributes.color)paint(g,C(0xffffff));return g};
export const mrg=L=>mergeGeometries(L.map(bare));
export const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
export const tube=(a,b,r0,r1,n=8)=>{const d=b.clone().sub(a),l=d.length(),g=new THREE.CylinderGeometry(r1,r0,l,n,1,false);g.translate(0,l/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(a.x,a.y,a.z);return g};
export const curveTube=(pts,r,seg=24,n=8)=>{const c=new THREE.CatmullRomCurve3(pts),g=new THREE.TubeGeometry(c,seg,1,n);const p=g.attributes.position;for(let i=0;i<=seg;i++){const q=c.getPointAt(i/seg),k=typeof r=='function'?r(i/seg):r;for(let j=0;j<=n;j++){const m=i*(n+1)+j;p.setXYZ(m,q.x+(p.getX(m)-q.x)*k,q.y+(p.getY(m)-q.y)*k,q.z+(p.getZ(m)-q.z)*k)}}return g};
export const box=(w,h,d,x=0,y=0,z=0,c)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return c?paint(g,c):g};
export const rbox=(w,h,d,e,x=0,y=0,z=0,c,sg=4)=>{const g=new THREE.BoxGeometry(w,h,d,sg*2,sg*2,sg*2),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const a=V(p.getX(i),p.getY(i),p.getZ(i));
  // 邊緣點集中
  const f=(v,s)=>{const t=v/s;return Math.sign(t)*(Math.abs(t)>=.999?s:Math.max(0,Math.abs(t)*2>1?s-e*(1-(Math.abs(t)*2-1)):Math.abs(t)*2*(s-e)))};a.set(f(a.x,w/2),f(a.y,h/2),f(a.z,d/2));
  const q=V(cl(a.x,-w/2+e,w/2-e),cl(a.y,-h/2+e,h/2-e),cl(a.z,-d/2+e,d/2-e)),m=a.clone().sub(q).normalize();p.setXYZ(i,q.x+m.x*e+x,q.y+m.y*e+y,q.z+m.z*e+z);n.setXYZ(i,m.x,m.y,m.z)}return c?paint(g,c):g};
// ---- 材質 ----
export const T={value:0},WIND={value:1};
export const GN=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// o.rim 邊緣絨光, o.sss 透光, o.grain [頻率, 強度], o.sway 隨風, o.vs/fs/col 自訂片段
export const mat=(o={})=>{const {rim=0,rimC='#ffffff',sss=0,sssC='#ff7a55',grain,sway=0,vs='',col='',nrm='',pars='',un={},basic,phys,...p}=o;
 const m=new (phys?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)({vertexColors:true,roughness:.75,...p});const v3=c=>{c=C(c);return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
 m.onBeforeCompile=s=>{s.uniforms.uT=T;s.uniforms.uWd=WIND;Object.assign(s.uniforms,un);
  s.vertexShader=(un.bu?'uniform float bu;':'')+'uniform float uT,uWd;varying vec3 vOP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvOP=position;${sway?`{vec3 ip=vec3(0.);
  #ifdef USE_INSTANCING
  ip=instanceMatrix[3].xyz;
  #else
  ip=modelMatrix[3].xyz;
  #endif
  float hh=max(position.y,0.);float q=uT*1.3+ip.x*.35+ip.z*.28;transformed.x+=uWd*${sway.toFixed(3)}*hh*(sin(q)+.45*sin(q*2.7+position.y));transformed.z+=uWd*${sway.toFixed(3)}*hh*.7*sin(q*.8+1.+position.y*.5);}`:''}${vs}`);
  s.fragmentShader='uniform float uT;varying vec3 vOP;'+GN+pars+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n${grain?`{float g=n3(vOP*${grain[0].toFixed(2)})*.5+n3(vOP*${(grain[0]*2.7).toFixed(2)})*.3+n3(vOP*${(grain[0]*6.1).toFixed(2)})*.2;diffuseColor.rgb*=1.+${grain[1].toFixed(3)}*(g-.5)*2.;}`:''}${col}`)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+nrm)
  .replace('#include <opaque_fragment>',`${rim||sss?`{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);vec3 li=ambientLightColor+hemisphereLights[0].skyColor*.8;`:''}${rim?`outgoingLight+=diffuseColor.rgb*${v3(rimC)}*li*pow(1.-nv,3.)*${rim.toFixed(3)};`:''}${sss?`vec3 L=directionalLights[0].direction;float w=dot(normal,L);outgoingLight+=diffuseColor.rgb*${v3(sssC)}*directionalLights[0].color*(smoothstep(-.65,.1,w)*(1.-smoothstep(.1,.7,w))*${sss.toFixed(3)}*.35+pow(max(dot(normalize(vViewPosition),-normalize(L+normal*.35)),0.),3.)*${(sss*.4).toFixed(3)});`:''}${rim||sss?'}':''}\n#include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>JSON.stringify([rim,rimC,sss,sssC,grain,sway,vs,col,nrm,pars]);return m};
export const basic=o=>new THREE.MeshBasicMaterial(o);
export const mtx=(x,y,z,s=1,ry=0,rx=0,rz=0,sy=s)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(s,sy,s));
export const inst=(geo,mt,list,par,{cast=true,recv=true,chunk=18}={})=>{const ch={};for(const it of list){const e=it.m.elements;(ch[Math.floor(e[12]/chunk)+'_'+Math.floor(e[14]/chunk)]??=[]).push(it)}for(const k in ch){const a=ch[k],im=new THREE.InstancedMesh(geo,mt,a.length);a.forEach((it,i)=>{im.setMatrixAt(i,it.m);im.setColorAt(i,it.c||C(0xffffff))});im.castShadow=cast;im.receiveShadow=recv;im.computeBoundingSphere();im.boundingSphere.radius+=1;par.add(im)}};
export const add=(par,g,m,cast=true,recv=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=recv;par.add(o);return o};
// ---- 輸出: 左右眼, 環境遮蔽, 泛光, 色調 ----
export function pipeline(W2,H2){const EW=W2/2,rd=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});rd.setSize(W2,H2,false);document.body.appendChild(rd.domElement);rd.toneMapping=THREE.NoToneMapping;rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;
 const TX=1.0,TY=1.06,NR=.08,cam=new THREE.PerspectiveCamera(50,1,NR,900);cam.projectionMatrix.makePerspective(-TX*NR,TX*NR,TY*NR,-TY*NR,NR,900);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateProjectionMatrix=()=>{};
 const PXU=EW/1.5,rw=Math.round(TX*2*PXU),rh=Math.round(TY*2*PXU),HF={type:THREE.HalfFloatType,depthBuffer:false},rt=new THREE.WebGLRenderTarget(rw,rh,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(rw,rh,THREE.UnsignedIntType)});
 const mk=k=>new THREE.WebGLRenderTarget(Math.ceil(rw/k),Math.ceil(rh/k),HF),b1=mk(8),b2=mk(8),a1=mk(2),a2=mk(2);
 const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',sm=(un,fs)=>new THREE.ShaderMaterial({depthTest:false,uniforms:un,vertexShader:vs,fragmentShader:'varying vec2 v;'+fs});
 const LZ=`uniform sampler2D d;float lz(vec2 u){float z=texture2D(d,u).r*2.-1.;return 2.*${NR}*900./(900.+${NR}-z*(900.-${NR}));}`;
 const ao=sm({d:{value:rt.depthTexture},rad:{value:.6}},LZ+`uniform float rad;vec3 P(vec2 u){float z=lz(u);return vec3((u*2.-1.)*vec2(${TX},${TY.toFixed(2)})*z,-z);}void main(){vec3 p=P(v);vec2 px=vec2(1./${rw}.,1./${rh}.);vec3 a=P(v+vec2(px.x,0.))-p,a2=p-P(v-vec2(px.x,0.)),b=P(v+vec2(0.,px.y))-p,b2=p-P(v-vec2(0.,px.y));if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 n=normalize(cross(a,b));float o=0.;float r=min(rad/-p.z,.16);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;
  for(int i=0;i<14;i++){float f=(float(i)+.5)/14.;float q=j+float(i)*2.39996;vec3 s=P(v+vec2(cos(q),sin(q))*r*f)-p;float l=length(s);o+=max(dot(s/l,n)-.08,0.)/(1.+pow(l/rad*1.6,4.));}gl_FragColor=vec4(clamp(1.-o/14.*2.3,0.,1.),min(-p.z,800.),0.,1.);}`);
 const abl=sm({t:{value:null},e:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 e;void main(){vec2 c=texture2D(t,v).rg;float s=c.r,w=1.;for(int i=-4;i<=4;i++){if(i==0)continue;vec2 q=texture2D(t,v+e*float(i)).rg;float k=exp(-float(i*i)/9.)*max(0.,1.-abs(q.g-c.g)/(.04*c.g+.03));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`);
 const blur=sm({t:{value:null},d:{value:new THREE.Vector2()},th:{value:0}},`uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-8;i<=8;i++){float k=exp(-float(i*i)/22.);vec3 c=min(texture2D(t,v+d*float(i)).rgb,vec3(6.));s+=k*(th>0.?max(c-th,0.):c);w+=k;}gl_FragColor=vec4(s/w,1.);}`);
 const G={fade:{value:1},expo:{value:1},bloom:{value:.35},tint:{value:C(0xffffff)},sat:{value:1.08},aoK:{value:1}};
 const post=sm({t:{value:rt.texture},b:{value:b1.texture},o:{value:a1.texture},...G},`uniform sampler2D t,b,o;uniform float fade,expo,bloom,sat,aoK;uniform vec3 tint;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 p=(v-.5)*vec2(1.5,${(1.5*H2/EW).toFixed(5)});float r=dot(p,p);vec2 u=p*(1.+.18*r+.06*r*r)/vec2(${(TX*2).toFixed(3)},${(TY*2).toFixed(3)})+.5;vec3 c=texture2D(t,u).rgb;float A=mix(1.,texture2D(o,u).r,aoK);c*=mix(vec3(A),vec3(1.),.25*clamp(c*.6,0.,1.));c+=texture2D(b,u).rgb*bloom;c=aces(c*expo*tint*.8);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,sat);
 vec2 e=abs(v-.5)*2.;float m=(1.-smoothstep(.965,1.,e.x))*(1.-smoothstep(.965,1.,e.y))*(1.-smoothstep(1.02,1.10,length(p)));gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2))*m*fade+(h1(gl_FragCoord.xy)-.5)/255.,1.);}`.replace('vec3 aces','float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}vec3 aces'));
 const quad=(m,r)=>{qm.material=m;rd.setRenderTarget(r);rd.render(qs,qc)};
 const render=(sc,pos,look,ipd,{roll=0,aoR=.6}={})=>{const f=look.clone().sub(pos).normalize(),right=V().crossVectors(f,V(0,1,0)).normalize();cam.up.set(0,1,0);cam.position.copy(pos);cam.lookAt(look);ao.uniforms.rad.value=aoR;rd.shadowMap.autoUpdate=true;
  for(const e of[0,1]){cam.position.copy(pos).addScaledVector(right,(e-.5)*ipd);cam.updateMatrixWorld(true);rd.setScissorTest(false);rd.setRenderTarget(rt);rd.render(sc,cam);rd.shadowMap.autoUpdate=false;
   quad(ao,a1);abl.uniforms.t.value=a1.texture;abl.uniforms.e.value.set(1/a1.width,0);quad(abl,a2);abl.uniforms.t.value=a2.texture;abl.uniforms.e.value.set(0,1/a1.height);quad(abl,a1);
   const bl=(src,dst,dx,dy,th)=>{blur.uniforms.t.value=src.texture;blur.uniforms.d.value.set(dx,dy);blur.uniforms.th.value=th;quad(blur,dst)};bl(rt,b2,1/b1.width,0,1.0);bl(b2,b1,0,1/b1.height,0);
   qm.material=post;rd.setRenderTarget(null);rd.setViewport(e*EW,0,EW,H2);rd.setScissor(e*EW,0,EW,H2);rd.setScissorTest(true);rd.render(qs,qc);rd.setScissorTest(false);rd.setViewport(0,0,W2,H2)}};
 return{rd,cam,G,render}}
