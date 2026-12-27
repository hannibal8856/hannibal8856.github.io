import * as THREE from 'three';
import {Reflector} from './node_modules/three/examples/jsm/objects/Reflector.js';
import {mergeGeometries,mergeVertices} from './node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=(h)=>new THREE.Color(h);
let seed=7;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const RR=(a,b)=>a+(b-a)*R();
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const hsh=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)};
const fbm=(x,y,o=5)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*ns(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
const ridge=(x,y,o=6)=>{let s=0,a=.5,w=1;for(let i=0;i<o;i++){let n=1-Math.abs(2*ns(x,y)-1);n*=n;s+=a*n*w;w=Math.min(1,n*1.6);x=x*2.07+31;y=y*2.07+11;a*=.5}return s};
export const DUR=60, FPS=30;
const SUN=V(-.30,.36,-1).normalize();
const T={value:0};
const cx=z=>{const k=1-ss(-60,-90,z);return (3.2*Math.sin(z*.06)+1.2*Math.sin(z*.13+1))*k};
// 到岸邊的距離: 負值 = 水裡
const shore=(x,z)=>{const s=Math.abs(x-cx(z))-(2.6+.7*Math.sin(z*.21)+.4*Math.sin(z*.5+2));
 const dz=(z+165)/95,dx=x/75,l=(Math.sqrt(dx*dx+dz*dz)-1)*75+6*(fbm(x*.05+9,z*.05)-.5);
 const st=z<-120?99:s,k=3,h=Math.max(0,k-Math.abs(st-l))/k;return Math.min(st,l)-h*h*k*.25};
const H=(x,z)=>{const d=shore(x,z);if(d<0)return -Math.min(1.6,-d*.55)-.02;
 return .42*ss(0,1.6,d)+.25*(fbm(x*.3,z*.3,3)-.3)*ss(.5,3,d)+ss(7,70,d)*22*(.5+fbm(x*.02,z*.02,4))};

// 霧: 朝太陽方向偏金色
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFP;\n#endif';
THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFP=mvPosition.xyz;\n#endif';
const sg=`vec3(${SUN.x},${SUN.y},${SUN.z})`;
const FOGF=`vec3 fogC(vec3 wd){float s=max(dot(wd,${sg}),0.);return mix(vec3(.50,.64,.76),vec3(1.25,.92,.62),pow(s,4.)*.85);}`;
THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nvarying vec3 vFP;'+FOGF+'\n#endif';
THREE.ShaderChunk.fog_fragment=`#ifdef USE_FOG
 if(!(dot(gl_FragColor.rgb,vec3(1.))<1e3))gl_FragColor.rgb=vec3(.05,.08,.03);gl_FragColor.rgb=clamp(gl_FragColor.rgb,0.,20.);
 float fd=length(vFP);vec3 fw=normalize((vec4(vFP,0.)*viewMatrix).xyz);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogC(fw),(1.-exp(-pow(fd*.00125,1.1)))*.9);
#endif`;

// centroid: 避免細三角形在 MSAA 邊緣外插出亮點
for(const k of ['color_pars_vertex','color_pars_fragment','normal_pars_vertex','normal_pars_fragment','uv_pars_vertex','uv_pars_fragment'])THREE.ShaderChunk[k]=THREE.ShaderChunk[k].replace(/\bvarying vec/g,'centroid varying vec');
export function init(W2,H2){
const EW=W2/2;
const rd=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});rd.setSize(W2,H2,false);document.body.appendChild(rd.domElement);
rd.toneMapping=THREE.NoToneMapping;rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;rd.autoClear=true;rd.setClearColor(0x9a9488,1);
const sc=new THREE.Scene();sc.fog=new THREE.Fog(0xffffff,1,1000);
sc.add(new THREE.HemisphereLight(0xa9c8ee,0x5d6a3a,1.9));
const sun=new THREE.DirectionalLight(0xffd9a0,4.6);sun.position.copy(SUN).multiplyScalar(180).add(V(0,0,-55));sun.target.position.set(0,0,-55);sc.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-75,right:75,top:70,bottom:-70,near:1,far:420});sun.shadow.bias=-.0008;sun.shadow.normalBias=.06;

