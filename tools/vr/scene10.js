// 夜隼: 天際追擊. 第一視角 360 度, 120 秒. 每格只由時間 t 決定
import {THREE,V,C,PI,cl,ss,mix,T,tex,basic} from './lib.js';import {pipeline360,prepare,OU} from './pipe360.js';
import {city,ground,water,hills,bridge,street,traffic,villainCar,skyDome,fixMat,G,ROOF,ANC} from './city.js';import {hero,cable} from './hero.js';import {POSE,mixP,run} from './poses.js';
import {pos,yaw,seg,night,fade,land,cables,TJ,C1,C2,SW,TL,carP,carY,CAR0,trafficZ,laneX} from './path.js';import {makeCars} from './cars.js';
// ---- 姿勢時間表 ----
const PH=t=>{const i=t<TJ[2]+.8?1:t<TJ[4]+.8?3:5;return (t-TJ[i])*PI*4.2};
const rn=t=>run(PH(t)),P_=POSE,K=[[0,P_.stand],[10.2,P_.stand],[11.5,P_.crouch],[11.95,P_.crouch],[12.5,P_.leap],[14.6,P_.leap],[15.3,P_.reach],[15.55,P_.crouch],[16.0,rn],[17.75,rn],[18.25,P_.leap],[19.7,P_.leap],[20.3,P_.reach],[20.55,P_.crouch],[21.0,rn],[22.8,rn],[23.3,P_.leap],[24.8,P_.leap],[25.35,P_.reach],[25.6,P_.crouch],[26.05,rn],[29.6,rn],[30.2,P_.dive],[42.3,P_.dive],[42.75,P_.swingR],[C2,P_.swingR]];
for(let i=0;i<6;i++){const t0=C2+SW*i,p=i%2?P_.swingL:P_.swingR;K.push([t0+.3,p],[t0+4.45,p]);if(i<5)K.push([t0+4.8,P_.leap])}
K.push([75.2,P_.glide],[82.9,P_.glide],[83.5,P_.apex],[97.5,P_.apex],[98.6,P_.glide],[107.2,P_.glide],[108.8,P_.reach],[109.85,P_.reach],[110.1,P_.land],[200,P_.land]);
const ev=(p,t)=>typeof p=='function'?p(t):p;
export const pose=t=>{let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const [a,p]=K[i],[b,q]=K[i+1];return p===q&&typeof p!='function'?p:mixP(ev(p,t),ev(q,t),ss(a,b,t))};
// 站在屋頂或車頂時, 腳不會低於表面
const floor=t=>t<TJ[0]?ROOF[0].h+11:t>TJ[1]-.1&&t<TJ[2]?ROOF[1].h:t>TJ[3]-.1&&t<TJ[4]?ROOF[2].h:t>TJ[5]-.1&&t<TJ[6]?G.h:null;
export function init(W,H){const P=pipeline360(W,H,{NR:.8,FAR:110000}),sc=new THREE.Scene(),CT=city(false),MC=city(true),SK=skyDome(),VC=villainCar(),HR=hero({head:false}),HM=hero(),WT=water(),BR=bridge(),CB=cables(ANC).map(c=>({...c,o:cable()}));
 sc.fog=new THREE.Fog(C('#fff'),1,2);sc.add(SK,CT.g,MC.g,ground(),WT,hills(),BR,street(),VC,HR.g,...CB.map(c=>c.o.g));
 const mir=new THREE.Group();mir.scale.x=-1;mir.position.x=2*G.x;mir.add(HM.g);sc.add(mir);mir.traverse(o=>{o.renderOrder=4;o.castShadow=false;o.receiveShadow=false});
 const TF=traffic(makeCars());sc.add(TF.g);
 // 落地揚起的灰塵, 與落到車頂時的火花
 const soft=tex(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=8;i++){const k=i/8,v=Math.round(255*(1-k*k)**2);g.addColorStop(k,`rgb(${v},${v},${v})`)}x.fillStyle=g;x.fillRect(0,0,w,w)});
 const ND=150,dust=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1,4,4),new THREE.MeshBasicMaterial({map:soft,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),ND);dust.frustumCulled=false;dust.renderOrder=6;dust.setColorAt(0,C('#fff'));sc.add(dust);
 const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)},m4=new THREE.Matrix4(),DQ=new THREE.Quaternion(),DO=new THREE.Object3D();
 const LN=[TJ[1],TJ[3],TJ[5]].map(t=>({t,p:pos(t+.12).clone().setY(floor(t)+.5)}));
 const setDust=(t,eye)=>{let n=0;for(const L of LN){const u=t-L.t;if(u<0||u>2.6)continue;for(let i=0;i<ND;i++){const a=rnd(i)*6.283,v=6+26*rnd(i+900),k=1-Math.exp(-u*2.6*(.6+.8*rnd(i+300))),r=3+v*k,s=(9+24*k)*(.5+rnd(i+50)),A=.055*Math.min(1,u*14)*Math.exp(-u*1.5)*(1-ss(1.8,2.6,u))*(.3+.7*rnd(i+70));DO.position.set(L.p.x+Math.cos(a)*r,L.p.y+s*.16+(1.5+5*rnd(i+500))*k,L.p.z+Math.sin(a)*r-(12+60*rnd(i+200))*k);const d=DO.position.distanceTo(eye);DO.lookAt(eye);DO.scale.setScalar(s);DO.updateMatrix();dust.setMatrixAt(i,DO.matrix);dust.setColorAt(i,C('#e0a878').multiplyScalar(A*ss(3,8,d)))}n=ND}
  const u=t-TL;if(u>0&&u<.9){const c=carP(t),q=carY(t);for(let i=0;i<ND;i++){const a=rnd(i)*6.283,v=8+34*rnd(i+900),w=u*(1+.0*i),L=1-ss(.25,.9,u*(.7+.8*rnd(i+40)));const s=i%3?-1:1;DO.position.set(c.x+s*6.3+Math.cos(a)*v*w*.6,12+(5+20*rnd(i+500))*w-34*w*w,c.z+4+6*(rnd(i+12)-.5)+v*w*2.4);const d=DO.position.distanceTo(eye);DO.lookAt(eye);DO.scale.setScalar(.16+.22*rnd(i+3));DO.updateMatrix();dust.setMatrixAt(i,DO.matrix);dust.setColorAt(i,C('#ffb050').multiplyScalar(4*L*ss(1.5,3,d)))}n=ND}
  dust.count=n;dust.visible=n>0;if(n){dust.instanceMatrix.needsUpdate=true;dust.instanceColor.needsUpdate=true}};
 const sd=OU.uSd.value,hemi=new THREE.HemisphereLight(C('#a9a6d6'),C('#6b5148'),1.25),sun=new THREE.DirectionalLight(C('#ffb06a'),3.6);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0008;sc.add(hemi,sun,sun.target);
 const lx=V().crossVectors(V(0,1,0),sd).normalize(),ly=V().crossVectors(sd,lx).normalize();
 for(const o of[HR.g,...CB.map(c=>c.o.g)])o.traverse(q=>{q.renderOrder=5});fixMat(HR.g);fixMat(mir);P.G.bloom.value=.34;P.G.sat.value=1.08;prepare(sc,[]);
 const Yx=V(0,1,0),vf=(s,t)=>V();const B0=P.G.fade;
 const frame=t=>{T.value=t;const n=night(t),sg=seg(t);OU.uNi.value=n;const e_=ss(105,110,t);
  OU.uTop.value.set('#1f4484').multiplyScalar(mix(1.05,.42,n));OU.uMid.value.set('#8d80b4').multiplyScalar(mix(1,.58,n));OU.uHA.value.set('#ff9a48').multiplyScalar(mix(1.25,.95,n));OU.uHB.value.set('#dc93a2').multiplyScalar(mix(.95,.55,n));OU.uSC.value.set('#ffae5c').multiplyScalar(mix(1.1,.8,n));OU.uFD.value=mix(44000,34000,n);hemi.intensity=mix(1.5,.85,n)+1.0*e_;sun.intensity=mix(4.2,1.8,n)+.8*e_;
  const pz0=pose(t),pz={...pz0,L:{...pz0.L},R:{...pz0.R}},p=pos(t),r=yaw(t)+(t>TL?carY(t):0)+(t>TL-1&&t<=TL?carY(TL)*ss(TL-1,TL,t):0);p.y-=land(t);
  // 翅膀隨風微動
  if(pz.wing>.3)pz.sweep=.05*Math.sin(t*2.3)+.03*Math.sin(t*5.1+1);
  const fl=floor(t);if(fl!=null){const lo=fl+.74-p.y;for(const k of['L','R'])if(pz[k].f.y<lo)pz[k].f=pz[k].f.clone().setY(lo)}
  if(t>TL){const lo=14.25-p.y;for(const k of['L','R'])pz[k].f=pz[k].f.clone().add(V(0,lo,0));pz.L.h=pz.L.h.clone().add(V(0,lo,0))}
  HR.pose(pz);HR.g.position.copy(p);HR.g.rotation.set(0,r,0);HR.g.updateMatrixWorld(true);
  mir.visible=MC.g.visible=CT.face.visible=sg==1;CT.faceN.visible=sg!=1;if(sg==1){HM.pose(pz);HM.g.position.copy(p);HM.g.rotation.set(0,r,0)}
  // 眼睛; 正前方在每一段裡固定不變, 身體轉向時畫面不跟著轉
  const fr=sg==1?1.42:0,eye=V(0,7.3,-.1).applyQuaternion(pz.tq).add(V(0,.25,-1.15)).applyAxisAngle(Yx,r).add(p),look=eye.clone().add(V(-Math.sin(fr),0,-Math.cos(fr)));
  for(const c of CB){const on=(c.g||2)==sg&&t>=c.a&&t<c.c+.45;c.o.g.visible=on;if(!on)continue;const w=HR.B[c.s].mz.clone().applyMatrix4(HR.g.matrixWorld);let a=w,b=c.p.clone();if(t<c.b)b=w.clone().lerp(c.p,Math.max(.01,ss(c.a-.05,c.b,t)));if(t>c.c){const q=pos(c.c).add(V(c.s*2,9,-4));a=q.lerp(c.p,cl((t-c.c)/.45)**1.3*.98+.01)}c.o.set(a,b)}
  TF.set(c=>{const z=trafficZ(c,t),x=laneX(c.x,z),x2=laneX(c.x,z+c.d*4);return{x,z,r:(c.d<0?0:PI)-Math.atan2(x2-x,4)*(c.d<0?1:-1)}});
  VC.visible=sg==2&&t>CAR0;if(VC.visible){const u=t-TL;VC.position.copy(carP(t));VC.position.y=-.5*Math.exp(-Math.max(u,0)*5)*Math.sin(Math.min(Math.max(u,0)*12,PI));VC.rotation.y=carY(t);const A=VC.userData.arm,k=ss(.3,.9,u);A.rotation.set(k*(.22+.16*Math.sin(t*7.5)),k*.20*Math.sin(t*5.2+1),k*(.20*Math.sin(t*9)))}
  setDust(t,eye);SK.position.copy(eye);
  // 陰影範圍: 對齊貼圖格點, 影子邊緣才不會閃動
  const wide=sg==0?1300:sg==1?1200:mix(1500,480,ss(104,109,t)),tx=2*wide/4096,ct=eye.clone().add(V(0,0,-wide*.45));if(sg==2)ct.y=Math.min(ct.y,300);const a=Math.round(ct.dot(lx)/tx)*tx,b=Math.round(ct.dot(ly)/tx)*tx,c=ct.dot(sd);ct.set(0,0,0).addScaledVector(lx,a).addScaledVector(ly,b).addScaledVector(sd,c);
  sun.target.position.copy(ct);sun.position.copy(ct).addScaledVector(sd,16000);Object.assign(sun.shadow.camera,{left:-wide,right:wide,top:wide,bottom:-wide,near:10,far:30000});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=wide/900;sun.target.updateMatrixWorld();
  if(P.G.fade)P.G.fade.value=fade(t);P.render(sc,eye,look,.64,{aoR:3})};
 return{cv:P.rd.domElement,frame}}
