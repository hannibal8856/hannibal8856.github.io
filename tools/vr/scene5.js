import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from './node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h);
let seed=11;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},RR=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const hsh=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)};
const fbm=(x,y,o=5)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*ns(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
const PI=Math.PI,DUR=60,TOP=11,T={value:0},SUN=V(.28,1,-.42).normalize();
const cx=z=>2.6*Math.sin(z*.075)+1.0*Math.sin(z*.16+1);
const H=(x,z)=>{const d=Math.abs(x-cx(z)),drop=ss(-71,-93,z+3*(fbm(x*.2,z*.2,3)-.5));
 return .10*fbm(x*.8,z*.8,3)+.018*Math.sin(z*7+3*fbm(x,z,2)*3)*(1-ss(1,2.5,d))+ss(1.5,7,d)*(1+4.6*fbm(x*.16+3,z*.16,4))*(.65+.7*ns(x*.5,z*.5))-drop*30};
const sg=`vec3(${SUN.x},${SUN.y},${SUN.z})`;
const G=`vec3 fogC(vec3 w){float u=w.y*.5+.5;vec3 c=mix(vec3(.004,.05,.13),vec3(.015,.22,.40),smoothstep(.12,.56,u));c=mix(c,vec3(.10,.55,.72),smoothstep(.55,.95,u));return c+vec3(.10,.28,.30)*pow(max(dot(w,${sg}),0.),5.);}
float cau(vec2 p,float t){vec2 q=p;float c=0.;for(int i=0;i<4;i++){float f=float(i)+1.;q=p+vec2(cos(t*.9/f-q.x*1.1)+sin(t*.8+q.y*1.2),sin(t*.7-q.y*1.1)+cos(t*.9/f+q.x*1.3))*.75;c+=1./length(vec2(p.x/(sin(q.x+t*.5)+1.3),p.y/(cos(q.y+t*.4)+1.3))*.0+vec2(sin(q.x*1.3+q.y),cos(q.y*1.4-q.x))+.02);}return pow(clamp(c*.10,0.,1.6),2.2);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vis(float d){return 1.-exp(-pow(d*.043,1.25));}`;
const S=THREE.ShaderChunk;for(const k of['color_pars_vertex','color_pars_fragment','normal_pars_vertex','normal_pars_fragment','uv_pars_vertex','uv_pars_fragment'])S[k]=S[k].replace(/\bvarying vec/g,'centroid varying vec');
S.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFP;varying vec3 vWP;\n#endif';
S.fog_vertex=`#ifdef USE_FOG
 vFP=mvPosition.xyz;vec4 wq=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wq=instanceMatrix*wq;
 #endif
 vWP=(modelMatrix*wq).xyz;
#endif`;
S.fog_pars_fragment='#ifdef USE_FOG\nuniform float uT;varying vec3 vFP;varying vec3 vWP;'+G+'\n#endif';
S.fog_fragment=`#ifdef USE_FOG
 if(!(dot(gl_FragColor.rgb,vec3(1.))<1e3))gl_FragColor.rgb=vec3(.02,.1,.15);gl_FragColor.rgb=clamp(gl_FragColor.rgb,0.,20.);
 float fd=length(vFP);vec3 fw=normalize((vec4(vFP,0.)*viewMatrix).xyz);
 gl_FragColor.rgb*=exp(-fd*vec3(.040,.010,.004));
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogC(fw),max(vis(fd),smoothstep(-3.,-11.,vWP.y)));
#endif`;

const ODS=`uniform float uI;uniform vec3 uUp;vec3 ods(vec3 p){float y=dot(p,uUp);vec3 h=p-uUp*y;float r=max(length(h),1e-4);float i=uI*smoothstep(0.,1.,r/(abs(y)*.75+1e-3));i=clamp(i,-r*.7,r*.7);float s=sqrt(r*r-i*i);vec3 a=h/r,b=cross(a,uUp);vec3 d=a*(s/r)-b*(i/r);return d*s+uUp*y;}
`;
const OU={uI:{value:0},uUp:{value:V(0,1,0)}};
S.logdepthbuf_pars_vertex=ODS+S.logdepthbuf_pars_vertex;
S.project_vertex=S.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;','if(uI!=0.)mvPosition.xyz=ods(mvPosition.xyz);gl_Position=projectionMatrix*mvPosition;');
export function init(W2,H2){const EW=W2/2;
const rd=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});rd.setSize(W2,H2,false);document.body.appendChild(rd.domElement);rd.toneMapping=THREE.NoToneMapping;rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;rd.setClearColor(0x06354f,1);
const sc=new THREE.Scene();sc.fog=new THREE.Fog(0xffffff,1,1000);
sc.add(new THREE.HemisphereLight(0x9fe0ff,0x86a3a0,2.3));const sun=new THREE.DirectionalLight(0xfff3d8,2.9);sun.position.copy(SUN).multiplyScalar(80).add(V(0,0,-27));sun.target.position.set(0,0,-27);sc.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(4096,6144);Object.assign(sun.shadow.camera,{left:-24,right:24,top:74,bottom:-74,near:1,far:190});sun.shadow.bias=-.001;sun.shadow.normalBias=.04;
// 材質: 焦散光 + 擺動 (sway: 植物, fish: 魚身, 0: 不動)
const mat=(o={},mode='',a=0,k=0)=>{const gr=o.grain||0;o={...o};delete o.grain;const m=new THREE.MeshLambertMaterial({vertexColors:true,...o});m.onBeforeCompile=s=>{s.uniforms.uT=T;Object.assign(s.uniforms,OU);
 s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(mode=='sway'?`{vec3 ip=instanceMatrix[3].xyz;float hh=max(position.y,0.);hh=hh*min(1.,hh*1.5+.2);float q=uT*.9+ip.x*.5+ip.z*.4;
  transformed.x+=${a.toFixed(3)}*hh*(sin(q)+.4*sin(q*2.3+position.x*4.+position.y*3.));transformed.z+=${a.toFixed(3)}*hh*.8*sin(q*.8+position.z*5.+position.y*2.);}`:
  mode=='fish'?`{float ph=instanceMatrix[0].x*7.+float(gl_InstanceID)*1.7;float b=position.z+.35;transformed.x+=${a.toFixed(3)}*(.18+b*b)*sin(uT*${k.toFixed(1)}-position.z*4.5+ph);}`:''));
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
${gr?`{float gd=length(vFP),q=n3(vWP*7.)*.45+n3(vWP*23.)*.35*exp(-gd*.12)+n3(vWP*75.)*.4*exp(-gd*.45);outgoingLight*=mix(1.,.42+1.15*q,${gr.toFixed(2)});}`:''}
 vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);float up=clamp(wn.y*.75+.3,0.,1.);
 outgoingLight+=diffuseColor.rgb*vec3(.9,1.05,1.)*cau(vWP.xz*1.15+vWP.y*.35,uT*1.1)*up*1.5;
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'o'+mode+a+'_'+k+'_'+gr;return m};
const place=(x,y,z,s,ry=0,rx=0,rz=0,sy=s)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(s,sy,s));
const inst=(geo,mt,list,cast=true,chunk=10)=>{const ch={};for(const it of list)(ch[Math.floor(it.m.elements[14]/chunk)+'_'+(it.m.elements[12]>cx(it.m.elements[14]))]??=[]).push(it);
 for(const k in ch){const a=ch[k],im=new THREE.InstancedMesh(geo,mt,a.length);a.forEach((it,i)=>{im.setMatrixAt(i,it.m);im.setColorAt(i,it.c||C(0xffffff))});im.castShadow=cast;im.receiveShadow=true;im.computeBoundingSphere();im.boundingSphere.radius+=.6;sc.add(im)}};