// 風 + 透光
const plant=(m,amp,trans=.7)=>{m.onBeforeCompile=s=>{s.uniforms.uT=T;
 s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 ip=instanceMatrix[3].xyz;float hh=max(position.y,0.);
 transformed.x+=${amp.toFixed(4)}*hh*(sin(uT*1.3+ip.x*.35+ip.z*.25)+.45*sin(uT*3.1+ip.x*1.7+position.x*2.+position.y));
 transformed.z+=${(amp*.6).toFixed(4)}*hh*sin(uT*1.7+ip.z*.6+position.z*2.);
 #endif`);
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 sv=normalize((viewMatrix*vec4(${sg},0.)).xyz);
 outgoingLight+=diffuseColor.rgb*vec3(1.5,1.2,.55)*pow(max(dot(normalize(-vViewPosition),sv),0.),3.)*${trans.toFixed(2)};
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'p'+amp+'_'+trans;return m};
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
const place=(x,y,z,s,ry=0,rx=0,rz=0,sy=s)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(s,sy,s));
// 依 z 分塊, 讓視野外的整塊剔除
const inst=(geo,mat,list,o={})=>{const ch={};for(const it of list){const k=Math.floor(it.m.elements[14]/(o.chunk||14))+'_'+(it.m.elements[12]>0);(ch[k]??=[]).push(it)}
 for(const k in ch){const a=ch[k],im=new THREE.InstancedMesh(geo,mat,a.length);a.forEach((it,i)=>{im.setMatrixAt(i,it.m);if(it.c)im.setColorAt(i,it.c)});
 im.castShadow=!!o.cast;im.receiveShadow=o.recv!==false;im.computeBoundingSphere();im.boundingSphere.radius+=1;if(o.noRefl)im.layers.set(1);sc.add(im)}};
const paint=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=f(p.getX(i),p.getY(i),p.getZ(i),i);c.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};

// 天空
const sky=new THREE.Mesh(new THREE.SphereGeometry(2500,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uT:T},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform float uT;${FOGF}
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}
void main(){vec3 w=normalize(d);float y=max(w.y,0.);float s=max(dot(w,${sg}),0.);
vec3 c=mix(fogC(w),vec3(.13,.33,.68),1.-exp(-y*3.6));c+=vec3(1.,.62,.28)*pow(s,9.)*.4;
vec2 p=w.xz/(y+.16)*1.15+vec2(uT*.006,uT*.003);float k=fb(p*vec2(1.,1.5)+fb(p*2.)*.6);
float cl=smoothstep(.50,.80,k)*smoothstep(.03,.22,y);
vec3 cc=mix(vec3(.98,.95,.95),vec3(1.7,1.2,.8),pow(s,5.));cc*=1.-.25*smoothstep(.65,.95,k);
c=mix(c,cc,cl*.85);c+=vec3(9.,6.5,3.8)*smoothstep(.9993,.9997,s)+vec3(1.3,.85,.45)*pow(s,350.);
gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sc.add(sky);

// 遠山
{const A=420,B=44,p=[],col=[],ix=[];for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=i/A*6.28318,r=230+900*Math.pow(j/B,1.25),x=Math.cos(a)*r,z=Math.sin(a)*r-140;
 const m=ss(230,760,r),e=ridge(x*.0034+5,z*.0034+2),y=-4+m*(40+430*e*(.55+.6*ns(a*2.2+3,1)))*(1-.62*Math.exp(-(((a-4.42)/.3)**2)))+12*fbm(x*.02,z*.02)*ss(230,330,r);p.push(x,y,z);
 const sn=ss(150,215,y+70*(fbm(x*.02,z*.02)-.5)),rk=ss(70,150,y+50*(fbm(x*.015+4,z*.015)-.5));const c=C(0x35552c).lerp(C(0x716a63),rk).lerp(C(0xf4f7ff),sn).multiplyScalar(.75+.5*fbm(x*.05,z*.05));col.push(c.r,c.g,c.b);
 if(i<A&&j<B){const q=j*(A+1)+i;ix.push(q,q+1,q+A+1,q+1,q+A+2,q+A+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();
 sc.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})))}

// 地面
const gn=tex(256,256,(x,w,h)=>{x.fillStyle='#bbb';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=120+R()*135|0;x.fillStyle=`rgba(${v},${v},${v*.9|0},.5)`;const a=RR(3,w-6),b=RR(3,h-6);x.fillRect(a,b,RR(1,3),RR(1,3))}});gn.wrapS=gn.wrapT=THREE.RepeatWrapping;
const ground=(x0,x1,nx,z0,z1,nz,warp)=>{const p=[],uv=[],col=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const z=mix(z0,z1,j/nz);let u=i/nx*2-1;const x=warp?cx(z)+Math.sign(u)*Math.pow(Math.abs(u),2)*x1:mix(x0,x1,i/nx),y=H(x,z),d=shore(x,z);p.push(x,y,z);uv.push(x*.6,z*.6);
 const c=C(0x6d5a3c).lerp(C(0x4b7328),ss(.15,1.1,d)).lerp(C(0x3e5a26),ss(5,14,d)*.8).multiplyScalar(.65+.7*fbm(x*.5,z*.5,3));if(d<0)c.lerp(C(0x3c4a34),ss(0,1.6,-d));col.push(c.r,c.g,c.b);
 if(i<nx&&j<nz){const q=j*(nx+1)+i;ix.push(q,q+1,q+nx+1,q+1,q+nx+2,q+nx+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,map:gn,side:THREE.DoubleSide}));m.receiveShadow=true;sc.add(m)};
