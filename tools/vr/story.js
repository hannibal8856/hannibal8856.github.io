// 毛毛蟲的旅程: 120 秒分鏡. 單位 1 = 10 公分
import {THREE,V,C,PI,R,RR,reseed,cl,ss,mix,pipeline,mat,basic,add,paint,tube,curveTube,mtx,tex,T,WIND,mrg,fbm,inst} from './lib.js';
import {pipeline360,prepare} from './pipe360.js';
import {girl,caterpillar,butterfly,chrysalis,CLIP} from './chars.js';import {room,terrarium,eatLeaf,garden,branch,sky,pathX,GY,leafGeo} from './sets.js';
// 360 版才看得到的房子兩側與後方: 樹, 灌木, 遠樹
const back360=GD=>{reseed(360);const l=[],far=[],tk=[],cr=['#5f9a42','#74ac4a','#4d8640','#8ab652'];
 for(let i=0;i<26;i++){const s=i&1?1:-1,x=-8+s*RR(38,95),z=RR(-24,70),h=RR(11,17);tk.push(paint(curveTube([V(x,-1.6,z),V(x+RR(-.8,.8),h*.5,z),V(x+RR(-1.5,1.5),h,z)],q=>1.05-.5*q,8,9),C('#7a5b40')));for(let k=0;k<8;k++){const a=k*2.4,r=k?RR(2.6,5):0;l.push({m:mtx(x+Math.cos(a)*r,h+RR(-1.5,3.5)+(k?0:3),z+Math.sin(a)*r,RR(1.15,1.7),R()*6),c:C(cr[i%4]).lerp(i%5==2?C('#ffb7d0'):C('#8ab652'),i%5==2?.9:.2)})}}
 for(let i=0;i<30;i++){const s=i&1?1:-1;l.push({m:mtx(s*RR(29,60)-4,.6,RR(-24,30),RR(.8,1.5),R()*6),c:C(cr[i%4])})}
 for(let i=0;i<120;i++){const a=i/119*PI+RR(-.02,.02),r=RR(170,205);far.push({m:mtx(Math.cos(a)*r-10,RR(2,7),-30+Math.sin(a)*r,RR(4,7),R()*6),c:C(cr[i%4]).multiplyScalar(.9)})}
 add(GD.g,mrg(tk),mat({grain:[1.6,.4]}));inst(GD.lc,GD.lm,l,GD.g,{chunk:40});inst(GD.lc,GD.lm,far.map(q=>({m:q.m.multiply(new THREE.Matrix4().makeScale(.6,.6,.6)),c:q.c})),GD.g,{cast:false,chunk:400})};