const paint=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=f(p.getX(i),p.getY(i),p.getZ(i));c.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
const bare=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g};
const mrg=L=>mergeGeometries(L.map(bare));
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const ball=(det,f)=>{let g=new THREE.IcosahedronGeometry(1,det);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g,1e-4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),q=f(v);p.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();return g};

// 背景水色與水面
const bg=new THREE.Mesh(new THREE.SphereGeometry(400,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;${G}void main(){gl_FragColor=vec4(fogC(normalize(d)),1.);}`}));bg.frustumCulled=false;bg.renderOrder=-1;sc.add(bg);
const surf=new THREE.Mesh(new THREE.PlaneGeometry(300,300,150,150),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:T,...OU},vertexShader:ODS+'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(ods((viewMatrix*vec4(w,1.)).xyz),1.);}',
fragmentShader:`uniform float uT;varying vec3 w;${G}void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;vec2 s=vec2(0.);float a=1.;for(int i=0;i<6;i++){float f=float(i);vec2 d=vec2(cos(f*2.4),sin(f*2.4));s+=d*cos(dot(w.xz,d)*(.7+f*.55)+uT*(.9+f*.3)+sin(dot(w.xz,d.yx)*.6+f))*a;a*=.8;}
vec3 n=normalize(vec3(s.x*.09,1.,s.y*.09));float c=dot(v,n);float win=smoothstep(.52,.72,c);
vec3 col=mix(vec3(.03,.33,.48),vec3(.45,1.05,1.15),win);float wv=cau(w.xz*.55+s*.12,uT*.8),wv2=cau(w.xz*.21+7.,uT*.5);col*=.70+.34*wv+.26*wv2;float g=max(dot(normalize(v+vec3(s.x,0.,s.y)*.11),${sg}),0.);col+=vec3(1.,1.,.85)*(pow(g,60.)*2.2+pow(g,500.)*7.);
gl_FragColor=vec4(mix(col,fogC(v),vis(D*.72)),1.);}`}));surf.rotation.x=-1.5708;surf.position.set(0,TOP,-45);sc.add(surf);

// 海床
{const nx=200,nz=600,p=[],col=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const z=mix(52,-112,j/nz),u=i/nx*2-1,x=cx(z)+Math.sign(u)*Math.pow(Math.abs(u),1.7)*34,y=H(x,z),d=Math.abs(x-cx(z));p.push(x,y,z);
 const n=fbm(x*1.6,z*1.6,4),rk=ss(1.7,3.2,d+n*1.2);const c=C(0xe6d4a4).multiplyScalar(.75+.4*n).lerp(C(0x7a6a62).lerp(C(0x9a4f72),ss(.45,.65,fbm(x*.9+7,z*.9,3))).lerp(C(0x5b7a4c),ss(.5,.68,fbm(x*.7+30,z*.7,3))).multiplyScalar(.55+.9*fbm(x*4,z*4+y*3,3)),rk);col.push(c.r,c.g,c.b);
 if(i<nx&&j<nz){const q=j*(nx+1)+i;ix.push(q,q+1,q+nx+1,q+1,q+nx+2,q+nx+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mat({side:THREE.DoubleSide,grain:.85}));m.receiveShadow=true;m.castShadow=true;sc.add(m)}

// 珊瑚
const tube=(a,b,r0,r1,n=7)=>{const d=b.clone().sub(a),l=d.length(),g=new THREE.CylinderGeometry(r1,r0,l,n,1,true);g.translate(0,l/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(a.x,a.y,a.z);return g};
const stag=(depth,r,len,spread,taper)=>{const L=[];const go=(p,d,k,r,l)=>{const q=p.clone().addScaledVector(d,l),r1=r*taper;const f0=1-k/depth,f1=1-(k-1)/depth;
 L.push(paint(tube(p,q,r,r1),(x,y,z)=>{const t=mix(f0,f1,Math.min(1,p.distanceTo(V(x,y,z))/l));return C(0xffffff).multiplyScalar(.42+.75*t*t+.1*t)}));
 if(k<=1){const s=new THREE.SphereGeometry(r1,7,4);s.translate(q.x,q.y,q.z);L.push(paint(s,()=>C(0xffffff).multiplyScalar(1.3)));return}
 const n=k==depth?3:2+(R()<.35?1:0);for(let i=0;i<n;i++)go(q,d.clone().multiplyScalar(1.15).add(V(RR(-1,1)*spread,RR(-.1,.7),RR(-1,1)*spread)).normalize(),k-1,r1,l*RR(.75,1.02))};
 for(let i=0;i<4;i++)go(V(RR(-.06,.06),-.05,RR(-.06,.06)),V(Math.cos(i*1.6)*.75,1,Math.sin(i*1.6)*.75).normalize(),depth,r,len);return mrg(L)};
const brain=ball(34,v=>{const a=Math.atan2(v.z,v.x),w=Math.sin(v.x*17+4*Math.sin(v.z*5+v.y*4))*.5+Math.sin(v.z*16+4*Math.sin(v.x*6-v.y*5))*.5;const k=1+.035*Math.tanh(w*3)+.12*(ns(v.x*1.5+4,v.z*1.5+4)-.5);return V(v.x*k,v.y*k*.78,v.z*k)});
paint(brain,(x,y,z)=>{const r=Math.hypot(x,y/.78,z);const v=V(x/r,y/.78/r,z/r),w=Math.sin(v.x*17+4*Math.sin(v.z*5+v.y*4))*.5+Math.sin(v.z*16+4*Math.sin(v.x*6-v.y*5))*.5;return C(0xffffff).multiplyScalar(.5+.55*ss(-.3,.35,w))});
const table=(()=>{const L=[];for(const [y,s,o] of[[.55,1,0],[.32,.62,.38]]){const nR=9,nA=140,p=[],ix=[];for(const sd of[0,1])for(let j=0;j<=nR;j++)for(let i=0;i<=nA;i++){const a=i/nA*6.2832,e=s*(1+.1*Math.sin(a*5+o*9)+.09*Math.sin(a*11+1)+.05*Math.sin(a*23)),r=j/nR*e;p.push(Math.cos(a)*r+o,y+.1*r*r+.022*Math.sin(r*38)*Math.sin(a*26)*(sd?0:1)-(sd?.05*(1-j/nR)+.012:0),Math.sin(a)*r);if(i<nA&&j<nR){const q=(sd*(nR+1)+j)*(nA+1)+i;sd?ix.push(q,q+nA+1,q+1,q+1,q+nA+1,q+nA+2):ix.push(q,q+1,q+nA+1,q+1,q+nA+2,q+nA+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();L.push(paint(g,(x,yy,z)=>C(0xffffff).multiplyScalar(.5+.65*ss(.45,1.05,Math.hypot(x-o,z)/s))));L.push(paint(tube(V(o*.4,-.6,0),V(o,y,0),.17*s,.1*s,9),()=>C(0x8a8a8a)))}return mrg(L)})();
const sponge=(()=>{const L=[];for(let i=0;i<8;i++){const a=i*2.4,r=i?.1+.035*i:0,h=RR(.4,1),w=RR(.06,.095),pf=[[w*.6,-.1],[w*.85,h*.3],[w*.95,h*.7],[w*1.12,h*.97],[w*1.02,h],[w*.78,h*.97],[w*.62,h*.6],[0,h*.55]].map(q=>new THREE.Vector2(q[0],q[1]));const g=new THREE.LatheGeometry(pf,14);const cp=g.clone();paint(cp,(x,y,z)=>{const rr=Math.hypot(x,z);return C(0xffffff).multiplyScalar(rr<w*.7&&y>h*.5?.16:.55+.6*ss(0,h,y))});cp.rotateX(Math.sin(a)*.22);cp.rotateZ(-Math.cos(a)*.22);cp.translate(Math.cos(a)*r,0,Math.sin(a)*r);L.push(cp)}return mrg(L)})();
const fanT=tex(512,512,(x)=>{x.lineCap='round';const go=(a,b,an,l,w,k)=>{if(k<0)return;const c=a+Math.cos(an)*l,d=b+Math.sin(an)*l;const q=170+R()*70|0;x.strokeStyle=`rgb(${q},${q},${q})`;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();const n=k>5?3:2;for(let i=0;i<n;i++)go(c,d,an+(n==3?(i-1)*.55:(i-.5)*.72)+RR(-.14,.14),l*RR(.80,.95),Math.max(3.2,w*.74),k-1)};go(256,508,-1.57,78,20,7)});
const fan=(()=>{const g=new THREE.PlaneGeometry(1.5,1.5,10,10);g.translate(0,.72,0);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.14*Math.sin(p.getX(i)*2.4)+.05*p.getY(i));g.computeVertexNormals();return paint(g,(x,y)=>C(0xffffff).multiplyScalar(.65+.4*y))})();
const ribbon=(n,h,w,rad,seg,c0,c1,curl=.3)=>{const P=[],K=[],N=[];for(let i=0;i<n;i++){const a=R()*6.28,r=Math.sqrt(R())*rad,bx=Math.cos(a)*r,bz=Math.sin(a)*r,t=R()*6.28,hh=h*RR(.55,1),ph=R()*6;const at=(j,s)=>{const f=j/seg,ww=w*(1-f*f*.8)*s,k=t+f*.8;return [bx+Math.cos(k)*ww+curl*f*f*hh*Math.cos(ph)+.05*hh*Math.sin(f*7+ph),hh*f,bz+Math.sin(k)*ww+curl*f*f*hh*Math.sin(ph)]};
 for(let j=0;j<seg;j++)for(const [q,s] of[[j,-1],[j,1],[j+1,-1],[j,1],[j+1,1],[j+1,-1]]){P.push(...at(q,s));const c=C(c0).lerp(C(c1),q/seg);K.push(c.r,c.g,c.b);N.push(Math.sin(t)*.4,.85,Math.cos(t)*.4)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g};
const anem=(()=>{const L=[];for(let i=0;i<95;i++){const a=i*2.4,r=.27*Math.sqrt(i/95),l=RR(.2,.32),b=V(Math.cos(a)*r,.1-r*.12,Math.sin(a)*r),m=b.clone().add(V(Math.cos(a)*r*.45,l*.6,Math.sin(a)*r*.45)),e=m.clone().add(V(Math.cos(a)*r*.7,l*.45,Math.sin(a)*r*.7));L.push(paint(tube(b,m,.017,.015,6),(x,y)=>C('#c9a25e').lerp(C('#f2d9a0'),ss(.1,.3,y))),paint(tube(m,e,.015,.012,6),()=>C('#f6e2b4')));const s=new THREE.SphereGeometry(.02,7,5);s.translate(e.x,e.y,e.z);L.push(paint(s,()=>C('#e66ad0')))}const b=new THREE.CylinderGeometry(.3,.2,.2,20);b.translate(0,0,0);L.push(paint(b,()=>C('#a8456e')));return mrg(L)})();
const rock=paint(ball(12,v=>{const k=.6+.75*fbm(v.x*1.5+v.z+5,v.y*1.5+v.z*.7+5,5);return V(v.x*k,v.y*k*.8,v.z*k)}),(x,y,z)=>C('#6e6462').lerp(C('#a0547c'),ss(.45,.6,fbm(x*2+9,z*2+y+9,3))).lerp(C('#6c8a52'),ss(.5,.65,fbm(x*2+40,z*2-y+9,3))).multiplyScalar(.5+.9*fbm(x*6+9,z*6+y*5+9,3)));
const occ=[];const scat=(n,r,dmin,dmax,sz,o={})=>{const l=[];for(let i=0;i<n*8&&l.length<n;i++){const z=RR(o.z0??44,o.z1??-88),s=RR(sz[0],sz[1]),x=cx(z)+(R()<.5?-1:1)*(dmin+Math.pow(R(),o.p||1.5)*(dmax-dmin)+s*r*.5);if(occ.some(q=>(q[0]-x)**2+(q[1]-z)**2<(q[2]+s*r)**2*.75))continue;const y=H(x,z);if(y<-9)continue;occ.push([x,z,s*r]);
 const c=o.c?C(pick(o.c)):C(0xffffff);c.offsetHSL(RR(-.02,.02),RR(-.05,.05),RR(-.05,.05));l.push({x,y,z,s,c,m:place(x,y+(o.dy||0)*s,z,s,o.face?RR(-.5,.5):R()*6.28,RR(-.12,.12),RR(-.12,.12))})}return l};
const An=scat(23,.36,1.35,2.6,[.8,1.2],{dy:.05,p:1});inst(anem,mat({},'sway',.13),An);
inst(rock,mat({grain:1}),scat(121,.9,2.2,14,[.4,1.7]));
inst(brain,mat({grain:.5}),scat(106,.95,1.6,11,[.22,.95],{c:['#d9a441','#8fbf5a','#c98a5e','#c47fb0','#77b7a5'],dy:.15}));
inst(table,mat({grain:.6,side:THREE.DoubleSide}),scat(99,.85,2.3,13,[.7,1.7],{c:['#5fa8c9','#b48ad6','#d8a860','#79b98a','#d98a9c']}));
const cs=['#ff7a4d','#ff5f8f','#ffc23d','#a86bff','#4fb4ff','#ffe9c9','#ff9a5a','#6fe0b0'];
inst(stag(4,.034,.2,.75,.8),mat({grain:.45}),scat(213,.42,1.5,12,[.7,1.5],{c:cs}));inst(stag(4,.03,.17,1.05,.82),mat({grain:.45}),scat(185,.4,1.5,12,[.7,1.5],{c:cs}));
inst(stag(2,.075,.17,.6,.86),mat({grain:.5}),scat(199,.32,1.4,11,[.7,1.4],{c:['#ff8fb8','#f7d774','#9f7bea','#ff6d5a','#c3ec7a']}));
inst(sponge,mat({grain:.6,side:THREE.DoubleSide}),scat(106,.36,1.6,10,[.6,1.3],{c:['#ffd23c','#b65cff','#ff7038','#48c8e8']}));
inst(fan,mat({map:fanT,alphaTest:.4,alphaToCoverage:true,side:THREE.DoubleSide},'sway',.07),scat(121,.4,1.7,10,[.7,1.5],{c:['#ff3f7a','#c43fff','#ff8a2a','#ffd84a','#ff4a4a'],face:1}));
inst(ribbon(16,.55,.011,.16,5,'#25592f','#9ed05a'),mat({side:THREE.DoubleSide},'sway',.22),scat(369,.1,1.25,6,[.6,1.2]),false);
inst(ribbon(7,4.4,.06,.35,14,'#3b4a18','#b4a437',.12),mat({side:THREE.DoubleSide},'sway',.10),scat(48,.4,3.4,12,[.75,1.2]));
// 海星, 貝殼散在沙地
{const s=new THREE.Shape();for(let i=0;i<=40;i++){const a=i/40*6.2832,r=.045+.085*Math.pow(.5+.5*Math.cos(a*5),2.2);i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(r,0)}const g=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.012,bevelThickness:.014,bevelSegments:3,curveSegments:4});g.rotateX(-1.5708);const st=bare(paint(g,(x,y,z)=>C(0xffffff).multiplyScalar(.75+.4*ns(x*90+50,z*90+50))));const l=[];for(let i=0;i<44;i++){const z=RR(20,-66),x=cx(z)+RR(-1.3,1.3);l.push({m:place(x,H(x,z)+.012,z,RR(.8,1.4),R()*6),c:C(pick(['#ff6a3d','#e8364f','#ffb03a','#7a6bff']))})}inst(st,mat(),l)}

// 魚: 身長 1, 頭朝 -z
const fish=(hgt,wid,colf,fork=.5,dors=.5)=>{const nZ=22,nA=14,P=[],ix=[];const pr=t=>Math.pow(Math.sin(Math.PI*Math.pow(t*.93+.035,.72)),.85);for(let j=0;j<=nZ;j++){const t=j/nZ,z=-.5+t*.78,h=Math.max(.012,pr(t)*hgt),w=Math.max(.006,pr(t)*wid*(1-t*.35));for(let i=0;i<=nA;i++){const a=i/nA*6.2832;P.push(Math.sin(a)*w,Math.cos(a)*h,z);if(i<nA&&j<nZ){const q=j*(nA+1)+i;ix.push(q,q+nA+1,q+1,q+1,q+nA+1,q+nA+2)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();
 const fin=pts=>{const v=[];for(let i=1;i<pts.length-1;i++)for(const q of[pts[0],pts[i],pts[i+1]]){v.push(...q)}const f=new THREE.BufferGeometry();f.setAttribute('position',new THREE.Float32BufferAttribute(v,3));f.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>[.8,.6,0][i%3]),3));return f};
 const h=hgt,b=[bare(g),fin([[0,0,.24],[0,h*.95,.5],[0,h*.35,.5-.16*fork*1.2],[0,-h*.35,.5-.16*fork*1.2],[0,-h*.95,.5]]),fin([[0,h*.8,-.18],[0,h*(1+dors),-.02],[0,h*(.85+dors*.7),.16],[0,h*.3,.2]]),fin([[0,-h*.75,.0],[0,-h*(.9+dors*.8),.12],[0,-h*.3,.2]])];
 for(const s of[-1,1]){b.push(fin([[s*wid*.8,-h*.1,-.18],[s*(wid+.12),-h*.3,-.02],[s*(wid+.05),-h*.55,.02]]));}
 paint(b[0],(x,y,z)=>colf(y/h,z,0));for(let i=1;i<b.length;i++)paint(b[i],(x,y,z)=>colf(y/h,z,1));
 for(const s of[-1,1])for(const [r,c,o] of[[.024,'#ffffff',0],[.015,'#0a0a0a',.012]]){const e=new THREE.SphereGeometry(r,8,6);const ez=-.36,w=pr((ez+.5)/.78)*wid*.88;e.translate(s*(w+o-.006),h*.18,ez);b.push(paint(bare(e),()=>C(c)))}return mergeGeometries(b.map(bare))};
const Bk=C('#12121a'),Wh=C('#ffffff');
const K={clown:fish(.17,.085,(y,z,f)=>{for(const c of[-.27,0,.2]){const d=Math.abs(z-c);if(d<.038)return Wh.clone();if(d<.055)return Bk.clone()}return f&&z>.45?Bk.clone():C('#ff6a10')},.0,.35),
 tang:fish(.27,.055,(y,z,f)=>z>.27?C('#ffd21c'):(Math.abs(y-.25-.3*Math.sin(z*5))<.22&&z>-.25?C('#0b0f38'):C('#1c55ff')),.4,.3),
 yel:fish(.31,.05,(y,z,f)=>z>.3?C('#fff7d8'):C('#ffd400').lerp(C('#ff9d00'),ss(.2,-.9,y)*.4),.3,.5),
 ban:fish(.30,.05,(y,z,f)=>{for(const c of[-.36,-.12,.12])if(Math.abs(z-c)<.045)return Bk.clone();return C('#fff3c8').lerp(C('#ffc928'),ss(-.1,.3,z))},.2,.95),
 pink:fish(.15,.06,(y,z,f)=>C('#ff5c86').lerp(C('#ffb04a'),ss(-.4,.35,z)),.9,.5),
 sil:fish(.13,.05,(y,z,f)=>C('#dfeef5').lerp(C('#3d6a86'),ss(.1,.7,y)),.8,.25)};
const schools=[];const sch=(k,n,size,path,o={})=>{const im=new THREE.InstancedMesh(K[k],mat({side:THREE.DoubleSide},'fish',o.w||.32,o.f||9),n);im.frustumCulled=false;sc.add(im);const f=[];for(let i=0;i<n;i++)f.push({o:V(RR(-1,1),RR(-1,1),RR(-1,1)).multiply(V(...(o.sp||[1.2,.6,1.2]))),p:R()*6.28,s:size*RR(.8,1.2),r:R()});schools.push({im,f,path})};
const Zt=t=>{const a=4,v=86/(DUR-a/2);return 2-(t<a?v*t*t/(2*a):v*(t-a/2))},tz=z=>{let a=0,b=DUR;for(let i=0;i<30;i++){const m=(a+b)/2;Zt(m)>z?a=m:b=m}return a};
// 橫越水道的魚群: 相機到達前約 4m 時經過
for(const [k,n,z,dir,y,sp,sz] of[['yel',26,-9,1,1.7,.75,.23],['tang',22,-19,-1,1.5,.8,.26],['pink',60,-28,1,1.9,.7,.13],['ban',18,-37,-1,1.6,.65,.25],['yel',30,-46,-1,2.0,.8,.22],['tang',26,-55,1,1.7,.85,.27],['pink',70,-62,-1,2.1,.7,.14]]){const tc=tz(z+4.2);sch(k,n,sz,(t,f)=>{const u=(t-tc)*sp*dir;return V(cx(z)+u+f.o.x,y+.03*u*u*.6+f.o.y+.12*Math.sin(t*.8+f.p),z+f.o.z+.9*Math.sin(u*.45)+.15*Math.sin(t*.6+f.p*2))},{sp:[1.5,.5,1.0]})}
// 與相機同行
sch('sil',70,.17,(t,f)=>{const z=Zt(t*.93+3.2)-1.2;return V(cx(z)-2.2+f.o.x*1.1+.2*Math.sin(t*.7+f.p),3.0+f.o.y+.1*Math.sin(t+f.p),z+f.o.z*1.7)},{f:11});
sch('ban',5,.27,(t,f)=>{const z=Zt(t*.95+2.4)-1;return V(cx(z)+1.25+f.o.x*.35+.15*Math.sin(t*.5+f.p),1.35+f.o.y*.5+.08*Math.sin(t*.9+f.p),z+f.o.z*.7)});
sch('tang',16,.25,(t,f)=>{const z=Zt(t*.97)+4.2;return V(cx(z)-.9+f.o.x*.9+.2*Math.sin(t*.45+f.p),1.9+f.o.y*.6+.1*Math.sin(t*.8+f.p),z+f.o.z*1.1)});
sch('yel',12,.22,(t,f)=>{const z=Zt(t*.96)+2.0;return V(cx(z)+2.7+f.o.x*.5+.2*Math.sin(t*.5+f.p),1.7+f.o.y*.6+.1*Math.sin(t*.9+f.p),z+f.o.z*1.3)});
sch('sil',160,.16,(t,f)=>{const z=Zt(t*.99)+.5;return V(cx(z)+f.o.x*3.2+.5*Math.sin(t*.35+f.p),5.0+f.o.y*.8+.25*Math.sin(t*.5+f.p),z+f.o.z*3.6)},{f:11});
// 礁岩邊漫游
sch('pink',340,.10,(t,f)=>{const z=30-f.r*106,s=f.p>3.14?1:-1,d=2.4+Math.abs(f.o.x)*2.2,a=t*.55+f.p*4,x=cx(z)+s*d;return V(x+.45*Math.cos(a),Math.max(H(x,z),-3)+.75+Math.abs(f.o.y)*1.1+.1*Math.sin(a*1.7),z+.45*Math.sin(a))},{f:12});
// 小丑魚守著海葵
sch('clown',An.length*3,.13,(t,f,i)=>{const a=An[i%An.length],q=t*(.5+.3*f.r)+f.p;return V(a.x+.28*Math.cos(q)+.06*Math.sin(q*2.3),a.y+(.42+.08*Math.sin(q*1.3)+.07*(i%3))*a.s,a.z+.28*Math.sin(q*1.1))},{f:10});
// 結尾: 沙丁魚球
const BC=V(cx(-84)-.2,2.3,-91.5);sch('sil',1500,.36,(t,f)=>{const la=Math.asin(f.o.y),r=(2.3+2.2*f.r)*(1+.13*Math.sin(t*.5+f.o.y*3)),a=f.p+t*(.42+.12*(1-f.r));return V(BC.x+Math.cos(a)*Math.cos(la)*r*1.25,BC.y+f.o.y*3.0+.25*Math.sin(a*2+t*.4),BC.z+Math.sin(a)*Math.cos(la)*r)},{sp:[1,1,1],f:12});

// 海龜
const turtle=(()=>{const g=new THREE.Group(),sk=C('#6d8a4a'),M=mat({side:THREE.DoubleSide});const cell=(x,z)=>{let a=9,b=9;for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++){const px=i*.17+(j&1?.085:0),pz=j*.15,d=Math.hypot(x-px,z-pz);if(d<a){b=a;a=d}else if(d<b)b=d}return b-a};
 const sh=paint(ball(26,v=>V(v.x*.37,(v.y>0?v.y*.17:v.y*.07),v.z*.47+.03*v.z*v.z)),(x,y,z)=>y<-.005?C('#e6d9a0'):C('#e0c070').lerp(C('#6b4420'),ss(.012,.05,cell(x,z))).lerp(C('#8a6a30'),.25*ns(x*30+20,z*30+20)));
 const hd=paint(ball(10,v=>V(v.x*.085,v.y*.078,v.z*.12-.56)),(x,y,z)=>C('#c9c088').lerp(C('#54682f'),ss(.02,.03,cell(x*3,z*3))));const nk=paint(tube(V(0,-.01,-.38),V(0,0,-.52),.085,.065,10),()=>sk);const L=[bare(sh),bare(hd),bare(nk)];for(const s of[-1,1]){const e=new THREE.SphereGeometry(.018,8,6);e.translate(s*.073,.02,-.6);L.push(paint(bare(e),()=>C('#080808')))}
 const b=new THREE.Mesh(mergeGeometries(L),M);g.add(b);const flip=(l,w,sw)=>{const s=new THREE.SphereGeometry(1,14,10);const p=s.attributes.position;for(let i=0;i<p.count;i++){const x=(p.getX(i)+1)/2;p.setXYZ(i,x*l,p.getY(i)*.022*(1-x*.6),p.getZ(i)*w*(1-.45*x)+sw*x*x)}s.computeVertexNormals();return bare(paint(s,(x,y,z)=>C('#d3cb94').lerp(C('#4b6030'),ss(.012,.03,cell(x*2,z*2)))))};
 const F=[];for(const s of[-1,1])for(const [l,w,sw,z,k] of[[.52,.105,.22,-.26,1],[.24,.08,.12,.36,0]]){const m=new THREE.Mesh(flip(l,w,sw),M),o=new THREE.Group();o.scale.x=s;o.position.set(s*(k?.27:.2),-.02,z);o.add(m);g.add(o);F.push({m,k})}sc.add(g);return{g,F}})();
// 鬼蝠魟
const manta=(()=>{const n=40,m=16,P=[],ix=[],K2=[];for(const sd of[1,-1])for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const u=i/n*2-1,a=Math.abs(u),fr=-.55+.75*Math.pow(a,1.5),bk=.55-.25*Math.sin(a*3.14)+(-.3*a),t=j/m,z=mix(fr,Math.max(fr+.01,bk),t);const th=.13*Math.pow(1-a,1.4)*Math.sin(Math.PI*Math.min(1,t*.95+.03));P.push(u*1.5,sd*th,z);const c=sd>0?C('#1f2c3a').lerp(C('#9fb4c0'),ss(.18,.1,Math.abs(a-.3))*ss(.5,.2,t)):C('#e9f0f2').lerp(C('#6a7c88'),ss(.6,.95,a));K2.push(c.r,c.g,c.b);if(i<n&&j<m){const q=(sd>0?0:(m+1)*(n+1))+j*(n+1)+i;sd>0?ix.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2):ix.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K2,3));g.setIndex(ix);g.computeVertexNormals();const G2=new THREE.Group(),M=mat({side:THREE.DoubleSide}),me=new THREE.Mesh(g,M);me.frustumCulled=false;G2.add(me);const L=[paint(tube(V(0,0,.5),V(0,.02,1.7),.022,.004,6),()=>C('#26333f'))];for(const s of[-1,1])L.push(paint(tube(V(s*.2,0,-.5),V(s*.15,-.05,-.78),.05,.025,7),()=>C('#26333f')));G2.add(new THREE.Mesh(mrg(L),M));sc.add(G2);return{g:G2,p:g.attributes.position,b:P.slice(),geo:g}})();
// 水母
const jel=[];{const pf=[];for(let i=0;i<=18;i++){const a=i/18*1.75;pf.push(new THREE.Vector2(Math.sin(a)*.3,Math.cos(a)*.24))}const bell=new THREE.LatheGeometry(pf,36);const mk=c=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{c:{value:C(c)},...OU},vertexShader:ODS+'varying vec3 n,e,p;varying vec3 w;void main(){p=position;w=(modelMatrix*vec4(position,1.)).xyz;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;m.xyz=ods(m.xyz);e=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:`uniform vec3 c;varying vec3 n,e,p;varying vec3 w;${G}void main(){float D=length(e);float f=pow(1.-abs(dot(normalize(n),e/D)),1.6);float st=.5+.5*cos(atan(p.z,p.x)*16.);vec3 k=c*(.35+f*1.5)+c*st*.25;gl_FragColor=vec4(mix(k,fogC(-e/D),vis(D)*.8),(.22+f*.7)*(1.-vis(D)));}`});
 const ten=ribbon(1,1,.006,0,1,'#fff','#fff');for(let i=0;i<9;i++){const M=mk(['#ff9ad8','#9ad0ff','#ffc89a'][i%3]),g=new THREE.Group(),b=new THREE.Mesh(bell,M);g.add(b);const N=22,nT=16,tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(nT*(N+1)*2*3),3));tg.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nT*(N+1)*2*3).map((_,i)=>i%3==2?1:0),3));const ix=[];for(let a=0;a<nT;a++)for(let j=0;j<N;j++){const q=(a*(N+1)+j)*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}tg.setIndex(ix);const tm=new THREE.Mesh(tg,M);tm.frustumCulled=false;g.add(tm);sc.add(g);const z=-50-i*4.3;jel.push({g,b,tg,N,nT,x:cx(Math.max(z,-84))+(i%2?1:-1)*RR(1.5,3.1),y:RR(2.4,4.2),z,p:R()*6,s:RR(.8,1.5)})}}

// 光束, 浮游物, 氣泡
const rayT=tex(64,256,(x,w,h)=>{const d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=Math.pow(Math.sin(Math.PI*(i+.5)/w),2.2)*Math.pow(1-j/h,1.3)*ss(0,.06,j/h),q=(j*w+i)*4;d.data[q]=d.data[q+1]=d.data[q+2]=255;d.data[q+3]=a*255}x.putImageData(d,0,0)});
const rays=[];for(let i=0;i<78;i++){const z=RR(40,-112),x=cx(Math.max(z,-90))+RR(-8,8),h=RR(8,12),g=new THREE.PlaneGeometry(RR(.35,1.5),h,2,14);g.translate(0,-h/2,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:rayT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xa8f0ff,fog:false,side:THREE.DoubleSide}));m.material.onBeforeCompile=s=>Object.assign(s.uniforms,OU);m.position.set(x,TOP,z);sc.add(m);rays.push({m,p:R()*6,x})}
const dotT=tex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.4,'rgba(220,250,255,.4)');g.addColorStop(1,'rgba(200,240,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const bubT=tex(128,128,x=>{const g=x.createRadialGradient(64,64,30,64,64,62);g.addColorStop(0,'rgba(190,240,255,.06)');g.addColorStop(.75,'rgba(200,245,255,.28)');g.addColorStop(.93,'rgba(240,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.ellipse(44,40,11,7,-.7,0,7);x.fill()});
const bill=(n,t,c,b)=>{const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:c,blending:b,fog:false}),n);m.material.onBeforeCompile=s=>Object.assign(s.uniforms,OU);m.frustumCulled=false;sc.add(m);return m};
const NP=1100,snow=bill(NP,dotT,C('#bfefff').multiplyScalar(.5),THREE.AdditiveBlending),sd=[];for(let i=0;i<NP;i++){const z=RR(12,-100);sd.push([cx(Math.max(z,-90))+RR(-5,5),RR(.2,5),z,R()*6,RR(.007,.02)])}
const NB=190,bub=bill(NB,bubT,C('#ffffff'),THREE.NormalBlending),bd=[];for(let i=0;i<NB;i++){const k=i%9,z=-7-k*8.2,s=k%2?1:-1;bd.push([cx(z)+s*1.55+RR(-.12,.12),H(cx(z)+s*1.55,z),z+RR(-.12,.12),R(),RR(.016,.055),R()*6])}

// 鏡頭
const W3=W2,E3=H2/2,FS=Math.round(W3/Math.PI*1.03/8)*8,FT=1.012,cam=new THREE.PerspectiveCamera(90,1,.12,800);cam.projectionMatrix.makePerspective(-FT*.12,FT*.12,FT*.12,-FT*.12,.12,800);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateProjectionMatrix=()=>{};
const HFt=THREE.HalfFloatType,rt=new THREE.WebGLRenderTarget(FS,FS,{type:HFt,samples:4}),eq=new THREE.WebGLRenderTarget(W3,E3,{type:HFt,depthBuffer:false,wrapS:THREE.RepeatWrapping});
const mk=()=>new THREE.WebGLRenderTarget(W3>>3,E3>>3,{type:HFt,depthBuffer:false,wrapS:THREE.RepeatWrapping}),b1=mk(),b2=mk();
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const EQD='float lo=(v.x-.5)*6.28318531,la=(v.y-.5)*3.14159265;vec3 d=vec3(sin(lo)*cos(la),sin(la),-cos(lo)*cos(la));';
const face=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:rt.texture},m:{value:new THREE.Matrix3()}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t;uniform mat3 m;void main(){${EQD}vec3 q=m*d;float k=-q.z;if(k<=0.||max(abs(q.x),abs(q.y))>k*1.0005)discard;gl_FragColor=vec4(texture2D(t,q.xy/k/${FT}*.5+.5).rgb,1.);}`});
const blur=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:null},d:{value:new THREE.Vector2()},th:{value:0}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;vec2 e=d;if(d.x>0.)e.x/=max(cos((v.y-.5)*3.14159),.12);for(int i=-8;i<=8;i++){float k=exp(-float(i*i)/22.);vec3 c=min(texture2D(t,v+e*float(i)).rgb,vec3(5.));s+=k*(th>0.?max(c-th,0.):c);w+=k;}gl_FragColor=vec4(s/w,1.);}`});
const post=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:eq.texture},b:{value:b1.texture},fade:{value:1}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t,b;uniform float fade;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.5;c=aces(c*.9);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.1);gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2))*fade,1.);}`});
const FQ=[[0,0],[0,PI/2],[0,-PI/2],[0,PI],[PI/2,0],[-PI/2,0]].map(([a,b])=>{const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(a,b,0,'YXZ'));return{q,m:new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q.clone().invert())),up:V(0,1,0).applyQuaternion(q.clone().invert())}});
const bbq=(x,y,z,p)=>orient(V(x-p.x,y-p.y,z-p.z));
const yaw=t=>{let s=0;for(let i=-10;i<=10;i++){const z=Zt(Math.max(0,Math.min(DUR,t+i*.35)));s+=Math.atan2(-(cx(z-6)-cx(z)),6)}return s/21*.7*(1-ss(46,56,t))};
const camP=t=>{const z=Zt(t);return V(cx(z),1.55+.05*Math.sin(t*.5)+ss(44,56,t)*.9,z)};
const away=(p,c,k)=>{const d=p.clone().sub(c),r=Math.max(.05,d.length());return c.clone().addScaledVector(d,Math.sqrt(1+k*k/(r*r)))};
let first=true;const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),eu=new THREE.Euler(0,0,0,'YXZ');
const orient=(d,roll=0)=>{const l=d.length()||1;eu.set(Math.asin(Math.max(-.6,Math.min(.6,d.y/l))),Math.atan2(-d.x,-d.z),roll);return q4.setFromEuler(eu)};
function frame(t){T.value=t+20;const p=camP(t),p2=camP(t+.06);
 for(const s of schools){s.f.forEach((f,i)=>{const a=away(s.path(t,f,i),p,1.05),b=away(s.path(t+.06,f,i),p,1.05);m4.compose(a,orient(b.sub(a)),V(f.s,f.s,f.s));s.im.setMatrixAt(i,m4)});s.im.instanceMatrix.needsUpdate=true}
 // 海龜: 23s 起在右前方同行, 之後游遠
 {const tp=k=>{const u=k-23,z=Zt(k)-3.0+2.2*ss(9,-3,u)*(u<9?1:0)*1.6-ss(11,21,u)*9-ss(20,36,u)*16;return V(cx(z)*.9+mix(3.4,.75,ss(-3,6,u))-ss(12,21,u)*1.5,1.55+.35*Math.sin(k*.35)+ss(11,21,u)*3.2,z)};const a=away(tp(t),p,.8),b=away(tp(t+.08),p2,.8);turtle.g.visible=t>17;turtle.g.position.copy(a);turtle.g.quaternion.copy(orient(b.sub(a),.18*Math.sin(t*.45)));const w=Math.sin(t*1.9);for(const f of turtle.F){if(f.k)f.m.rotation.set(-.35*Math.cos(t*1.9),-.25+.25*w,.62*w,'ZYX');else f.m.rotation.set(0,-.6+.18*Math.sin(t*1.9+1),.12*w)}}
 // 鬼蝠魟: 45s 後從頭上飛過
 {const mp=k=>{if(t<32){const u=k-16;return V(cx(-20)-1.5+u*.18,4.6+.010*u*u+.2*Math.sin(k*.6),Zt(16)+u*1.5)}const u=k-45;return V(cx(-70)+1.6-u*.30,4.3+.012*u*u+.2*Math.sin(k*.6),-58-u*2.55)};const a=mp(t),b=mp(t+.08);manta.g.visible=t>36||(t>3&&t<31);manta.g.position.copy(a);manta.g.scale.setScalar(1.35);manta.g.quaternion.copy(orient(b.sub(a),.2*Math.sin(t*.3)));const P=manta.p,B=manta.b;for(let i=0;i<P.count;i++){const x=Math.abs(B[i*3]);P.setY(i,B[i*3+1]+.34*x*x*.6*Math.sin(t*1.7-x*1.1)+.05*x)}P.needsUpdate=true;manta.geo.computeVertexNormals()}
 for(const j of jel){const k=t*1.5+j.p,pu=Math.sin(k);j.g.position.set(j.x+.25*Math.sin(t*.2+j.p),j.y+.25*Math.sin(k-1)*.35+.3*Math.sin(t*.17+j.p),j.z);j.g.scale.setScalar(j.s);j.g.rotation.set(.15*Math.sin(t*.3+j.p),0,.15*Math.cos(t*.27+j.p));j.b.scale.set(1+.13*pu,1-.14*pu,1+.13*pu);const P=j.tg.attributes.position;for(let a=0;a<j.nT;a++){const an=a/j.nT*6.283,r=(a%2?.27:.12)*(1+.13*pu),L=a%2?1.0:.7,w0=a%2?.004:.016;for(let i=0;i<=j.N;i++){const f=i/j.N,x=Math.cos(an)*r*(1-.35*f)+.09*f*Math.sin(t*1.3-f*5+an),z=Math.sin(an)*r*(1-.35*f)+.09*f*Math.cos(t*1.1-f*4.5+an*2),y=-.03-f*L,w=w0*(1-f*.7)*(a%2?1:1+.4*Math.sin(f*30));const q=(a*(j.N+1)+i)*2;P.setXYZ(q,x-w,y,z);P.setXYZ(q+1,x+w,y,z)}}P.needsUpdate=true}
 for(const r of rays){r.m.rotation.set(0,Math.atan2(p.x-r.x,p.z-r.m.position.z),0);r.m.rotateZ(-.24);const D=Math.hypot(p.x-r.x,p.z-r.m.position.z);r.m.material.opacity=(.10+.13*Math.pow(.5+.5*Math.sin(t*.55+r.p),2)+.04*Math.sin(t*1.7+r.p*3))*ss(1.2,4,D)*Math.exp(-D*.022)}
 const fq=(a)=>{const d=a.clone().sub(p),l=d.length()||1;eu.set(Math.asin(d.y/l),Math.atan2(-d.x,-d.z),0);return q4.setFromEuler(eu)};
 sd.forEach((q,i)=>{const a=V(q[0]+.3*Math.sin(t*.25+q[3]),q[1]+.2*Math.sin(t*.33+q[3]*2),q[2]+.3*Math.sin(t*.2+q[3]*1.7));const s=q[4]*ss(.25,.7,a.distanceTo(p))+1e-5;m4.compose(a,fq(a),V(s,s,s));snow.setMatrixAt(i,m4)});snow.instanceMatrix.needsUpdate=true;
 bd.forEach((q,i)=>{const u=(t*.085*(1+q[4]*8)+q[3])%1,h=TOP-.1-q[1],y=q[1]+u*h,s=q[4]*(1+.6*u);const a=V(q[0]+(.05+.25*u)*Math.sin(t*2+q[5]+u*9),y,q[2]+(.05+.25*u)*Math.cos(t*1.7+q[5]));m4.compose(a,fq(a),V(s,s*(.92+.08*Math.sin(t*9+q[5])),s));bub.setMatrixAt(i,m4)});bub.instanceMatrix.needsUpdate=true;
 post.uniforms.fade.value=ss(0,2,t)*(1-ss(DUR-2.5,DUR-.1,t));
 const quad=(m,r)=>{qm.material=m;rd.setRenderTarget(r);rd.render(qs,qc)};cam.position.copy(p);bg.position.copy(p);
 for(const e of[0,1]){OU.uI.value=(e-.5)*.066;rd.autoClear=true;for(const f of FQ){cam.quaternion.copy(f.q);cam.updateMatrixWorld(true);OU.uUp.value.copy(f.up);rd.setScissorTest(false);rd.setRenderTarget(rt);rd.render(sc,cam);if(first){rd.shadowMap.autoUpdate=false;first=false}face.uniforms.m.value=f.m;rd.autoClear=false;quad(face,eq);rd.autoClear=true}
  const bl=(src,dst,dx,dy,th)=>{blur.uniforms.t.value=src.texture;blur.uniforms.d.value.set(dx,dy);blur.uniforms.th.value=th;quad(blur,dst)};bl(eq,b2,1/b1.width,0,.9);bl(b2,b1,0,1/b1.height,0);
  // 左眼在上, 右眼在下
  qm.material=post;rd.setRenderTarget(null);const y=e?0:E3;rd.setViewport(0,y,W3,E3);rd.setScissor(0,y,W3,E3);rd.setScissorTest(true);rd.render(qs,qc);rd.setScissorTest(false);rd.setViewport(0,0,W2,H2)}}
return{frame,cv:rd.domElement}}