ground(-190,190,220,20,-86,300,true);ground(-190,190,150,-86,-300,90,false);

// 樹: 枝葉用透空貼片
const pineT=tex(256,128,(x,w,h)=>{x.lineCap='round';x.strokeStyle='#4a3524';x.lineWidth=4;x.beginPath();x.moveTo(0,64);x.lineTo(238,64);x.stroke();
 for(let k=0;k<17;k++){const bx=8+k*13.5,L=(1-k/19)*56+6;for(const s of[-1,1]){const ex=bx+L*.75,ey=64+s*L*.85;x.strokeStyle='#3c4a20';x.lineWidth=2;x.beginPath();x.moveTo(bx,64);x.lineTo(ex,ey);x.stroke();
 for(let q=0;q<=11;q++){const f=q/11,a=mix(bx,ex,f),b=mix(64,ey,f);for(const e of[-1,1]){x.strokeStyle=`hsl(${RR(88,122)},${RR(32,48)}%,${RR(20,38)}%)`;x.lineWidth=2.6;x.beginPath();x.moveTo(a,b);x.lineTo(a+9+R()*4,b+e*(6+R()*5)+s*2);x.stroke()}}}}});
const leafT=(h0,h1,l0,l1)=>tex(256,256,(x)=>{for(let i=0;i<150;i++){const a=R()*6.28,r=Math.sqrt(R())*102,px=128+Math.cos(a)*r,py=128+Math.sin(a)*r;x.save();x.translate(px,py);x.rotate(R()*6.28);x.fillStyle=`hsl(${RR(h0,h1)},${RR(30,48)}%,${RR(l0,l1)}%)`;x.beginPath();x.moveTo(-14,0);x.quadraticCurveTo(0,-11,14,0);x.quadraticCurveTo(0,11,-14,0);x.fill();x.restore()}});
const fol=(map,amp,tr)=>plant(new THREE.MeshLambertMaterial({map,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,alphaToCoverage:true}),amp,tr);
const card=(w,h,m,nrm)=>{const g=new THREE.PlaneGeometry(w,h);g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const q=nrm(p.getX(i),p.getY(i),p.getZ(i)).normalize();n.setXYZ(i,q.x,q.y,q.z)}return g};
const pine=(n)=>{const L=[];for(let i=0;i<n;i++){const f=i/n,y=mix(1.3,9.6,Math.pow(f,.9)),len=mix(2.7,.35,Math.pow(f,.85))*RR(.85,1.15),a=i*2.4+R()*.5;
 for(const roll of[-.45,.45]){const m=new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0,y,0)).multiply(new THREE.Matrix4().makeRotationZ(mix(-.38,.35,f))).multiply(new THREE.Matrix4().makeRotationX(-1.57+roll)).multiply(new THREE.Matrix4().makeTranslation(len/2,0,0));L.push(card(len,len*.62,m,(x,yy,z)=>V(x,.9,z)))}}
 for(const a of[0,1.57]){L.push(card(1.5,.6,new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0,9.8,0)).multiply(new THREE.Matrix4().makeRotationZ(1.57)),(x,y,z)=>V(x,1,z)))}return paint(mergeGeometries(L),(x,y,z)=>C(0xffffff).multiplyScalar(.4+.75*ss(.1,2.2,Math.hypot(x,z)+y*.13)))};
const trunk=(r,h,bend,col1,col2,br=0)=>{const g=new THREE.CylinderGeometry(r*.35,r,h,9,10);g.translate(0,h/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),f=1+.5*Math.exp(-y*3);p.setXYZ(i,p.getX(i)*f+bend*Math.sin(y*.5),y,p.getZ(i)*f+bend*.6*Math.sin(y*.37))}
 const L=[g.toNonIndexed()];for(let i=0;i<br;i++){const l=RR(1.4,2.4),b=new THREE.CylinderGeometry(.02,.07,l,5,1);b.translate(0,l/2,0);b.rotateZ(RR(.6,1.1));b.rotateY(i*2.3);b.translate(0,mix(h*.45,h*.85,i/br),0);L.push(b.toNonIndexed())}
 const G=mergeGeometries(L);G.computeVertexNormals();return paint(G,(x,y,z)=>C(col1).lerp(C(col2),ss(.45,.62,ns(y*(col2=='#1d1a18'?7:2),Math.atan2(z,x)*(col2=='#1d1a18'?1.2:5)+9))))};
