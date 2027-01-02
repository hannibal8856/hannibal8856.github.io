// 耶誕樹角色: 上千枝假松枝, 每格依姿勢變形 (彎腰, 扭動, 鼓肚子, 張嘴). 面向 +z, 原點在地面
import {THREE,V,C,PI,R,RR,pick,reseed,cl,ss,mix,mat,basic,add,paint,tube,curveTube,mrg,mesh,S} from './lib.js';
const HT=20.5,prof=h=>{const k=Math.max(0,h/HT);return mix(5.3,1.25,k**.92)+.55*Math.sin(k*PI*1)+.35*Math.max(0,Math.sin(k*PI*7))*(1-k)};
const HM=8.2,HE=13.1;  // 嘴與眼睛的高度
// 一枝松枝: 沿 +y, 針葉環繞
const sprig=(L,n,nl,w)=>{const P=[],N=[],K=[];const tri=(a,b,c,nn,q)=>{for(const v of[a,b,c]){P.push(v.x,v.y,v.z);N.push(nn.x,nn.y,nn.z)}K.push(.62*q,.62*q,.62*q,.62*q,.62*q,.62*q,1.25*q,1.25*q,1.25*q)};
 for(let i=0;i<n;i++){const k=(i+.5)/n,a=i*2.39996+RR(-.3,.3),y=k*L,c=Math.cos(a),s=Math.sin(a),l=nl*(k>.9?.9:1)*RR(.8,1.15)*(.75+.25*Math.sin(k*PI)),o=V(c*.05,y,s*.05),up=mix(.55,1.5,k*k),d=V(c,up,s).normalize(),t=V(-s,0,c).multiplyScalar(w),e=o.clone().addScaledVector(d,l);tri(o.clone().add(t),o.clone().sub(t),e,V(c,.45,s).normalize(),RR(.8,1.2))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return g};
const tinselG=(n,l)=>{const P=[],N=[];for(let i=0;i<n;i++){const d=V(RR(-1,1),RR(-1,1),RR(-1,1)).normalize(),t=V(RR(-1,1),RR(-1,1),RR(-1,1)).cross(d).normalize().multiplyScalar(.07),e=d.clone().multiplyScalar(l*RR(.7,1.1)),nn=V().crossVectors(d,t).normalize(),y0=V(0,RR(-.3,.3),0);for(const v of[y0.clone().add(t),y0.clone().sub(t),e.clone().add(y0)]){P.push(v.x,v.y,v.z);N.push(nn.x,nn.y,nn.z)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return paint(g,C('#fff'))};
const YU=V(0,1,0),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),m4=new THREE.Matrix4(),sc=V();
export function tree(){reseed(77);const g=new THREE.Group(),IM=(geo,m,n)=>{const o=new THREE.InstancedMesh(geo,m,n);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;for(let i=0;i<n;i++)o.setColorAt(i,C('#fff'));g.add(o);return o};
 const mN=mat({roughness:.62,side:THREE.DoubleSide,rim:.35,rimC:'#a8ffd0'}),GR=['#0f5a3a','#13643f','#1a6f48','#0d4f3c','#18705a','#1f7a4a','#136050'];
 // ---- 松枝 ----
 const SP=[];let a=0;for(let i=0;i<1500;i++){const k=(i+.5)/1500,h=i>1380?HT*mix(.78,1.02,(i-1380)/119):HT*(1-Math.sqrt(1-(i+.5)/1381*.975));a+=2.39996;SP.push({h:h+RR(-.3,.3),a:a+RR(-.2,.2),r:prof(h)*RR(.66,1.0),l:mix(1.15,.72,h/HT)*RR(.8,1.2)*mix(.72,1,ss(0,2.2,h)),t:i>1380?RR(.1,1)+1.6*ss(.95,1.02,h/HT):RR(-.55,.35),s:RR(-.5,.5),c:C(pick(GR)).multiplyScalar(RR(.75,1.3))})}
 // 照片裡右下角伸出去的長枝, 起身後變成右手
 const NB=SP.length,sI=IM(sprig(2.5,78,.72,.042),mN,NB),sB=IM(sprig(2.0,64,.55,.04),mN,760);sB.userData.n=0;
 // ---- 姿勢與變形 ----
 let Z;const SEG=26,Cn=Array.from({length:SEG+1},()=>V()),Qn=Array.from({length:SEG+1},()=>new THREE.Quaternion());
 const spine=()=>{const dh=HT/SEG*Z.sy;Cn[0].set(0,Z.lift,0);Qn[0].setFromEuler(new THREE.Euler(Z.pitch0||0,0,Z.roll0||0));const e=new THREE.Euler();for(let i=1;i<=SEG;i++){const k=i/SEG,w=6*k*(1-k)/SEG;e.set(Z.pitch*w,Z.twist/SEG,Z.roll*w);Qn[i].copy(Qn[i-1]).multiply(q1.setFromEuler(e));Cn[i].copy(Cn[i-1]).add(V(0,dh,0).applyQuaternion(Qn[i]))}};
 const at=(h,o)=>{const f=cl(h/HT,-.05,1.08)*SEG,i=cl(Math.floor(f),0,SEG-1),k=f-i;o.q.slerpQuaternions(Qn[i],Qn[i+1],cl(k));o.p.copy(Cn[i]).lerp(Cn[i+1],k);if(k>1||k<0)o.p.copy(Cn[i]).addScaledVector(V(0,1,0).applyQuaternion(o.q),k*HT/SEG*Z.sy);return o};
 const fat=h=>1+Z.belly*Math.exp(-(((h-6.2)/4)**2))+Z.scr*.16*Math.sin(h*1.7);
 const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
 // 嘴: 把附近的枝葉往唇邊推開
 const lip=(h,a)=>{const r=prof(h),f=wrap(a-PI/2);let u=-f*r,v=h-Z.mh;const A=Z.mw,B=Z.mo,cu=Z.mc;v-=cu*(u/A)*(u/A);if(Math.abs(f)>1.9)return{h,a,d:9,u,v};const d=Math.hypot(u/(A+.3),v/(B+.3));const n=(d**4+1)**.25,k=d<1e-3?0:n/d;const un=d<1e-3?0:u*k,vn=d<1e-3?B:v*k;const h2=Z.mh+vn+cu*(un/A)*(un/A);return{h:h2,a:PI/2-un/prof(h2),d,u:un,v:vn}};
 const O={p:V(),q:new THREE.Quaternion()},surf=(h,a,r,out)=>{at(h,O);const R_=r*fat(h)*Z.sx;out.copy(V(Math.cos(a)*R_,0,Math.sin(a)*R_).applyQuaternion(O.q)).add(O.p);return O.q};
 // ---- 內層深色樹身, 嘴的位置往內凹 ----
 const NA=112,NH=90,ig=new THREE.BufferGeometry(),ip=new Float32Array((NA+1)*(NH+1)*3),ic=new Float32Array((NA+1)*(NH+1)*3),ix=[];for(let j=0;j<NH;j++)for(let i=0;i<NA;i++){const b=j*(NA+1)+i;ix.push(b,b+NA+1,b+1,b+1,b+NA+1,b+NA+2)}ig.setAttribute('position',new THREE.BufferAttribute(ip,3));ig.setAttribute('color',new THREE.BufferAttribute(ic,3));ig.setIndex(ix);ig.computeVertexNormals();ig.boundingSphere=new THREE.Sphere(V(0,10,0),60);
 const inner=add(g,ig,mat({roughness:.55,side:THREE.DoubleSide,grain:[2.2,.25]}));inner.frustumCulled=false;const cD=C('#0a3324'),cM=C('#1d7a3c'),cT=C('#06180f');
 const mouthAt=(s,t,dep,out)=>{const v=t*Z.mo,u=s*Z.mw,h=Z.mh+v+Z.mc*s*s;surf(h,PI/2-u/prof(h),prof(h)*.80-dep,out)};
 const setInner=()=>{const p=V();let n=0;for(let j=0;j<=NH;j++)for(let i=0;i<=NA;i++){
   // 角度往正面集中, 讓嘴邊平滑
   const s=i/NA*2-1,a=PI/2+PI*(s*.55+.45*s*s*s),h=j/NH*HT,r=prof(h),f=wrap(a-PI/2),u=-f*r,cv=Z.mh+Z.mc*(u/Z.mw)**2,v=h-cv,d=Math.hypot(u/Z.mw,v/Z.mo),I=Math.abs(f)<1.7?1-ss(.55,1.12,d):0;surf(h,a,r*.80*(1-I*.9)*(1-.75*ss(.9,1,h/HT)),p);ip.set([p.x,p.y,p.z],n*3);const c=cD.clone().lerp(cM,ss(.1,.5,I)*(1-ss(.5,1,I)*.6)).lerp(cT,ss(.75,1,I)*.5);ic.set([c.r,c.g,c.b],n*3);n++}ig.attributes.position.needsUpdate=ig.attributes.color.needsUpdate=true;ig.computeVertexNormals()};
 // 舌頭: 一片柔軟的嫩葉
 const TW=10,TL=22,tg=new THREE.PlaneGeometry(1,1,TW,TL);paint(tg,(x,y)=>C('#7ed04a').lerp(C('#3f9a3a'),cl(Math.abs(x)*1.5)).multiplyScalar(Math.abs(x)<.06?1.25:1));const tongue=add(g,tg,mat({side:THREE.DoubleSide,roughness:.4,rim:.3}));tongue.frustumCulled=false;
 // ---- 吊球: 隨樹身移動 ----
 const balls=[],BM=(c,r=.18,m=.85)=>mat({color:C(c),metalness:m,roughness:r});const bg=new THREE.SphereGeometry(1,28,20);paint(bg,C('#fff'));const cap=paint(new THREE.CylinderGeometry(.22,.26,.28,14).translate(0,1.05,0),C('#caa64a'));
 const mB={red:BM('#c01a22'),gold:BM('#e8a820'),silver:BM('#d8dde2',.22),blue:BM('#2f78c8'),white:BM('#f2f0ee',.25,.2),capm:BM('#caa64a',.3)};
 const ball=(h,a,r,c)=>{const o=new THREE.Group();add(o,bg,mB[c]);add(o,cap,mB.capm);o.scale.setScalar(r);g.add(o);balls.push({o,h,a,r})};
 const ang=d=>PI/2-d*PI/180;  // 0 = 正面, 正值 = 畫面左側的反面
 for(const [h,d,r,c] of[[16.8,-42,.5,'white'],[11.3,-52,.52,'red'],[10.9,58,.6,'gold'],[14.6,80,.5,'blue'],[4.3,-50,.55,'white'],[2.5,26,.85,'silver'],[1.4,14,.42,'blue'],[3.6,62,.6,'red'],[6.2,-78,.6,'gold'],[7.4,76,.55,'silver'],[2,-22,.5,'red'],[17.6,38,.42,'gold'],[5,130,.6,'red'],[9,150,.6,'gold'],[12,-130,.55,'silver'],[7,-150,.6,'blue'],[15,170,.5,'red']])ball(h,ang(d),r,c);
 // ---- 彩帶 ----
 const TS=[];const gar=(pts,cs,sz=1)=>{const c=new THREE.CatmullRomCurve3(pts.map(([h,d])=>V(d,h,0))),n=Math.ceil(c.getLength()/10*1.0*sz+pts.length*5);for(let i=0;i<=n;i++){const p=c.getPoint(i/n);TS.push({h:p.y,a:ang(p.x),s:RR(.85,1.15)*.78,c:C(cs[i%cs.length])})}};
 const RD=['#d2101c','#e0202a','#c00c18'],MX=['#d8202a','#e8b02a','#e8a81c','#d2301c'],GD=['#f0b82a','#e8a81c','#f4cc50','#5a8ad0'];
 gar([[18.6,42],[18.2,8],[17.2,-14],[16.1,-20],[15.1,-6],[14.9,34]],RD,1.3);
 gar([[6.3,-62],[5.4,-38],[4.6,-18],[3.6,-8],[2.4,-10],[1.2,-16],[.4,-24]],MX);gar([[10.4,40],[9,50],[7.3,50],[5.6,44],[4,38],[3,44]],GD);gar([[12.6,-60],[11.6,-90],[11,-130],[11,-170],[11.4,-210],[12,-250],[12.6,-292]],RD);gar([[5,70],[4.2,110],[4.4,150],[5,190],[5.4,230],[5.6,280]],MX);
 const tI=IM(tinselG(26,.62),mat({metalness:.75,roughness:.28,side:THREE.DoubleSide}),TS.length);
 // ---- 小燈 ----
 const LT=[];{let b=0;for(let i=0;i<120;i++){const k=(i+.5)/120;b+=.62;LT.push({h:mix(.8,HT-.6,k),a:b+RR(-.2,.2),c:C(pick(['#ffcf70','#ffcf70','#ff6a50','#70d0ff','#ffd890','#8aff90'])),p:RR(0,6)})}}
 const lB=basic({color:C('#fff')}),lI=IM(new THREE.SphereGeometry(.125,8,6),lB,LT.length);lI.castShadow=false;const ML=46,mI=IM(new THREE.SphereGeometry(.13,8,6),lB,ML);mI.castShadow=false;
 // ---- 頂端星星 ----
 const star=new THREE.Group();g.add(star);{const L=[new THREE.SphereGeometry(.28,12,10)];for(let i=0;i<22;i++){const y=1-2*(i+.5)/22,q=i*2.39996,r=Math.sqrt(1-y*y),d=V(r*Math.cos(q),y,r*Math.sin(q)).multiplyScalar(RR(1.9,2.7));L.push(tube(V(),d,.055,.02,5))}add(star,mrg(L.map(q=>paint(q,C('#f2f4f8')))),mat({metalness:.7,roughness:.25}));star.userData.m=star.children[0].material;star.userData.m.emissive=C('#cfd8ff')}
 // ---- 眼睛: 吊球外殼當眼皮 ----
 const eyeM=mat({roughness:.12,nrm:'',pars:'uniform vec2 gz;uniform float pu;',un:{},col:''});
 const mkEye=(c)=>{const o=new THREE.Group(),un={gz:{value:new THREE.Vector2()},pu:{value:.42},hl:{value:0}};const m=mat({roughness:.1,un,pars:'uniform vec2 gz;uniform float pu,hl;',col:`{vec3 q=normalize(vOP);vec3 g=normalize(vec3(gz,1.));float d=acos(clamp(dot(q,g),-1.,1.));vec3 w=vec3(.97,.96,.93);vec3 ir=mix(vec3(.20,.62,.30),vec3(.05,.30,.16),smoothstep(.3,.62,d))*(.85+.3*n3(vec3(atan(q.y-g.y,q.x-g.x)*6.,1.,1.)));vec3 c=mix(ir,w,smoothstep(.60,.64,d));c=mix(vec3(.02),c,smoothstep(pu-.02,pu+.02,d));diffuseColor.rgb=c;}`,nrm:`{vec3 q=normalize(vOP);vec3 g=normalize(vec3(gz+vec2(-.28,.32),1.));float d=acos(clamp(dot(q,g),-1.,1.));totalEmissiveRadiance+=vec3(1.6)*(1.-smoothstep(.13,.17,d));g=normalize(vec3(gz+vec2(.25,-.28),1.));d=acos(clamp(dot(q,g),-1.,1.));totalEmissiveRadiance+=vec3(.9)*(1.-smoothstep(.06,.09,d))*(.4+hl);}`});
  add(o,paint(new THREE.SphereGeometry(1,40,30),C('#fff')),m);const ld=s=>{const q=new THREE.SphereGeometry(1.07,40,16,0,PI*2,0,PI/2);if(s<0)q.rotateX(PI);const e=new THREE.Group();add(e,mrg([paint(q,C('#fff')),paint(new THREE.TorusGeometry(1.055,.045,8,40).rotateX(PI/2),C('#fff'))]),mB[c]);o.add(e);e.children[0].material.side=THREE.DoubleSide;return e};const up=ld(1),dn=ld(-1);const cp=add(o,cap,mB.capm);cp.scale.setScalar(1.05);g.add(o);return{o,un,up,dn}};
 const EY=[mkEye('gold'),mkEye('silver')];
 // 眉毛: 紅彩帶
 const bI=IM(tinselG(30,.42),mat({metalness:.6,roughness:.35,side:THREE.DoubleSide}),22);
 // 鮮奶油
 const cream=add(g,mesh((x,y,z)=>{let d=S.ell(x,y,z,0,0,0,.62,.44,.34);for(const [a,b,e,f] of[[.34,.20,.12,.30],[-.30,.14,.14,.32],[.05,-.22,.16,.30],[-.52,-.10,.02,.22],[.62,.02,.02,.18]])d=S.u(d,S.sph(x,y,z,a,b,e,f),.12);return d},[-1,-.8,-.6],[1,.8,.7],.06,()=>C('#fffaf0')),mat({roughness:.35,rim:.2})),cream2=add(g,cream.geometry,cream.material);
 // ---- 腳: 樹枝捲成的短腿, 鞋頭掛鈴鐺 ----
 const feet=[0,1].map(()=>{const o=new THREE.Group();add(o,mesh((x,y,z)=>Math.max(S.u(S.ell(x,y,z,0,.75,.9,1.25,.95,2.0),S.ell(x,y,z,0,1.1,-.1,1.05,1.2,1.1),.4),-y+.03),[-1.6,-.1,-1.7],[1.6,2.6,3.3],.14,(x,y)=>C(y<.28?'#3a2010':'#6e4526')),mat({roughness:.75,grain:[3,.35]}));add(o,bg,mB.gold).position.set(0,1.5,3.05);o.children[1].scale.setScalar(.42);g.add(o);return o});
 // 把一條曲線鋪滿松枝 (手臂, 腿)
 const B={n:0};const clothe=(pts,r0,r1,n,sz,fing)=>{const c=new THREE.CatmullRomCurve3(pts);const rs=i=>{const s=Math.sin(i*91.7)*4375.5;return s-Math.floor(s)};for(let i=0;i<n;i++){const k=(i+.5)/n,p=c.getPoint(k),t=c.getTangent(k).normalize(),a=i*2.39996,x=V(0,1,.13).cross(t).normalize(),y=V().crossVectors(t,x),o=x.multiplyScalar(Math.cos(a)).add(y.multiplyScalar(Math.sin(a))),rr=mix(r0,r1,k);p.addScaledVector(o,rr*.55);const d=o.clone().multiplyScalar(.75).addScaledVector(t,.85).normalize();q1.setFromUnitVectors(YU,d);const s=sz*(.8+.4*rs(i))*mix(1,r1/r0,k*.6);m4.compose(p,q1,sc.set(s,s,s));sB.setMatrixAt(B.n,m4);sB.setColorAt(B.n++,C(GR[i%7]).multiplyScalar(.8+.5*rs(i+9)))}
  if(fing){const e=c.getPoint(1),t=c.getTangent(1).normalize();fing.forEach((f,i)=>{for(let j=0;j<5;j++){const d=f.clone().normalize();q1.setFromUnitVectors(YU,d);const s=j==4?.95:.8;m4.compose(e.clone().addScaledVector(d,j*.32-.2),q1.multiply(q2.setFromAxisAngle(YU,j*2)),sc.set(s*.62,s*.8,s*.62));sB.setMatrixAt(B.n,m4);sB.setColorAt(B.n++,C(GR[(i+j)%7]))}})}};
 const ro=V(),oq=new THREE.Quaternion();
 const D0={lift:0,sy:1,sx:1,pitch:0,roll:0,twist:0,belly:0,scr:0,mh:HM,mw:3.3,mo:.22,mc:.9,open:[1,1],gaze:[0,0],brow:[0,0],pupil:.42,low:.0,sq:0,glow:1,tong:0,cream:0,arms:null,legs:null,eyeIn:1,stand:1};
 const pose=(o,t=0)=>{Z={...D0,...o};spine();setInner();
  for(let i=0;i<NB;i++){const s=SP[i],w=lip(s.h,s.a),h=cl(w.h,-.2,HT+.5),q=surf(h,w.a,prof(h)*(s.r/prof(s.h)),ro);
   // 眼睛附近的枝葉讓開
   const f=wrap(w.a-PI/2),e=Math.min(Math.hypot((f*prof(h)+1.75),(h-HE)),Math.hypot((f*prof(h)-1.75),(h-HE)));const sh=Math.abs(f)<1.3?mix(1,ss(.6,2.3,e),Z.eyeIn):1;
   const c=Math.cos(w.a),sn=Math.sin(w.a);let dy=s.t+(.55*cl(Z.lift/4)*(1-ss(0,3,s.h))),tx=s.s;const nr=Math.abs(f)<1.7?1-ss(1,2.2,w.d):0;if(nr>0){const l=Math.hypot(w.u,w.v)||1;dy+=nr*1.0*w.v/l;tx+=-nr*1.0*w.u/l*-1}
   const wb=.06*Math.sin(t*1.7+i*.7)*Z.stand;const d=V(c-sn*(tx+wb),dy,sn+c*(tx+wb));if(nr>0){d.x+=nr*w.u/ (Math.hypot(w.u,w.v)||1)*.5}d.normalize().applyQuaternion(q);q1.setFromUnitVectors(YU,d);const S_=s.l*mix(.25,1,sh)*(1-.35*nr);m4.compose(ro,q1,sc.set(S_,S_*(1-.2*Z.scr),S_));sI.setMatrixAt(i,m4);sI.setColorAt(i,s.c)}
  sI.instanceMatrix.needsUpdate=sI.instanceColor.needsUpdate=true;
  const put=(h,a,k)=>{const w=lip(h,a);const q=surf(w.h,w.a,prof(w.h)+k,ro);return q};
  for(const b of balls){b.o.visible=b!==Z.hide;put(b.h,b.a,.75);b.o.position.copy(ro);b.o.position.y-=b.r;b.o.rotation.z=.08*Math.sin(t*2.2+b.h)*(1+Z.stand)}
  TS.forEach((s,i)=>{put(s.h,s.a,.95);q1.set(Math.sin(i*3.1),Math.cos(i*1.7),Math.sin(i*5.3),Math.cos(i*2.9)).normalize();m4.compose(ro,q1,sc.set(s.s,s.s,s.s));tI.setMatrixAt(i,m4);tI.setColorAt(i,s.c)});tI.instanceMatrix.needsUpdate=tI.instanceColor.needsUpdate=true;
  LT.forEach((s,i)=>{put(s.h,s.a,.85);m4.makeTranslation(ro.x,ro.y,ro.z);const z=.9+.35*Math.min(Z.glow,2)/2;m4.scale(sc.set(z,z,z));lI.setMatrixAt(i,m4);lI.setColorAt(i,s.c.clone().multiplyScalar((Z.glow>1.2?1:.45+.55*Math.sin(t*2.4+s.p)**2)*2.2*Z.glow))});lI.instanceMatrix.needsUpdate=lI.instanceColor.needsUpdate=true;
  // 嘴裡的小燈
  for(let i=0;i<ML;i++){const k=Math.sqrt((i+.5)/ML)*.92,a=i*2.39996;const s=k*Math.cos(a),u=k*Math.sin(a);mouthAt(s,u,prof(Z.mh)*.80*.9*(1-ss(.5,1.1,k))-.15,ro);m4.makeTranslation(ro.x,ro.y,ro.z);const z=Z.mo>.6?1:.001;m4.scale(sc.set(z,z,z));mI.setMatrixAt(i,m4);mI.setColorAt(i,C(['#ffc860','#ff7a50','#ffe0a0','#80e070'][i%4]).multiplyScalar(1.6*Z.glow))}mI.instanceMatrix.needsUpdate=mI.instanceColor.needsUpdate=true;
  tongue.visible=Z.mo>.6;if(tongue.visible){const p=tg.attributes.position,a=V(),b=V(),sd=V(1,0,0).applyQuaternion(at(Z.mh,O).q);mouthAt(0,-.55,prof(Z.mh)*.5,a);mouthAt(0,-.80,-.6-Z.tong*.9,b);const dn=V(0,-1,0).applyQuaternion(O.q);for(let j=0;j<=TL;j++)for(let i=0;i<=TW;i++){const k=1-j/TL,s=i/TW*2-1,w=Z.mw*.55*Math.sqrt(Math.max(0,1-Math.max(0,(k-.55)/.45)**2))*(.8+.2*k)+.02;ro.copy(a).lerp(b,Math.min(k*1.25,1)).addScaledVector(sd,s*w).addScaledVector(dn,-.35*s*s+.1+Z.tong*2.4*Math.max(0,k-.72)/.28-.45*Math.sin(k*PI));p.setXYZ(j*(TW+1)+i,ro.x,ro.y,ro.z)}p.needsUpdate=true;tg.computeVertexNormals()}
  // 眼睛
  EY.forEach((E,i)=>{const s=i?1:-1,h=HE,r=prof(h);const q=surf(h,PI/2-s*1.75/r,r+.35,ro);E.o.position.copy(ro);E.o.quaternion.copy(q);const sz=i?1.28:1.38;E.o.scale.setScalar(sz);E.un.gz.value.set(...Z.gaze);E.un.pu.value=Z.pupil;E.un.hl.value=Z.hl||0;const op=Z.open[i];E.up.rotation.set(mix(.02,-1.25,op),0,-s*(Z.brow[1]||0)*.5*(1-.0));E.dn.rotation.set(mix(.02,1.2,cl(op-Z.sq)),0,0)});
  bI.visible=Z.eyeIn>.5&&!Z.noBrow;for(let i=0;i<22;i++){const s=i<11?-1:1,k=(i%11)/10*2-1,h=HE+1.95+Z.brow[0]+s*k*Z.brow[1]*-.9*1+.28*(1-k*k),u=s*1.75+k*1.15;surf(h,PI/2-u/prof(HE),prof(HE)+1.25,ro);q1.set(Math.sin(i*3.1),Math.cos(i*1.7),Math.sin(i*5.3),Math.cos(i*2.9)).normalize();const z=Math.max(.001,Z.browK??1)*(1-.35*k*k);m4.compose(ro,q1,sc.set(z,z,z));bI.setMatrixAt(i,m4);bI.setColorAt(i,C(RD[i%3]))}bI.instanceMatrix.needsUpdate=bI.instanceColor.needsUpdate=true;
  cream.visible=cream2.visible=Z.cream>0;if(Z.cream){mouthAt(.80,.62,-1.3,ro);cream.position.copy(ro);cream.scale.setScalar(.95);mouthAt(-.50,-1.12,-1.35,ro);cream2.position.copy(ro);cream2.scale.setScalar(.72);cream2.rotation.z=.5}
  const q=at(HT,O);star.position.copy(q.p).add(V(0,2.1,0).applyQuaternion(q.q));star.quaternion.copy(q.q);star.userData.m.emissiveIntensity=.25*Z.glow;
  // 手腳
  B.n=0;const L=Z.legs;feet.forEach((f,i)=>{f.visible=!!L;if(!L)return;const s=i?1:-1,l=L[i];f.position.set(...l.p);f.rotation.set(l.rx||0,l.ry??s*.25,0,'YXZ');const hp=V(s*2.1,Z.lift+1.2,0),an=V(0,1.6,-.1).applyEuler(f.rotation).add(f.position);clothe([hp,hp.clone().lerp(an,.5).add(V(s*.2,0,.5)),an],1.3,.95,46,.62)});
  if(Z.arms)Z.arms.forEach((A,i)=>{if(!A)return;const s=i?1:-1;surf(A.h??10.4,PI/2-s*1.25,prof(10)*.8,ro);const a=ro.clone(),b=V(...A.p),m=a.clone().lerp(b,.5).add(V(...(A.b||[s*1.2,-.8,.3])));const d=b.clone().sub(m).normalize(),x=V(...(A.up||[0,1,0])).addScaledVector(d,-V(...(A.up||[0,1,0])).dot(d)).normalize(),y=V().crossVectors(d,x);const sp=A.sp??.75;clothe([a,m,b],1.15,.75,130,.74,[d.clone().addScaledVector(x,sp),d.clone().addScaledVector(y,sp*.25),d.clone().addScaledVector(x,-sp*.7),d.clone().addScaledVector(y,s*-sp*1.1).addScaledVector(x,.3)])});
  sB.count=Math.max(B.n,1);sB.visible=B.n>0;sB.instanceMatrix.needsUpdate=sB.instanceColor.needsUpdate=true};
 // 嘴中央與嘴內方向 (相對樹的原點)
 const mouth=()=>{mouthAt(0,0,0,ro);return{p:ro.clone(),q:at(Z.mh,O).q.clone()}};
 return{g,pose,mouth,balls,ballGeo:bg,gold:mB.gold}}