export const DUR=120,CUT=[0,14,28,40,54,64,72,86,100,120];
const Q=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ')),basis=(x,y,z)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x.clone().normalize(),y.clone().normalize(),z.clone().normalize()));
// 關鍵點內插: 數字或向量
const kf=(K,t)=>{if(t<=K[0][0])return K[0][1].clone?K[0][1].clone():K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i],u=ss(a[0],b[0],t);return a[1].clone?a[1].clone().lerp(b[1],u):mix(a[1],b[1],u)}const l=K[K.length-1][1];return l.clone?l.clone():l};
const cur=(P)=>{const c=new THREE.CatmullRomCurve3(P,false,'centripetal');c.arcLengthDivisions=400;const L=c.getLength();return{c,L,at:s=>{const u=cl(s/L),p=c.getPointAt(u),t=c.getTangentAt(u);if(s<0)p.addScaledVector(t,s);if(s>L)p.addScaledVector(t,s-L);return{p,t}}}};
// 平面內的路徑, 法線 = 切線旋轉 90 度
const planar=(pts,ax)=>{const c=cur(pts);return Object.assign(s=>{const {p,t}=c.at(s);return{p,n:V().crossVectors(ax,t).normalize()}},{L:c.L})};
const flat=pts=>{const c=cur(pts);return Object.assign(s=>{const {p}=c.at(s);return{p,n:V(0,1,0)}},{L:c.L})};
const blinkAt=(t,L)=>{let b=0;for(const x of L)b=Math.max(b,1-Math.abs(t-x)/.13);return cl(b*1.3)};
// 寬 = 高 時輸出 360 度上下立體版 (X), 否則輸出左右眼版
export function init(W2,H2){const X=W2===H2,P=X?pipeline360(W2,H2):pipeline(W2,H2),sc=new THREE.Scene(),SK=sky();sc.fog=new THREE.Fog(0xffffff,40,300);
 const hemi=new THREE.HemisphereLight(0xffffff,0x888888,1),sun=new THREE.DirectionalLight(0xffffff,1),lampL=new THREE.PointLight(0xffa04a,0,30,1.4);sun.castShadow=true;sun.shadow.mapSize.set(X?5120:3072,X?5120:3072);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;lampL.position.set(5,7.2,-16.6);sc.add(hemi,sun,sun.target,lampL,SK.m);
 const RM=room(),TR=terrarium(),GD=garden(X),BR=branch(),EL=eatLeaf(),G=girl(),CAT=caterpillar(),BF=butterfly('sw'),CH=chrysalis();TR.g.position.set(-3,7.6,-14.9);BR.g.position.set(-31,7.2,-74);BR.g.rotation.y=.75;sc.add(RM.g,TR.g,GD.g,BR.g,EL.g,G.g,CAT.g,BF.g,CH.g);
 const carry=eatLeaf();sc.add(carry.g); // 托著毛毛蟲的葉子
 const FR=['or','bl','wh','pk','sw','or','bl','wh','pk'].map((k,i)=>{const b=butterfly(k,false);sc.add(b.g);return{b,i}});
 reseed(99);
 // 粒子: 灰塵/螢火蟲/雨/花瓣
 const dotT=tex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
 const pts=(n,c)=>{const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:dotT,color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),n);m.frustumCulled=false;sc.add(m);m.userData.d=Array.from({length:n},()=>[R(),R(),R(),R()*6.28,R()]);return m};
 const dust=pts(150,C('#ffe2b0').multiplyScalar(.55)),fire=pts(46,C('#d8ff6a').multiplyScalar(1.8));
 const rain=new THREE.InstancedMesh(new THREE.PlaneGeometry(.0075,1),new THREE.MeshBasicMaterial({color:0xcfe4f2,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide,fog:false}),420);rain.frustumCulled=false;sc.add(rain);const rd=Array.from({length:420},()=>[RR(-5,5),R(),RR(-9,1.8),RR(.5,1.2)]);
 const petG=leafGeo(.34,.75,.3,4),pet=new THREE.InstancedMesh(petG,mat({side:THREE.DoubleSide,sss:.8}),170);pet.frustumCulled=false;sc.add(pet);const pd=Array.from({length:170},(_,i)=>{pet.setColorAt(i,C(['#ffc2d6','#fff0f4','#ff9ab8','#ffe0a0'][i%4]));return[RR(-14,14),R(),R(),R()*6.28,RR(.5,1.2)]});
 // 光束
 const shT=tex(64,256,(x,w,h)=>{const d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=(j*w+i)*4,a=Math.pow(Math.sin(PI*(i+.5)/w),1.5)*Math.pow(1-j/h,1.1)*ss(0,.08,j/h);d.data[q]=255;d.data[q+1]=236;d.data[q+2]=190;d.data[q+3]=a*255}x.putImageData(d,0,0)}),shM=new THREE.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.1,side:THREE.DoubleSide,fog:false}),shaft=new THREE.Group();{const D=V(10,-8.5,8).normalize();for(let i=0;i<7;i++){const g=new THREE.PlaneGeometry(2.4,21);g.translate(0,-10.5,0);const m=new THREE.Mesh(g,shM),y=D.clone().negate(),x=V().crossVectors(y,V(.3,.2,1)).normalize();m.quaternion.copy(basis(x,y,V().crossVectors(x,y)));m.position.set(-7.6+i*1.65,18.8-(i%3)*1.6,-19.6);shaft.add(m)}}sc.add(shaft);
 // 絲線
 const silkM=mat({roughness:.3,rim:1,transparent:true}),silk=new THREE.Group();{const L=[];for(let i=0;i<5;i++)L.push(curveTube([V(-.10,.36+i*.012,-.06),V(-.31,.20+i*.02,.18),V(0,.13+i*.022,.36),V(.31,.20+i*.02,.18),V(.10,.36+i*.012,-.06)],.0065,30,5));{const q=new THREE.SphereGeometry(.13,16,10);q.scale(.8,1.1,.5);q.translate(0,-.74,-.13);L.push(q)}add(silk,paint(mrg(L),C('#fffdf4')),silkM);sc.add(silk)}
 // ---- 光線 ----
 const E=o=>{const S=o.sun,d=V(...S.d).normalize();hemi.color.set(o.hs);hemi.groundColor.set(o.hg);hemi.intensity=o.hi;sun.color.set(S.c);sun.intensity=S.i;const t=V(...S.t),r=X?(S.far===110?64:44):S.r;sun.target.position.copy(t);sun.position.copy(t).addScaledVector(d,S.far||60);const k=sun.shadow.camera;k.left=-r;k.right=r;k.top=r;k.bottom=-r;k.near=1;k.far=(S.far||60)*2;k.updateProjectionMatrix();sun.target.updateMatrixWorld();sc.fog.color.set(o.fc);sc.fog.near=o.fn;sc.fog.far=o.ff;const U=SK.U;U.top.value.set(o.top);U.bot.value.set(o.bot);U.sd.value.copy(o.skyd?V(...o.skyd).normalize():d);U.sc.value.set(S.c);U.sk.value=o.sk??1;U.cl.value=o.cl??.5;U.cc.value.set(o.cc||'#fff');U.st.value=o.st||0;U.mk.value=o.mk||0;if(o.md)U.md.value.set(...o.md).normalize();P.G.expo.value=o.ex||1;P.G.bloom.value=o.bl??.3;lampL.intensity=o.lamp||0;RM.lamp.color.set(o.lamp?'#ffc070':'#fff0dc').multiplyScalar(o.lamp?1.5:.75);TR.glass.uniforms.k.value=o.gk??1;P.G.sat.value=o.sat??1.05};
 const NIGHT={sat:.74,hs:'#5a78b8',hg:'#232a48',fc:'#16244a',top:'#050c24',bot:'#24427a',st:1,sk:0,cl:.35,cc:'#34466e',mk:1,bl:.5,gk:.45,fn:30,ff:260};
 const DAY={sat:.96,hs:'#cfe4ff',hg:'#c8a583',fc:'#dcecf4',top:'#2f7fd8',bot:'#cfe8f6',fn:60,ff:330,cl:.55,bl:.28};
 const mixE=(a,b,k)=>{const o={...a};for(const q of['hs','hg','fc','top','bot','cc'])o[q]='#'+C(a[q]||'#fff').lerp(C(b[q]||'#fff'),k).getHexString();for(const q of['hi','st','sk','cl','mk','bl','ex','fn','ff'])o[q]=mix(a[q]??(q=='ex'||q=='sk'?1:0),b[q]??(q=='ex'||q=='sk'?1:0),k);return o};
 // ---- 路徑 ----
 const p1=planar([V(1.3,4.2,-20.82),V(1.3,6,-20.82),V(1.3,8.35,-20.82),V(1.3,8.62,-21.05),V(1.3,8.66,-21.42),V(1.3,8.80,-21.58),V(1.3,8.98,-21.45),V(1.3,9.02,-21.0),V(1.3,9.02,-20.2),V(1.3,9.02,-19.2),V(1.3,9.02,-18.4)],V(-1,0,0));
 // 毛毛蟲在床上: 沿被面起伏走, 取身體寬度內的最高點, 才不會陷進被子
 const p2=(()=>{const c=cur([V(8.1,0,-7.6),V(8.25,0,-9.2),V(8.5,0,-10.8),V(8.9,0,-12),V(9.2,0,-13)]),n=90,top=(x,z)=>{let m=-9;for(const a of[-.2,-.1,0,.1,.2])for(const b of[-.12,0,.12])m=Math.max(m,RM.bedY(x+a,z+b));return m};const H=[];for(let i=-20;i<=n+10;i++){const {p}=c.at(i/n*c.L);H.push(top(p.x,p.z))}
  const h=s=>{const f=cl((s/c.L*n)+20,0,H.length-1.001),i=Math.floor(f);return mix(H[i],H[i+1],f-i)},hs=s=>{let a=0,w=0;for(let k=-3;k<=3;k++){const q=1-.8*(k/3)**2;a+=q*h(s+k*.07);w+=q}return a/w};
  return s=>{const {p,t}=c.at(s),y=hs(s)+.02,g=(hs(s+.12)-hs(s-.12))/.24;p.y=y;return{p,n:V(-t.x*g,1,-t.z*g).normalize()}}})();
 const tx=TR.g.position,wx=tx.x-2.36,fy=tx.y+.62;
 const p5=planar([V(tx.x+.9,fy+.05,tx.z+.55),V(tx.x-.6,fy,tx.z+.55),V(wx+.35,fy+.02,tx.z+.55),V(wx+.04,fy+.35,tx.z+.55),V(wx+.02,fy+1.4,tx.z+.55),V(wx+.02,tx.y+TR.top-.1,tx.z+.55),V(wx-.05,tx.y+TR.top+.05,tx.z+.55),V(wx-.13,tx.y+TR.top-.1,tx.z+.55),V(wx-.14,fy+1.4,tx.z+.55),V(wx-.16,fy+.2,tx.z+.55),V(wx-.5,tx.y+.03,tx.z+.55),V(wx-2,tx.y,tx.z+.55)],V(0,0,-1));
 {let b=0;for(let s=0;s<p5.L;s+=.02)if(p5(s).p.y>p5(b).p.y)b=s;var RIM=b}
 const p5b=flat([V(-.1,9,-18.7),V(-.1,9,-19.6),V(-.1,9,-20.6),V(-.35,9,-21.1),V(-1.0,9,-21.38),V(-2.6,9,-21.4)]);
 const Y=(p,q)=>p.clone().applyQuaternion(BR.g.quaternion).add(BR.g.position); // 枝條座標 -> 世界
 const bAx=V(1,0,0).applyQuaternion(BR.g.quaternion),bN=V(0,0,1).applyQuaternion(BR.g.quaternion);
 const p6=(()=>{const c=cur([V(.06,-3.6,.10),V(-.03,-2,.14),V(0,0,.17),V(.05,1.0,.15)].map(p=>Y(p)));return s=>({p:c.at(s).p,n:bN})})();
 // 花園飛行: 蝴蝶
 const girlP=V(-14,GY(-14,-52)+9.95,-52),fin=V(-16.0,girlP.y+.62,-54.0);
 const fly=cur([V(-22,8.6,-152),V(-13,6.2,-140),V(-5,5.6,-128),V(-7,7.4,-116),V(-15,5.6,-104),V(-22,5.4,-93),V(-20,7.6,-82),V(-16,6.8,-73),V(-20.2,8.4,-65.5),V(-21.3,10.0,-58.6),V(-19.2,10.7,-55.0),fin.clone().add(V(0,.5,-.6)),fin.clone().add(V(0,.13,0))]);
 const fs=t=>{const u=t-100,D=11.2;const k=cl(u/D);return fly.L*(k<.8?k*1.08:1-(1-.8*1.08)*Math.pow((1-k)/.2,1.55)*1)};
 const bpos=t=>{const p=fly.c.getPointAt(cl(fs(t)/fly.L)),w=1-ss(109.6,111.2,t);return p.add(V(.35*Math.sin(t*2.1),.26*Math.sin(t*3.7+1)+.16*Math.sin(t*6.1),0).multiplyScalar(w))};
 const leave=t=>{const u=Math.max(0,t-114.6);return fin.clone().add(V(-.9*u-.30*u*u+.3*Math.sin(u*2.6),.13+.75*u+.34*u*u+.12*Math.sin(u*5),-.25*u+.10*u*u))};
 const setB=(b,p,fwd,up,flap,cr=0,sc=1)=>{const f=fwd.clone().normalize(),x=V().crossVectors(up,f).normalize();b.g.position.copy(p);b.g.quaternion.copy(basis(x,V().crossVectors(f,x),f));b.g.scale.setScalar(sc);b.set(flap,cr)};
 const flap=(t,f=4.6)=>.12+.62*(.5+.5*Math.sin(t*2*PI*f))+.0;
 const show=(...a)=>{for(const o of[RM.g,TR.g,GD.g,BR.g,EL.g,carry.g,G.g,CAT.g,BF.g,CH.g,dust,fire,rain,pet,shaft,silk])o.visible=a.includes(o);for(const f of FR)f.b.g.visible=a.includes(FR)};
 const Q0=new THREE.Quaternion(),cp=V(),face=p=>{const z=cp.clone().sub(p).normalize(),x=V(0,1,0).cross(z);if(x.length()<1e-3)x.set(1,0,0);x.normalize();return basis(x,V().crossVectors(z,x),z)};
 const m4=new THREE.Matrix4(),bill=(m,f)=>{m.userData.d.forEach((d,i)=>{let [p,s]=f(d,i);if(X)s*=ss(.7,1.8,p.distanceTo(cp));const q=X?face(p):Q0;m4.compose(p,q,V(s,s,s));m.setMatrixAt(i,m4)});m.instanceMatrix.needsUpdate=true};
 const lying=basis(V(0,1,.0),V(0,0,-1),V(-1,0,0)); // 側躺, 臉朝 -x
 let bed=0;const girlBed=(t,up)=>{ // up: 0 躺, 1 撐起靠近
  const q=lying.clone().slerp(basis(V(-.25,.35,.90),V(-.35,.86,-.45),V(-.93,-.30,.02)).normalize(),up);G.g.quaternion.copy(q);G.g.position.copy(V(13.0,6.85,-16.0).lerp(V(12.0,8.35,-14.4),up));G.legs.visible=false;bed=1-up};
 if(X){SK.U.so.value=43.7;SK.m.renderOrder=50;shM.visible=false;BR.g.add(new THREE.Mesh(paint(curveTube([V(.10,-4.4,-.25),V(.2,-6.2,-.3),V(.12,-8.6,-.2)],u=>.17+.06*u,20,12),C('#8a6a44')),mat({grain:[6,.45],roughness:.9})));back360(GD);SK.m.material.userData.sky=true;prepare(sc,[RM.g,TR.g])}
 let ip=.12,XY=null;
 const RIMs=RIM; function frame(t){T.value=t+30;bed=0;XY=null;let pos,look,o={};WIND.value=1;CLIP.cy.value=1e4;CLIP.py.value=-1e4;G.legs.visible=true;G.hd.rotation.set(0,0,0);G.hd.position.y=-.34;let f=1;for(const c of CUT){const w=c==0||c==120?1.3:.42;f=Math.min(f,ss(0,w,Math.abs(t-c)))}P.G.fade.value=f;
  RM.sashOpen(1.4);if(X)RM.sash1.rotation.y=1.45;RM.BU.value=t>14&&t<28?ss(20.4,23,t):0;TR.lid.position.set(0,TR.lidY,0);TR.lid.rotation.set(0,0,0);
  if(t<14){ // 1 夜晚來訪
   show(RM.g,GD.g,CAT.g,fire,G.g);girlBed(t,0);G.set({smile:.5,blink:1});G.aR.m.visible=G.aL.m.visible=true;G.aR.set(V(.5,-5.2,.7),Q(PI,0,0),'cup');G.aL.set(V(-.7,-5.2,.7),Q(PI,0,0),'cup');
   E({...NIGHT,hi:.85,sun:{c:'#a9c4ff',i:1.45,d:[-.55,.62,-.72],t:[-2,9,-24],r:22,far:70},md:[.90,.50,.62],ex:1.0,lamp:60});
   const d=1.25+t*.395;const h=CAT.set({path:p1,d,lift:.25*ss(1,3,t)*(1-ss(7,8,t)),look:V(0,.25,1),blink:blinkAt(t,[3.1,7.4,10.9])});
   pos=kf([[0,V(-13.5,6.2,-43)],[7.2,V(-1.1,8.9,-24.0)],[14,V(-1.0,10.1,-22.9)]],t);look=kf([[0,V(0,13.5,-20)],[6.6,V(1.1,7.6,-20.9)],[14,V(1.5,9.1,-19.8)]],t);ip=mix(.42,.14,ss(1,7,t));cp.copy(pos);o.aoR=.8;
   bill(fire,d=>[V(-16+d[0]*30+Math.sin(t*.5+d[3])*1.2,1+d[1]*9+Math.sin(t*.7+d[3]*2)*.7,-23-d[2]*20+Math.cos(t*.4+d[3])*1.1),.34*Math.pow(.5+.5*Math.sin(t*1.7+d[3]*3),2)+.02])}
  else if(t<28){ // 2 早晨相遇
   show(RM.g,CAT.g,G.g,dust,shaft,...(X?[GD.g]:[]));const u=ss(20.6,23.4,t);girlBed(t,u);const wake=ss(18.3,18.9,t),bl=Math.max(1-wake,blinkAt(t,[19.35,19.75,22.6,25.4]));G.hd.rotation.set(mix(0,.16,u)+.05*Math.sin(t*.9)*u,.05*Math.sin(t*.6)*u,mix(0,-.10+.08*Math.sin(t*.8),u));
   G.set({smile:mix(mix(.45,.1,ss(18.8,19.6,t)),1,ss(21.8,23,t)),open:.62*ss(19.3,19.8,t)*(1-ss(21.2,21.9,t))+.85*ss(23,23.8,t)*(1-.45*ss(26,27.2,t)),brow:ss(19,19.6,t)*(1-.45*ss(22,23,t)),blink:bl,gaze:V(mix(.0,.10,u),mix(-.38,-.20,u),1)});
   G.aR.set(V(.5,-5.2,.7).lerp(V(1.5,-2.5,1.5),u),Q(PI,0,0).slerp(Q(-.4,PI,.2+.12*Math.sin(t*5)*u),u),'cup');G.aL.set(V(-.7,-5.2,.7).lerp(V(-1.2,-2.5,1.6),u),Q(PI,0,0).slerp(Q(-1.0,PI,.4),u),'cup');
   E({...DAY,hs:'#f6f1ec',hg:'#e6d6c4',hi:2.1,sun:{c:'#ffe0ae',i:4.6,d:[-10,8.5,-8],t:[9,6,-12],r:20,far:60},ex:.92,bl:.36});
   const d=1.4+3.35*ss(14,19,t)*1.0;const s=ss(19,20.4,t);CAT.set({path:p2,d,lift:.95*s,yaw:-.75*s+.18*Math.sin(t*1.7)*ss(21,22,t),nod:.05*Math.sin(t*3)*s,look:V(-.1,.3,1),blink:blinkAt(t,[15.6,17.9,20.7,24.2,26.3])});
   pos=kf([[14,V(4.3,6.9,-8.6)],[20,V(5.2,6.15,-10.6)],[28,V(5.6,6.35,-11.2)]],t);look=kf([[14,V(10,5.8,-13)],[20,V(10.6,6.35,-13.6)],[24,V(10.6,6.9,-13.6)]],t);ip=.17;if(X){pos.y+=.5;ip=.14}cp.copy(pos);
   bill(dust,d=>[V(-1+d[0]*13+Math.sin(t*.12+d[3]),4.6+d[1]*8+Math.sin(t*.2+d[3])*.6,-19+d[2]*13),.035+.03*d[4]]);shM.opacity=.085}
  else if(t<40){ // 3 住進飼養箱
   show(RM.g,TR.g,CAT.g,G.g,carry.g,dust,shaft,...(X?[GD.g]:[]));{const a=ss(30.2,32,t),b=ss(35,36,t),c=ss(38.8,39.9,t);G.g.position.copy(V(-2.4,11.75,-11.5).lerp(V(-3.3,13.5,-13.1),a).lerp(V(-3,13.1,-12.0),b).lerp(V(-2.7,11.75,-11.1),c)).add(V(.06*Math.sin(t),.05*Math.sin(t*1.3),0));G.g.quaternion.copy(Q(mix(mix(.20,.32,a),.22,b),PI,0))}G.legs.visible=true;
   const lf=kf([[28,V(-3.2,12.1,-13.2)],[31.4,V(-2.85,12.0,-14.7)],[34,V(-2.85,8.55,-14.7)]],t),rel=ss(34.3,34.8,t),lid=ss(36.2,38.2,t);
   const tl=mix(.30,.0,ss(31,34,t))+.05*Math.sin(t*2)*(1-ss(33,34,t));
   // 葉柄在右 (女孩右手側 = 世界 -x)
   const nz=mix(.72,.22,ss(32.5,34,t)),lq=(()=>{const y=V(1,-.10+tl*.3,0).normalize(),z=V(0,1,-nz).normalize(),x=V().crossVectors(y,z).normalize();return basis(x,y,V().crossVectors(x,y))})();carry.g.scale.setScalar(1.25);carry.g.position.copy(lf).add(V(-1.25,0,0));carry.g.quaternion.copy(lq);carry.e.value=0;carry.g.updateMatrixWorld(true);
   const cq=s=>{const v=.30+s*.80;return{p:carry.g.localToWorld(V(0,v*1.0+.0,-.10*(v/2.1)**2*2.1+.02)),n:V(0,1,-nz).normalize()}};
   CAT.set({path:cq,d:1.62,still:true,lift:.5+.2*Math.sin(t*1.3),yaw:.7+.25*Math.sin(t*.9),look:V(.2,.3,1),blink:blinkAt(t,[29.5,32.2,35.1,38.6])});
   const stemP=lf.clone().add(V(-1.85,.05,.03)),away=V(-4.8,12.6,-14.6);const hy=V(.12,-.98,-.12).normalize(),hz0=V(0,-.1,1),hx0=V().crossVectors(hy,hz0).normalize(),hz=V().crossVectors(hx0,hy),hq=basis(hx0,hy,hz);
   const hr=stemP.clone().addScaledVector(hy,-.72).addScaledVector(hz,-.42).lerp(away,ss(34.3,35.3,t));
   const LY=mix(14.2,TR.lidY+tx.y,ss(35.9,38.1,t));TR.lid.position.set(0,LY-tx.y+7*(1-ss(35.0,36.1,t)),mix(.2,0,ss(36.2,37.8,t)));TR.lid.rotation.set(.25*(1-ss(36.6,38,t)),0,0);TR.lid.visible=t>35;
   const up=ss(38.4,39.2,t),lz=tx.z+TR.lid.position.z,gr=ss(35.2,36.1,t);
   const RH=V(tx.x-2.86-.25*up,LY+.12+up*.9,lz+.95+up),LH=V(tx.x+2.86+.25*up,LY+.12+up*.9,lz+.95+up);
   const hold=s=>{const y=V(s*.12,-.12,-1).normalize(),z=V(s,0,0),x=V().crossVectors(y,z).normalize();return basis(x,y,V().crossVectors(x,y))},q1=hold(1),q2=hold(-1);
   G.aR.world(hr.clone().lerp(RH,ss(35.4,36.1,t)),hq.clone().slerp(q1,ss(35.3,36.1,t)),gr<.5?'pinch':'cup',V(mix(.35,.9,gr),mix(mix(-.6,1,ss(30.2,32,t)),.5,gr),-.1));
   G.aL.world(V(.7,9.2,-12.1).lerp(LH,ss(35.2,36.1,t)),Q(-.5,PI,0).slerp(q2,ss(34.9,36.0,t)),'cup',V(-.9,mix(-.5,.5,gr),-.2));
   G.hd.rotation.set(.26+.03*Math.sin(t*1.1),.10-.12*ss(34,36,t),.06*Math.sin(t*.7));G.set({smile:.85,open:.35+.4*ss(37.6,38.6,t),brow:.4,blink:blinkAt(t,[30.2,33.6,37.1]),gaze:V(0,-.30,1)});
   E({...DAY,hs:'#f6f1ec',hg:'#e6d6c4',hi:1.6,sun:{c:'#ffe3b4',i:3.9,d:[-5,8.5,-9],t:[-2,9,-13],r:13,far:60},ex:.92,bl:.32});
   pos=kf([[28,V(-1.2,11.7,-20.0)],[34,V(-1.7,10.8,-19.5)],[40,V(-2.6,10.5,-19.7)]],t);look=kf([[28,V(-2.4,11.0,-13)],[34,V(-2.8,9.9,-13.6)],[40,V(-2.9,10.2,-13.2)]],t);ip=.19;if(X){pos.z+=1.1;ip=.16}cp.copy(pos);
   bill(dust,d=>[V(-9+d[0]*13+Math.sin(t*.12+d[3]),8+d[1]*8,-18+d[2]*12),.03+.02*d[4]]);shM.opacity=.03}
  else if(t<54){ // 4 女孩餵牠
   show(RM.g,TR.g,CAT.g,G.g,EL.g,dust,...(X?[GD.g]:[]));const lean=ss(43.6,45.6,t);{const dn=ss(44.2,45.9,t);G.g.position.copy(V(-2.4,14.05,-13.7).lerp(V(-2.55,11.15,-11.1),dn).setZ(mix(-13.7,-11.1,ss(43.4,44.7,t))));G.g.quaternion.copy(Q(.32,PI,0))}
   const mu=ss(45.2,53.6,t),down=ss(40.3,42.6,t),off=ss(42.8,43.8,t),off2=ss(44.3,45.8,t);TR.lid.visible=false;
   const base=V(-1.42,8.62,-15.45);const lp=V(-1.5,12.4,-15.2).lerp(base,down);const lq=basis(V(.10,.30,-1),V(-.92,.42,.0),V(.35,.95,.35)).normalize();EL.g.position.copy(lp);EL.g.quaternion.copy(basis(V(.25,.62,.25),V(-1,.28,.05),V(.05,.25,-1).normalize()));
   {const y=V(-1,.30,.0).normalize(),z=V(.0,.42,-1).normalize(),x=V().crossVectors(y,z).normalize();EL.g.quaternion.copy(basis(x,y,V().crossVectors(x,y)))}
   EL.e.value=mu*.80;EL.g.scale.setScalar(1);EL.g.updateMatrixWorld(true);
   const tip=EL.g.localToWorld(V(-.05,2.2*(1-mu*.80),0));const chew=Math.max(0,Math.sin(t*2*PI*2.7))*ss(45,45.4,t)*(1-ss(53.4,53.8,t));const fat=mix(1,1.5,mu);
   const hx=tip.x+.06-.10*fat,pa=s=>{const x=hx+s;return{p:V(x,8.33+.03*Math.sin(x*2),-15.62),n:V(0,1,0)}};CAT.set({path:pa,d:-.10,still:true,fat,lift:.42-.12*fat+.13*chew+.05*Math.sin(t*1.1),yaw:-.12+.1*Math.sin(t*.8),nod:.06,chew,look:V(-.15,.12,1),blink:blinkAt(t,[41.5,44.1,47.8,50.6,52.9]),scale:1.12+.16*mu});
   // 手從箱口上方伸入, 放好葉子後先抬高過箱緣再收回, 不穿過玻璃
   const hy=V(-.10,-.98,-.10).normalize(),wx0=V().crossVectors(hy,V(-.7,0,-.7)).normalize(),hz=V().crossVectors(wx0,hy),hq=basis(wx0,hy,hz);const hp=lp.clone().addScaledVector(hy,-.72).addScaledVector(hz,-.42).lerp(V(-1.0,12.9,-14.6),off).lerp(V(.2,12.2,-12.4),ss(43.6,44.4,t)).lerp(V(.6,8.4,-12.0),off2);G.aL.world(hp,hq.slerp(basis(V(.3,.1,1),V(-.5,.85,-.2),V(-.8,-.4,.3)).normalize(),off2),'pinch',V(-.15,mix(1,-.4,off2),-.2));G.aR.world(V(-5.6,mix(10.2,8.4,ss(44,45.8,t)),-12.1),basis(V(-.3,.1,-1),V(.5,.85,-.2),V(.8,-.4,-.3)).normalize(),'cup',V(.9,-.6,-.2));
   G.hd.rotation.set(.12-.10*lean,.12*Math.sin(t*.5),.10*Math.sin(t*.42));G.set({smile:1,open:.75*ss(45.5,46.5,t)*(.75+.25*Math.sin(t*1.3)),brow:.45,blink:blinkAt(t,[42.2,46.4,49.3,52.4]),gaze:V(.1,-.25,1)});
   E({...DAY,hs:'#f6f1ec',hg:'#e6d6c4',hi:1.6,sun:{c:'#ffe3b4',i:3.9,d:[-5,8.5,-9],t:[-2,9,-13],r:12,far:60},ex:.92,bl:.32});
   pos=kf([[40,V(-3.1,9.9,-19.0)],[46,V(-2.9,9.45,-18.6)],[54,V(-2.5,9.4,-18.5)]],t);look=kf([[40,V(-2.7,9.9,-14)],[46,V(-2.55,9.35,-14)],[54,V(-2.45,9.4,-14)]],t);ip=.135;if(X){pos.z+=.75;pos.y+=.25;ip=.12}cp.copy(pos);
   bill(dust,d=>[V(-9+d[0]*13,8+d[1]*8,-18+d[2]*12),.02+.02*d[4]])}
  else if(t<64){ // 5a 夜裡逃走: 頂開蓋子
   show(RM.g,TR.g,CAT.g,G.g,GD.g);girlBed(t,0);G.set({smile:.5,blink:1});G.aR.set(V(.5,-5.2,.7),Q(PI,0,0),'cup');G.aL.set(V(-.7,-5.2,.7),Q(PI,0,0),'cup');G.torso.scale.setScalar(1+.012*Math.sin(t*1.6));
   E({...NIGHT,hi:.75,sun:{c:'#a9c6ff',i:2.9,d:[-3,8,-9],t:[1,8,-14],r:17,far:60},md:[-.02,.30,-1],ex:1.25,lamp:15});
   const d=kf([[54,2.3],[59.8,RIM+.25],[61.3,RIM+.4],[64,RIM+2.9]],t);const op=ss(59.0,60.3,t)*(1-.55*ss(63.2,64,t));TR.lid.visible=true;TR.lid.position.set(.10+.03*op,TR.lidY+.0+op*.36,0);TR.lid.rotation.set(0,.02,-.17*op+.012*Math.sin(t*9)*ss(59,59.6,t)*(1-ss(60.4,61,t)));
   CAT.set({path:p5,d,fat:1.38,lift:.55*(1-ss(55,56,t))+.35*ss(60.2,60.8,t)*(1-ss(61.6,62.4,t)),yaw:.4*Math.sin(t*1.4)*ss(60.4,61,t)*(1-ss(61.8,62.4,t)),look:V(0,.3,1),blink:blinkAt(t,[54.9,57.6,60.9,62.6])});
   pos=kf([[54,V(-7.6,9.9,-9.8)],[64,V(-7.9,10.7,-10.6)]],t);look=kf([[54,V(-2.0,9.7,-16.2)],[64,V(-3.0,9.9,-16)]],t);ip=.2}
  else if(t<72){ // 5b 窗台回頭
   show(RM.g,CAT.g,G.g,GD.g,TR.g);RM.sashOpen(1.5);girlBed(t,0);G.set({smile:.7,blink:1});G.aR.set(V(.5,-5.2,.7),Q(PI,0,0),'cup');G.aL.set(V(-.7,-5.2,.7),Q(PI,0,0),'cup');TR.lid.position.set(.13,TR.lidY+.16,0);TR.lid.rotation.set(0,.02,-.08);
   E({...NIGHT,hi:.8,sun:{c:'#b4ccff',i:2.2,d:[-4,8,-9],t:[2,8,-17],r:17,far:60},md:[-.2,.3,-1],ex:1.25,lamp:20});
   const d=kf([[64,1.4],[66.7,2.40],[69.7,2.43],[72,3.8]],t),s=ss(66.7,67.5,t)*(1-ss(69.4,70.1,t));
   CAT.set({path:p5b,d,fat:1.38,lift:.75*s,yaw:1.0*s,turn:1.15*s,nod:-.12*s,look:V(.2*s,.0,1),blink:blinkAt(t,[65.5,68.0,68.9,71])});
   pos=kf([[64,V(-3.5,10.8,-21.55)],[72,V(-3.7,10.9,-21.7)]],t);look=kf([[64,V(1.2,9.15,-19.35)],[72,V(.6,9.05,-19.75)]],t);ip=.17}
  else if(t<100){ // 6 結蛹, 7 羽化
   show(GD.g,BR.g,CH.g,CAT.g,rain,silk,...(t>=86?[BF.g,RM.g]:[RM.g]));const B=BR.g.position,loc=(x,y,z)=>Y(V(x,y,z));
   const S7=t>=86;CH.g.position.copy(loc(0,.02,.30));CH.g.quaternion.copy(BR.g.quaternion);silk.position.copy(loc(0,.02,.30));silk.quaternion.copy(BR.g.quaternion);
   const topY=B.y+.95,botY=B.y-1.05,sw=ss(78.9,80.6,t),cy=mix(topY,botY,sw);CLIP.cy.value=S7||sw>=1?-1e4:cy;CLIP.py.value=sw<=0?1e4:S7||sw>=1?-1e4:cy;CAT.g.visible=t<80.7;
   const spin=ss(76,76.5,t)*(1-ss(78.4,78.9,t));silkM.opacity=ss(76.4,78.4,t)*(1-ss(89.6,90.4,t));
   if(t<81){const d=kf([[72,1.75],[75.6,4.62],[76,4.62]],t);CAT.set({path:p6,d,fat:1.42,lift:.10+.35*spin*(.6+.4*Math.sin(t*5)),yaw:.95*spin*Math.sin(t*4.2),look:V(.1*Math.sin(t*3),.2,1),blink:Math.max(blinkAt(t,[73.2,75.2]),ss(77.9,78.6,t))})}
   const tr=ss(86.3,88.6,t),op=ss(88.7,90.8,t);CH.set(tr*(1-.6*ss(90.5,92,t)),op);CH.g.rotateZ(.03*Math.sin(t*9)*ss(87.6,88.6,t)*(1-ss(91,92,t)));
   // 日夜循環
   let a;const D1={...DAY,hs:'#dcebff',hg:'#8fa060',hi:1.7,ex:1,fn:70,ff:300},N1={...NIGHT,hi:1.1,mk:0,ex:1.15,cl:.45};if(!S7){const ph=(t-72)<8?0:(t-80)/2.0;const day=t<80?1:.5+.5*Math.cos(ph*2*PI),k=ss(.12,.88,day),rn=ss(82.1,82.7,t)*(1-ss(84.3,84.9,t));a=mixE(N1,D1,k);const el=.35+.65*day,az=t<80?-.5:Math.sin(ph*2*PI)*1.0-.5*Math.cos(ph*2*PI);a.sun={c:k>.5?'#'+C('#ffb870').lerp(C('#fff0d4'),ss(.5,.95,k)).getHexString():'#9dbcff',i:mix(1.5,3.4,k)*(1-.6*rn),d:[az,el,.62],t:B.toArray(),r:7,far:60};a.cl=mix(.5,1.35,rn);a.cc='#'+C(a.cc).lerp(C('#8d98a6'),rn).getHexString();a.hs='#'+C(a.hs).lerp(C('#93a4b4'),rn*.8).getHexString();rain.material.opacity=.26*rn;rain.visible=rn>.01}
   else{rain.visible=false;const k=ss(86,97,t);a=mixE({...DAY,hs:'#ffe0d0',hg:'#8a8a68',hi:1.35,top:'#5f8fd0',bot:'#ffd9b8',fc:'#ffe2cc',cc:'#ffe6d8',fn:45,ff:240,cl:.5,bl:.4},{...DAY,hs:'#e4eeff',hg:'#98a868',hi:1.6,fn:70,ff:300},k);const dv=V(-.75,.55,-.15);a.sun={c:'#'+C('#ffc48a').lerp(C('#ffedcc'),k).getHexString(),i:3.8,d:V(-.8,.6,.35).applyQuaternion(BR.g.quaternion).toArray(),t:B.toArray(),r:7,far:60}}
   E(a);
   if(S7){ // 蝴蝶: 頭朝上, 背朝鏡頭
    const em=ss(90.2,93.2,t),cr=1-ss(92.6,96.6,t),go=Math.max(0,t-98.35);const px=V(0,1,0).multiplyScalar(0);const lp=V(0,mix(.10,.62,em),mix(.42,.72,em));const bp=loc(lp.x+go*1.0+go*go*.8,lp.y+go*.95+go*go*.4+.1*Math.sin(go*9),lp.z+go*1.0);
    const f=V(.0,1,.06).lerp(V(.75,.45,.55),ss(0,.5,go)).normalize().applyQuaternion(BR.g.quaternion),u=V(.25*ss(94,97,t),-.06,1).lerp(V(0,1,0),ss(0,.5,go)*.7).normalize().applyQuaternion(BR.g.quaternion);BF.g.visible=t>88.9;
    const slow=mix(1.0,.42+.36*Math.sin((t-95)*1.7),ss(94,96.4,t));setB(BF,bp,f,u,go>0?flap(t-98.35,4.4):slow,cr,mix(.72,1,em))}
   pos=S7?kf([[86,loc(-.55,.25,2.7)],[91,loc(.35,.4,3.1)],[97,loc(.2,.7,4.3)],[100,loc(-.1,.9,4.7)]],t):kf([[72,loc(1.2,-1.6,3.6)],[77,loc(-.7,.2,3.1)],[80.5,loc(-.6,.2,2.9)],[86,loc(-.4,.3,3.4)]],t);look=S7?kf([[86,loc(0,.05,.2)],[97,loc(.05,.6,.3)],[98.4,loc(.05,.6,.3)],[100,loc(1.2,1.3,.3)]],t):kf([[72,loc(0,-1.2,.1)],[77,loc(0,.05,.2)],[86,loc(0,.05,.2)]],t);ip=S7?mix(.12,.16,ss(91,97,t)):.13;if(X){pos.lerp(S7?loc(.05,.55,3.7):loc(-.1,-.05,3.25),.72);look=loc(.03,.3,.2);cp.copy(pos)}o.aoR=.4;WIND.value=.8;
   if(rain.visible&&X){cp.copy(pos);rd.forEach((d,i)=>{const a=i*2.39996,rr=1.3+9*Math.sqrt((d[2]+9)/10.8),y=5-((d[1]+t*1.5*d[3])%1)*11,p=V(pos.x+Math.cos(a)*rr,pos.y+y,pos.z+Math.sin(a)*rr),z=V(-Math.cos(a),0,-Math.sin(a));m4.compose(p,basis(V(0,1,0).cross(z),V(0,1,0),z),V(1+rr*.3,1.1,1));rain.setMatrixAt(i,m4)});rain.instanceMatrix.needsUpdate=true}else if(rain.visible)rd.forEach((d,i)=>{const y=4-((d[1]+t*1.5*d[3])%1)*9;m4.compose(loc(d[0]+y*.05,y,d[2]),BR.g.quaternion,V(1+Math.max(0,-d[2])*.35,1.1,1));rain.setMatrixAt(i,m4)}),rain.instanceMatrix.needsUpdate=true}
  else{ // 8 花園飛舞
   show(GD.g,RM.g,BF.g,G.g,pet,FR);BF.g.traverse(o=>{if(o.isMesh)o.castShadow=t<108.5});const go=t>=114.6;const p=go?leave(t):bpos(t),p2=go?leave(t+.08):bpos(Math.min(t+.08,111.2));let fw=p2.clone().sub(p);const land=ss(110.2,111.2,t)*(1-ss(114.6,115.1,t));if(fw.length()<1e-3)fw.set(0,0,1);fw.normalize();fw.lerp(V(-.45,.25,.85),land).normalize();
   const fl=mix(flap(t,go?5:4.3),.95+.45*Math.sin(t*2.6),land);setB(BF,p,fw,V(.28*Math.sin(t*1.3)*(1-land),1,0),fl,0,mix(1.25,1,ss(108,111,t)));
   G.g.position.copy(girlP);G.g.quaternion.copy(Q(0,PI-.04,0));const near=ss(106,110,t),lk=go?ss(114.8,116.4,t):0;G.hd.rotation.set(-.10-.42*lk,mix(.0,.30,near)+.1*lk,.05*Math.sin(t*.8));G.set({smile:1,open:.35+.55*Math.max(ss(111,111.7,t)*(1-ss(113.6,114.4,t)),lk),brow:.6,blink:blinkAt(t,[104.6,108.4,112.9,116.8]),gaze:V(mix(-.05,.34,near),mix(.10,.22,near)+.15*lk,1)});
   const raise=ss(105.5,108,t);{const hp=fin.clone().add(V(-.05,-1.32,.30));hp.y-=(1-raise)*3.2;hp.y+=.10*lk;G.aR.world(hp,basis(V(-.9,.0,-.35),V(.02,1,-.22),V(.35,.1,-.95)).normalize(),'point',V(.7,-.8,.1))}G.aL.set(V(-1.55,-4.6,.45),Q(.1,-.4,PI*.93),'flat',V(-1,0,-.6));
   E({...DAY,hs:'#e2efff',hg:'#a4b070',hi:1.75,fc:'#dff0f6',fn:70,ff:300,cl:.62,ex:1.0,bl:.34,sun:{c:'#fff0cf',i:3.7,d:[-.68,.60,-.34],t:[p.x,4,p.z+8],r:32,far:110},skyd:[-.62,.50,.62]});
   // 鏡頭在蝴蝶後方平滑跟隨
   const avg=(fn,w,n=13)=>{const a=V();let s=0;for(let i=0;i<n;i++){const u=i/(n-1)*2-1,k=1-.7*u*u;a.addScaledVector(fn(t+u*w),k);s+=k}return a.divideScalar(s)};
   const tr2=x=>fly.c.getPointAt(cl(fs(cl(x,100,111.2))/fly.L)),back=avg(x=>tr2(x-.42).add(V(0,1.75,-1.5)),.7),ahead=avg(x=>tr2(x+.25),.7);
   const e1=ss(107.6,111,t),e2=ss(114.7,118.2,t);if(X){ // 360 版: 方向取前後 3 秒的平均, 轉彎減半. 原因: 轉太快會暈
    const dir=x=>{x=cl(x,100,120);const u=ss(107.6,111,x),A=(f,w)=>{const a=V();for(let i=-2;i<=2;i++)a.add(f(x+i*w/2));return a.divideScalar(5)},b=A(y=>tr2(y-.42).add(V(0,1.75,-1.5)),.7).lerp(V(-15.3,girlP.y+.85,-58.4),u),h=A(y=>tr2(y+.25),.7).lerp(V(-15.0,girlP.y+.12,-52.2),u).sub(b);return Math.atan2(h.x,h.z)};
    let a=0,s=0;for(let i=-8;i<=8;i++){const k=1-.9*(i/8)**2;a+=k*dir(t+i*.375);s+=k}a=a/s;const g=dir(120);XY=g+(a-g)*.5}
   pos=back.lerp(V(-15.3,girlP.y+.85,-58.4),e1);look=ahead.lerp(V(-15.0,girlP.y+.12,-52.2),e1);const sk=pos.clone().add(V(-.62,.50,.62).normalize().multiplyScalar(6));look.lerp(sk,e2*.80);pos.add(V(-.3,.5,-.4).multiplyScalar(e2));ip=mix(.17,.18,e1);
   for(const {b,i} of FR){const a=i*2.4,sp=.55+.12*(i%3);let c=V(pathX(-52-((i*17+7)%95))+Math.sin(a)*5,5.8+(i%4)*.8,-52-((i*17+7)%95));if(i>=5){const w=ss(104,110,t);c=ahead.clone().add(V(Math.cos(a)*3.8,.6+Math.sin(a)*1.1,3.2+(i-5)*1.2)).lerp(V(-14+Math.cos(a)*4.6,girlP.y+1.1+(i%3)*.9,-48.5+Math.sin(a)*3),w)}const q=x=>c.clone().add(V(Math.cos(x*sp+a)*2.4,.6*Math.sin(x*1.1+a)+.18*Math.sin(x*5.3+a),Math.sin(x*sp+a)*2.4));const far=x=>{const p=q(x),d=p.clone().sub(pos),r=Math.max(.05,d.length());return pos.clone().addScaledVector(d,Math.sqrt(1+3.4*3.4/(r*r)))};const u=far(t),v=far(t+.06);setB(b,u,v.sub(u),V(0,1,0),flap(t+i*.37,4+.4*(i%3)),0,.62+.1*(i%3))}
   pd.forEach((d,i)=>{const c=pos;const L=26,z=((d[2]*L-c.z*0+ (d[2]*0))%L);const wy=((d[1]*11-t*.55*d[4])%11+11)%11;const wz=(((d[2]*L-c.z)%L)+L)%L+c.z-(X?13:2);const wxp=(((d[0]+14+t*.35-c.x)%28)+28)%28-14+c.x;m4.compose(V(wxp+.5*Math.sin(t*.9+d[3]),-1+wy+2,wz),Q(t*1.1*d[4]+d[3],t*.7+d[3],t*.9),V(d[4],d[4],d[4]));const dd=Math.hypot(wxp-c.x,wz-c.z);m4.scale(V(1,1,1).multiplyScalar(ss(1.6,4,dd)+1e-4));pet.setMatrixAt(i,m4)});pet.instanceMatrix.needsUpdate=true}
  TR.lid.visible&&=TR.g.visible;if(XY!==null)look=pos.clone().add(V(Math.sin(XY),0,Math.cos(XY)));SK.m.position.copy(pos);if(G.g.visible){const b=t<28||(t>54&&t<72);G.hair(t,bed,b?RM.bedY:null,b?1:.27,t>=28&&t<54?{z:TR.g.position.z+TR.d/2+.05,y:TR.g.position.y+TR.top}:null)};P.render(sc,pos,look,ip,o)}
 return{frame,cv:P.rd.domElement,P,GD,sun,dbg:{G,CAT,RM,TR,carry,EL,bedY:RM.bedY,desk:RM.desk}}}