const broad=(n,h)=>{const L=[],bl=[];for(let i=0;i<9;i++)bl.push([V(RR(-1.5,1.5),h+RR(-1.7,1.9),RR(-1.5,1.5)),RR(.9,1.5)]);
 for(let i=0;i<n;i++){const [c,r]=bl[i%9],d=V(RR(-1,1),RR(-.8,1),RR(-1,1)).normalize(),p=c.clone().addScaledVector(d,r*RR(.6,1)),s=RR(.9,1.4);
 const m=new THREE.Matrix4().compose(p,new THREE.Quaternion().setFromEuler(new THREE.Euler(R()*6,R()*6,R()*6)),V(1,1,1)),o=V(0,h-.6,0);L.push(card(s,s,m,(x,y,z)=>V(x,y,z).sub(o).normalize().add(V(0,.35,0))))}return paint(mergeGeometries(L),(x,y,z)=>{const q=Math.hypot(x,(y-h)*.85,z);return C(0xffffff).multiplyScalar(.38+.62*ss(h*.12,h*.45+.3,q+(y-h)*.35))})};
const bark=new THREE.MeshLambertMaterial({vertexColors:true});
const lists={p:[[],[]],b:[[],[]],o:[[],[]]};const spots=[];
const tryTree=(x,z,near)=>{const d=shore(x,z);if(d<1.7||spots.some(s=>(s[0]-x)**2+(s[1]-z)**2<(near?5.5:9)))return;spots.push([x,z]);const y=H(x,z)-.08,t=R(),v=R()<.5?0:1,s=RR(.75,1.25);
 const k=t<.5?'p':t<.76?'b':'o';lists[k][v].push({m:place(x,y,z,s*(k=='p'?1.05:1),R()*6.28,RR(-.03,.03),RR(-.03,.03)),c:C(0xffffff).multiplyScalar(RR(.75,1.1)).lerp(C(t>.7?0xffe08a:0xe8ffd8),.35)})};
for(let i=0;i<900;i++){const z=RR(12,-88),sd=R()<.5?-1:1;tryTree(cx(z)+sd*(3.4+Math.pow(R(),1.5)*26),z,true)}
for(let i=0;i<420;i++){const a=R()*6.28,r=RR(1.03,1.45);tryTree(Math.cos(a)*75*r,Math.sin(a)*95*r-165,false)}
const pt=trunk(.2,9.6,.05,'#5a4230','#33241a'),bt=trunk(.13,6.6,.12,'#e9e4da','#1d1a18',7),ot=trunk(.22,5.4,.16,'#6b5540','#3a2c20',8);
const lb=leafT(58,88,28,47),lo=leafT(78,112,20,37);
for(const v of[0,1]){inst(pine(v?62:74),fol(pineT,.006,.5),lists.p[v],{cast:1,chunk:20});inst(pt,bark,lists.p[v],{cast:1,chunk:20});
 inst(broad(170,5.4),fol(lb,.012,.42),lists.b[v],{cast:1,chunk:20});inst(bt,bark,lists.b[v],{cast:1,chunk:20});
 inst(broad(210,4.7),fol(lo,.01,.42),lists.o[v],{cast:1,chunk:20});inst(ot,bark,lists.o[v],{cast:1,chunk:20})}
// 遠岸樹林: 簡化
{const far=[];for(let i=0;i<5200&&far.length<2300;i++){const a=R()*6.28,r=RR(1.12,3),x=Math.cos(a)*75*r,z=Math.sin(a)*95*r-165;if(z>-70&&Math.abs(x)<42||shore(x,z)<9)continue;const rr=Math.hypot(x,z+140);const y=rr<235&&Math.abs(x)<188&&z>-298?H(x,z):-99;if(y<-50)continue;far.push({m:place(x,y-.2,z,RR(.8,1.5),R()*6),c:C(0xffffff).multiplyScalar(RR(.6,1))})}
 const g=paint(mergeGeometries([0,1,2,3].map(i=>{const c=new THREE.ConeGeometry(2.1-i*.45,3.4,7,1,true);c.translate(0,2.6+i*2,0);return c})),(x,y)=>C(0x1f3d1c).lerp(C(0x47682c),ss(1,9,y)));inst(g,new THREE.MeshLambertMaterial({vertexColors:true}),far,{chunk:60,recv:false})}

// 灌木, 草, 花, 蘆葦
{const b=[];for(let i=0;i<330;i++){const z=RR(12,-88),x=cx(z)+(R()<.5?-1:1)*(3+Math.pow(R(),1.4)*16);if(shore(x,z)<.9)continue;b.push({m:place(x,H(x,z)-.1,z,RR(.35,.75),R()*6),c:C(0xffffff).multiplyScalar(RR(.7,1.05))})}inst(broad(60,1.0),fol(lo,.02,.4),b,{cast:1})}
const blades=(n,h,w,rad,c0,c1,lean=.5)=>{const p=[],c=[],nn=[];for(let i=0;i<n;i++){const a=R()*6.28,r=Math.sqrt(R())*rad,x=Math.cos(a)*r,z=Math.sin(a)*r,t=R()*6.28,hh=h*RR(.55,1),dx=Math.cos(t)*w,dz=Math.sin(t)*w,la=R()*6.28,l=lean*hh*R(),lx=Math.cos(la)*l,lz=Math.sin(la)*l;
 const P=[[x-dx,0,z-dz],[x+dx,0,z+dz],[x-dx*.7+lx*.35,hh*.55,z-dz*.7+lz*.35],[x+dx*.7+lx*.35,hh*.55,z+dz*.7+lz*.35],[x+lx,hh,z+lz]];const t2=RR(.85,1.15);
 for(const k of[0,1,2,1,3,2,2,3,4]){p.push(...P[k]);const q=C(c0).lerp(C(c1),P[k][1]/h).multiplyScalar(t2);c.push(q.r,q.g,q.b);nn.push(0,1,0)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));return g};
const gm=(amp,tr)=>plant(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),amp,tr);
{const near=[],far=[];for(let i=0;i<30000;i++){const z=RR(9,-90),o=Math.pow(R(),1.7)*17,x=cx(z)+(R()<.5?-1:1)*(1.8+o),d=shore(x,z);if(d<.12)continue;const s=RR(.7,1.35)*(d<.6?.75:1);
 (d<1.5?near:far).push({m:place(x,H(x,z)-.02,z,s,R()*6.28),c:C(0xffffff).lerp(C(0xffe79a),fbm(x*.25,z*.25,3)*.8).multiplyScalar(RR(.75,1.1))})}
 const g=blades(9,.42,.011,.2,'#2f4d18','#93b344');inst(g,gm(.1,.8),near,{chunk:9});inst(g,gm(.1,.8),far,{chunk:9,noRefl:1})}
{const re=[];for(let i=0;i<1500;i++){const z=RR(6,-92),x=cx(z)+(R()<.5?-1:1)*RR(1.6,14),d=shore(x,z);if(d<-.55||d>.35||fbm(x*.35+z*.3,z*.22+4,2)<.4)continue;re.push({m:place(x,H(x,z)-.05,z,RR(.8,1.25),R()*6)})}
 const g=blades(8,1.35,.013,.16,'#46622a','#b3bd62',.3),L=[g];for(let i=0;i<2;i++){const s=new THREE.CylinderGeometry(.007,.007,1.35,4).toNonIndexed();s.translate(i*.13-.06,.68,.05*i);const h=new THREE.CapsuleGeometry(.026,.15,3,7).toNonIndexed();h.translate(i*.13-.06,1.32,.05*i);for(const q of[paint(s,()=>C('#7d8a45')),paint(h,()=>C('#5d3a1e'))]){q.deleteAttribute('uv');L.push(q)}}inst(mergeGeometries(L),gm(.045,.7),re,{cast:1})}
for(const [col,ce,np,sz,n] of[['#ffffff','#ffc928',9,.045,520],['#c45cf0','#ffe9a0',6,.042,420],['#ff6a4d','#40200f',5,.055,300],['#ffd22e','#e08a10',6,.036,420]]){
 const p=[],c=[],nn=[],tri=(a,b,d,q)=>{for(const v of[a,b,d]){p.push(...v);c.push(q.r,q.g,q.b);nn.push(0,1,0)}};
 for(let f=0;f<3;f++){const ox=RR(-.1,.1),oz=RR(-.1,.1),h=RR(.32,.52),g=C('#47702a');tri([ox*.4-.005,0,oz*.4],[ox*.4+.005,0,oz*.4],[ox,h,oz],g);
 for(let i=0;i<np;i++){const a=i/np*6.283,w=2.4/np,r=sz;tri([ox,h,oz],[ox+Math.cos(a-w)*r*.75,h+.012,oz+Math.sin(a-w)*r*.75],[ox+Math.cos(a)*r*1.15,h+.016,oz+Math.sin(a)*r*1.15],C(col));tri([ox,h,oz],[ox+Math.cos(a)*r*1.15,h+.016,oz+Math.sin(a)*r*1.15],[ox+Math.cos(a+w)*r*.75,h+.012,oz+Math.sin(a+w)*r*.75],C(col).multiplyScalar(.88))}
 for(let i=0;i<6;i++){const a=i/6*6.283,b=a+1.05,r=sz*.36;tri([ox,h+.022,oz],[ox+Math.cos(a)*r,h+.015,oz+Math.sin(a)*r],[ox+Math.cos(b)*r,h+.015,oz+Math.sin(b)*r],C(ce))}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));
 const l=[];const off=n*.01;for(let i=0;i<n*6&&l.length<n;i++){const z=RR(8,-90),x=cx(z)+(R()<.5?-1:1)*(2.3+Math.pow(R(),1.6)*10),d=shore(x,z);if(d<.35||fbm(x*.3+off,z*.3+off*3,2)<.42)continue;l.push({m:place(x,H(x,z),z,RR(.9,1.4),R()*6,.18,0)})}inst(g,gm(.09,.45),l,{chunk:12})}
// 石頭
{let g=new THREE.IcosahedronGeometry(1,9);g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g,1e-4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),k=.62+.7*fbm(v.x*1.5+v.z+5,v.y*1.5+v.z*.7+5,5);p.setXYZ(i,v.x*k,v.y*k*.7,v.z*k)}g.computeVertexNormals();paint(g,(x,y,z)=>C('#8b857b').lerp(C('#55752f'),ss(.25,.5,y+.35*(ns(x*4+9,z*4+9)-.5))).multiplyScalar(.6+.7*fbm(x*5+9,z*5+y*4+9,3)));
 const l=[];for(let i=0;i<900&&l.length<170;i++){const z=RR(8,-92),x=cx(z)+(R()<.5?-1:1)*RR(1.5,9),d=shore(x,z);if(Math.abs(d)>.6&&R()<.85||Math.abs(x-cx(z))<1.7)continue;const s=Math.pow(R(),2.2)*.75+.13;l.push({m:place(x,H(x,z)+s*.12,z,s,R()*6,RR(-.2,.2),RR(-.2,.2))})}inst(g,new THREE.MeshLambertMaterial({vertexColors:true}),l,{cast:1})}
// 睡蓮
{const g=new THREE.CircleGeometry(1,26,.22,5.84);g.rotateX(-1.5708);paint(g,(x,y,z)=>C('#7fa844').lerp(C('#3f7434'),Math.hypot(x,z)).multiplyScalar(.85+.3*ns(Math.atan2(z,x)*7+30,1)));const l=[],fl=[];
 for(let k=0;k<80;k++){const z0=k<46?RR(-4,-118):RR(-74,-122),s=R()<.5?-1:1,w=z0<-72?RR(1.3,6.5):RR(1.15,2.2),x0=cx(z0)+s*w;for(let i=0;i<9;i++){const x=x0+RR(-.9,.9),z=z0+RR(-1.2,1.2),r=RR(.11,.25);if(shore(x,z)>-.25||Math.abs(x-cx(z))<.75||l.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+r))continue;l.push({x,z,r,m:place(x,.014,z,r,R()*6)});if(R()<.22)fl.push({m:place(x+r*.9,.02,z,RR(.8,1.2),R()*6)})}}
 inst(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),l);
 const L=[];for(let r=0;r<3;r++)for(let i=0;i<9;i++){const q=new THREE.SphereGeometry(1,6,5);q.scale(.022,.008,.058);q.translate(0,0,.055-r*.008);q.rotateX(-.25-r*.42);q.rotateY(i/9*6.283+r*.35);L.push(paint(q,(x,y,z)=>C('#ff9cc4').lerp(C('#fff2f7'),ss(.01,.09,Math.hypot(x,z)))))}
 const ct=new THREE.SphereGeometry(.024,8,6);ct.translate(0,.03,0);L.push(paint(ct,()=>C('#ffc62b')));inst(mergeGeometries(L),new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x331a22}),fl)}

// 水面
const water=new Reflector(new THREE.PlaneGeometry(420,420),{textureWidth:Math.round(EW*.55),textureHeight:Math.round(H2*.55),clipBias:.002,multisample:4,shader:{name:'w',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},uT:T},
vertexShader:`uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform sampler2D tDiffuse;uniform float uT;varying vec4 u;varying vec3 w;${FOGF}
vec2 g(vec2 p){vec2 r=vec2(0.);float a=1.;for(int i=0;i<6;i++){float f=float(i);vec2 d=vec2(cos(f*2.4+.6),sin(f*2.4+.6));float ph=dot(p,d)*(1.3+f*1.25)+uT*(.8+f*.32)+sin(dot(p,d.yx)*.9+f*2.+uT*.3)*1.1;r+=d*cos(ph)*a;a*=.82;}return r;}
void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec2 s=g(w.xz)*.017/(1.+D*.012)+g(w.xz*3.7+4.)*.008/(1.+D*.06);vec3 n=normalize(vec3(-s.x,1.,-s.y));
float f=.03+.97*pow(1.-max(dot(n,v),0.),4.2);vec2 q=u.xy/u.w+s*vec2(1.1,1.6)*min(1.,D*.35+.2)*min(1.,7./D);vec3 r=texture2D(tDiffuse,clamp(q,.002,.998)).rgb;
vec3 h=normalize(v+${sg});float sp=pow(max(dot(n,h),0.),900.)*7.;
vec3 deep=vec3(.035,.085,.07);float a=mix(.62,1.,clamp(f*1.5+D*.03,0.,1.));
vec3 c=(mix(deep,r,clamp(f*1.15+.05,0.,1.))+vec3(1.,.75,.45)*sp*smoothstep(1.1,2.2,r.r));c=mix(c,fogC(-v),(1.-exp(-pow(D*.00125,1.1)))*.8);gl_FragColor=vec4(c,a);}`}});
water.rotation.x=-1.5708;water.position.set(0,0,-150);water.material.transparent=true;sc.add(water);water.camera.layers.set(0);

// 蝴蝶, 鳥, 花粉
const wingT=tex(128,128,(x)=>{x.fillStyle='#fff';x.beginPath();x.moveTo(2,64);x.bezierCurveTo(20,0,120,-8,122,30);x.bezierCurveTo(122,62,70,62,60,66);x.bezierCurveTo(104,70,96,122,64,122);x.bezierCurveTo(34,122,10,90,2,64);x.fill();x.strokeStyle='rgba(20,12,8,.9)';x.lineWidth=8;x.stroke();x.lineWidth=2;for(let i=0;i<6;i++){x.beginPath();x.moveTo(4,64);x.lineTo(112,14+i*20);x.stroke()}});
const flies=[];for(let i=0;i<13;i++){const g=new THREE.Group(),mt=new THREE.MeshLambertMaterial({map:wingT,alphaTest:.4,side:THREE.DoubleSide,color:['#ff9a2e','#5fb4ff','#fff27a','#ffffff','#ff6fa0'][i%5],emissive:['#ff9a2e','#5fb4ff','#fff27a','#ffffff','#ff6fa0'][i%5],emissiveIntensity:.18,emissiveMap:wingT}),pg=new THREE.PlaneGeometry(.085,.1);pg.translate(.0425,0,0);pg.rotateX(-1.5708);
 const a=new THREE.Mesh(pg,mt),b=new THREE.Mesh(pg,mt);const bd=new THREE.Mesh(new THREE.CapsuleGeometry(.004,.05,2,5),new THREE.MeshLambertMaterial({color:0x1c130c}));bd.rotation.x=1.57;g.add(a,b,bd);sc.add(g);flies.push({g,a,b,z:-6-i*7.6,s:i%2?1:-1,o:RR(.75,1.5),p:R()*6})}
const birds=[];{const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.12,.45,.05,-.06,0,0,.13,.45,.05,-.06,.42,.05,.1,0,0,.13,.45,.05,-.06,.95,0,.13,.42,.05,.1],3));wg.computeVertexNormals();const bm=new THREE.MeshLambertMaterial({color:0xf2f0ea,side:THREE.DoubleSide}),bg=new THREE.SphereGeometry(1,8,6);bg.scale(.075,.07,.34);
 for(let i=0;i<11;i++){const g=new THREE.Group(),a=new THREE.Mesh(wg,bm),b=new THREE.Mesh(wg,bm);b.scale.x=-1;g.add(a,b,new THREE.Mesh(bg,bm));sc.add(g);const r=Math.ceil(i/2);birds.push({g,a,b,x:(i%2?1:-1)*r*1.7+RR(-.3,.3),y:RR(-.4,.4),z:r*1.6+RR(-.3,.3),p:R()*6})}}
const dotT=tex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,240,200,.55)');g.addColorStop(1,'rgba(255,230,170,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const PN=420,pol=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:dotT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:C('#ffe2a0').multiplyScalar(.9),fog:false}),PN);pol.frustumCulled=false;pol.layers.set(1);sc.add(pol);const pd=[];for(let i=0;i<PN;i++){const z=RR(2,-100);pd.push([cx(z)+RR(-6,6),RR(.25,3.4),z,R()*6,RR(.010,.026)])}

// 鏡頭
const TX=1.0,TY=1.06,cam=new THREE.PerspectiveCamera(50,1,.12,4000);cam.layers.enable(1);cam.projectionMatrix.makePerspective(-TX*.12,TX*.12,TY*.12,-TY*.12,.12,4000);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateProjectionMatrix=()=>{};
const PXU=EW/1.5,rw=Math.round(TX*2*PXU),rh=Math.round(TY*2*PXU);
const rt=new THREE.WebGLRenderTarget(rw,rh,{type:THREE.HalfFloatType,samples:4});
const mk=()=>new THREE.WebGLRenderTarget(rw>>3,rh>>3,{type:THREE.HalfFloatType,depthBuffer:false}),b1=mk(),b2=mk();
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const blur=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:null},d:{value:new THREE.Vector2()},th:{value:0}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-8;i<=8;i++){float k=exp(-float(i*i)/22.);vec3 c=min(texture2D(t,v+d*float(i)).rgb,vec3(6.));s+=k*(th>0.?max(c-th,0.):c);w+=k;}gl_FragColor=vec4(s/w,1.);}`});
const post=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:rt.texture},b:{value:b1.texture},fade:{value:1}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t,b;uniform float fade;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 p=(v-.5)*vec2(1.5,${(1.5*H2/EW).toFixed(5)});float r=dot(p,p);vec2 q=p*(1.+.18*r+.06*r*r);vec2 u=q/vec2(${(TX*2).toFixed(3)},${(TY*2).toFixed(3)})+.5;
vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*.55;c=aces(c*.74);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.02);
vec2 e=abs(v-.5)*2.;float m=(1.-smoothstep(.965,1.,e.x))*(1.-smoothstep(.965,1.,e.y))*(1.-smoothstep(1.02,1.10,length(p)));
gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2))*m*fade,1.);}`});

const Zt=t=>{const a=4;/* 緩起步後等速 */const v=108/(DUR-a/2);return 2-(t<a?v*t*t/(2*a):v*(t-a/2))};
const yaw=t=>{let s=0;for(let i=-10;i<=10;i++){const z=Zt(Math.max(0,t+i*.35));s+=Math.atan2(-(cx(z-7)-cx(z)),7)}return s/21*.75};
let first=true;
function frame(t){T.value=t+20;const z=Zt(t),x=cx(z);
 const p=V(x,1.32+.018*Math.sin(t*.9)+ss(38,56,t)*.9,z);
 for(const f of flies){const tt=t*.9+f.p,fz=f.z+.8*Math.sin(tt*.5),fx=cx(fz)+f.s*f.o+.45*Math.sin(tt*.8),fy=1.15+.28*Math.sin(tt*1.1)+.07*Math.sin(tt*4);f.g.position.set(fx,fy,fz);f.g.rotation.set(.25,f.s*.8+Math.sin(tt*.6)*1.2,0);const w=.25+.95*Math.abs(Math.sin(t*11+f.p));f.a.rotation.z=w;f.b.rotation.set(0,0,Math.PI-w)}
 for(const b of birds){const k=t-34,bx=-34+k*2.6,bz=-128-k*.9+0;b.g.position.set(bx-b.z*.94+b.x*.33,13+b.y+.3*Math.sin(t+b.p)+k*.06+b.z*.12,bz+b.z*.33+b.x*.94);b.g.rotation.y=Math.atan2(-2.6,.9);const w=.55*Math.sin(t*6.5+b.p);b.a.rotation.z=w;b.b.rotation.z=-w}
 cam.rotation.set(-.055+.045*ss(40,56,t),yaw(t),0,'YXZ');const right=V(1,0,0).applyEuler(cam.rotation);
 pd.forEach((q,i)=>{const s=q[4]*(.75+.35*Math.sin(t*1.6+q[3]*3));M4.compose(V(q[0]+.5*Math.sin(t*.3+q[3]),q[1]+.25*Math.sin(t*.45+q[3]*2),q[2]+.4*Math.sin(t*.25+q[3]*1.7)),cam.quaternion,V(s,s,s));pol.setMatrixAt(i,M4)});pol.instanceMatrix.needsUpdate=true;
 post.uniforms.fade.value=ss(0,2,t)*(1-ss(DUR-2.5,DUR-.1,t));
 rd.setRenderTarget(null);rd.setScissorTest(false);
 for(const e of[0,1]){cam.position.copy(p).addScaledVector(right,(e-.5)*.078);cam.updateMatrixWorld(true);sky.position.copy(p);
  rd.setScissorTest(false);rd.setRenderTarget(rt);rd.render(sc,cam);if(first){rd.shadowMap.autoUpdate=false;first=false}
  const bl=(src,dst,dx,dy,th)=>{qm.material=blur;blur.uniforms.t.value=src.texture;blur.uniforms.d.value.set(dx,dy);blur.uniforms.th.value=th;rd.setRenderTarget(dst);rd.render(qs,qc)};
  bl(rt,b2,1/b1.width,0,1.0);bl(b2,b1,0,1/b1.height,0);
  qm.material=post;rd.setRenderTarget(null);rd.setViewport(e*EW,0,EW,H2);rd.setScissor(e*EW,0,EW,H2);rd.setScissorTest(true);rd.render(qs,qc);rd.setViewport(0,0,W2,H2)}
 return rd.info.render}
return {frame,cv:rd.domElement}}
