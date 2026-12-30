// 賽車手第一視角, 120 秒: 排位賽 → 起跑 → 追逐 → 最後一圈. 寬高相同 = 360 度版
import {THREE,V,C,PI,cl,ss,mix,ns,T,reseed,RR} from './lib.js';import {pipeline360,prepare,OU} from './pipe360.js';import {sky} from './sets.js';
import {track,at,yaw,line,kap,kapL,spd,acc,timeAt,sAt,SLOT,L,LAP,SPD,EXC} from './track.js';import {car,cockpit} from './car.js';
export const DUR=120;
const key=(t,K)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0]){const [a,x]=K[i-1],[b,y]=K[i];return mix(x,y,ss(a,b,t))}return K[K.length-1][1]};
// 時間點
export const TQ=19,CUT1=22.6,LT=34.5,OUT=41.3,GO=41.5,CUT2=86,TF=116.6;
// 起跑後的行進距離: 依車子加速能力, 不超過彎道速限
const DT=.02,A0=SLOT(4)[0],SA=[A0],VA=[0];for(let i=1;i<=62/DT;i++){const v=VA[i-1],s=SA[i-1],t=(i-1)*DT;let a=Math.min(acc(v),8+6*ss(0,1.6,t));let n=v+a*DT;const lim=spd(s+n*DT);n=Math.min(n,Math.max(lim,v-45*DT));VA.push(n);SA.push(s+(v+n)/2*DT)}
const run=(t)=>{const q=cl((t-GO)/DT,0,SA.length-1.001),i=Math.floor(q);return mix(SA[i],SA[i+1],q-i)};
const sq=t=>sAt(timeAt(L)-TQ+t),sb=t=>sAt(timeAt(L)-TF+t);
export const seg=t=>t<CUT1?0:t<CUT2?1:2;
export const sP=t=>seg(t)==0?sq(t):seg(t)==1?run(t):sb(t);
const hpT=(()=>{let b=0;return b})();
// 對手: 顏色, 起跑格位, [時間差 (秒, 正 = 在前)], [側向位移]
const TEAM={R:['#c3141c','#f2f2f2','#2a0a0c'],S:['#c9ced4','#12b5a6','#24282d'],G:['#0c6b48','#f0d84a','#07281c'],Y:['#f0b414','#1a1a1c','#1a1a1c'],W:['#eceef0','#1f55c4','#1b2c5a'],K:['#26282d','#e23a5c','#0f1012'],P:['#e06a9c','#f4f4f4','#38202c'],B:['#5aa7e6','#f2f2f2','#13324f'],V:['#54308a','#f2c21c','#1c1030'],N:['#8a1f3c','#d9b45a','#2a0c14']};
export const MINE=['#14265a','#f0711c','#0b1022'];
const HPT=window.HPT=(()=>{let m=0,b=0;for(let t=GO;t<100;t+=.05){const k=kap(run(t));if(run(t)>800&&k>m){m=k;b=t}}return b})();
const FLD=[['R',1,[[43,.25],[46,.62],[50,1.25],[70,1.7],[86,1.9]],[[43,0]]],['S',2,[[43,.34],[46,.30],[50,.38],[62,.27],[HPT-9,.24],[HPT-3.4,.16],[HPT-1.6,.05],[HPT+.4,-.10],[HPT+3,-.28],[86,-.5]],[[43,0],[HPT-9,0],[HPT-5,-1.0],[HPT-1.5,-2.4],[HPT+1,-2.6],[HPT+5,0]]],['G',3,[[43,.12],[45,.02],[47,-.10],[50,-.45],[70,-.75],[86,-1.1]],[[42,0],[47,-2.2],[50.5,-3.0],[54,0]]],
 ['Y',5,[[43,-.2],[47,-.55],[50,-.95],[86,-1.7]],[[43,0]]],['W',6,[[43,-.4],[50,-1.25],[86,-2.2]],[[43,0],[48,2],[52,0]]],['K',7,[[43,-.5],[50,-1.6],[86,-2.9]],[[43,0]]],['P',8,[[43,-.7],[50,-1.9],[86,-3.5]],[[43,0]]],['B',9,[[43,-.8],[50,-2.3],[86,-4.2]],[[43,0]]],['V',10,[[43,-1],[50,-2.7],[86,-4.9]],[[43,0]]],['N',11,[[43,-1.1],[50,-3.1],[86,-5.6]],[[43,0]]],['R',12,[[43,-1.3],[50,-3.5],[86,-6.3]],[[43,0]]],['S',13,[[43,-1.4],[50,-3.9],[86,-7]],[[43,0]]],['G',14,[[43,-1.6],[50,-4.3],[86,-8]],[[43,0]]]];
// 最後一圈的對手: [索引, 時間差, 側向]
const CJ=(()=>{let b=0,m=0;for(let t=CUT2;t<TF;t+=.05){const k=kap(sb(t)%L);if(t>TF-14&&k>m){m=k;b=t}}return b})();window.CJ=CJ;
const FB={0:[[[CUT2,.62],[97,.60],[CJ-9,.36],[CJ-4,.12],[CJ-1.6,.13],[CJ+.6,.10],[CJ+2.6,.07],[TF-1.5,.02],[TF,-.035],[120,-.09]],[[CUT2,0],[CJ-8,0],[CJ-4.5,-2.0],[CJ-2,-2.7],[CJ-.4,-2.8],[CJ+1.4,-3.6],[CJ+4,-2.6],[TF,-2.6]]],1:[[[CUT2,-.75],[TF,-.95]],[[CUT2,0]]],2:[[[CUT2,-1.5],[TF,-1.8]],[[CUT2,0]]],3:[[[CUT2,-2.4],[TF,-2.9]],[[CUT2,0]]]};
const OA=[[43,0],[45,2.0],[49.5,2.6],[52,0],[HPT-9,0],[HPT-5,2.2],[HPT-1.4,2.0],[HPT+1.4,1.0],[HPT+5,0]],OB=[[CUT2,0],[CJ-8,0],[CJ-4.5,1.9],[CJ-1,1.5],[CJ+1.6,.2],[CJ+4.5,1.6],[TF,1.6],[120,1.6]];
export const posAt=t=>t<CUT1?4:t<47?4:t<HPT-.6?3:t<TF-.6?2:1;
// 側向位置 (公尺), 夾在路面內
const latP=t=>{const s=sP(t),g=seg(t);if(g==0)return line(s);if(g==2)return cl(line(s)+key(t,OB),-5.4,5.4);const w=ss(43,49,t);return cl(mix(SLOT(4)[1],line(s),w)+key(t,OA),-5.4,5.4)};
export function init(W,H){const P=pipeline360(W,H,{NR:.8,FAR:14000}),sc=new THREE.Scene(),SK=sky(),TR=track(),ME=car(MINE,{helmet:false}),CK=cockpit(),CR=FLD.map(f=>car(TEAM[f[0]]));ME.g.add(CK.g);sc.add(TR.g,SK.m,ME.g,...CR.map(c=>c.g));SK.m.scale.setScalar(18);SK.m.material.userData.sky=true;SK.m.renderOrder=50;
 const sd=V(-.52,.62,.40).normalize(),hemi=new THREE.HemisphereLight(C('#cfe0f6'),C('#7d7a6c'),1.9),sun=new THREE.DirectionalLight(C('#fff0d8'),3.7);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;Object.assign(sun.shadow.camera,{left:-210,right:210,top:210,bottom:-210,near:1,far:900});sc.add(hemi,sun,sun.target);
 const U=SK.U;U.top.value.set('#2c6cc4');U.bot.value.set('#c4dcee');U.sd.value.copy(sd);U.sc.value.set('#fff0d0');U.sk.value=.9;U.cl.value=.50;U.so.value=3.1;sc.fog=new THREE.Fog(C('#bdd2e4'),2500,16000);
 // 反光環境: 天空, 地平線, 地面
 {const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);[[0,'#3f7cd0'],[.40,'#c9dff0'],[.495,'#eef4f8'],[.505,'#4d5046'],[1,'#26272a']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(0,0,64,128);x.fillStyle='#fff';x.fillRect(12,18,10,9);const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.PMREMGenerator(P.rd);const env=pm.fromEquirectangular(t).texture;const f=o=>o.traverse(m=>{if(m.material?.isMeshStandardMaterial){m.material.envMap=env;m.material.envMapIntensity=.55}});f(ME.g);CR.forEach(c=>f(c.g))}
 P.G.bloom.value=.22;P.G.sat.value=1.10;prepare(sc,[]);
 const back=new THREE.PerspectiveCamera(38,2.5,3,13900);
 const place=(c,s,lat,extra=0)=>{const p=at(s,lat,.05),a=c.p0;c.g.position.copy(p);c.g.rotation.y=yaw(s)+extra};
 // 車頭方向: 沿實際路徑的切線
 const head=(fs,fl,t)=>{const e=.06,a=at(fs(t-e),fl(t-e)),b=at(fs(t+e),fl(t+e));return b.distanceToSquared(a)<.04?yaw(fs(t)):Math.atan2(a.x-b.x,a.z-b.z)};
 const rs=(i,t)=>{const f=FLD[i],g=seg(t);if(g==1){const D=run(t)-A0,s0=SLOT(f[1])[0]+D*(1),w=ss(43,50,t);return mix(s0,run(t+key(t,f[2])),w)}return FB[i]?sAt(timeAt(L)-TF+t+key(t,FB[i][0])):null};
 const rl=(i,t)=>{const f=FLD[i],g=seg(t),s=rs(i,t);if(g==1)return cl(mix(SLOT(f[1])[1],line(s),ss(43,49,t))+key(t,f[3]),-5.5,5.5);return cl(line(s)+key(t,FB[i][1]),-5.7,5.7)};
 const frame=t=>{T.value=t;const g=seg(t),s=sP(t),v=(sP(Math.min(t+.03,g==0?CUT1-.001:g==1?CUT2-.001:999))-sP(Math.max(t-.03,g==1?CUT1:g==2?CUT2:0)))/.06,mv=Math.max(0,v);SPD.value=mv;const lat=latP(t),y=head(sP,latP,cl(t,g==1?CUT1+.07:g==2?CUT2+.07:.07,g==0?CUT1-.07:g==1?CUT2-.07:200));
  ME.g.position.copy(at(s,lat,.05+.025*Math.sin(t*61)*ss(5,60,mv)));ME.g.rotation.set(0,y,0);const k=kapL(s+4),st=cl(-k*24,-1.1,1.1)*ss(2,12,mv);ME.steer(cl(-k*3.6,-.35,.35));CK.turn(st+.015*Math.sin(t*23)*ss(5,40,mv));
  FLD.forEach((f,i)=>{const c=CR[i],q=rs(i,t),on=q!==null&&g>0;c.g.visible=on;if(!on)return;const p=at(q,rl(i,t),.05);c.g.position.copy(p);c.g.rotation.y=head(u=>rs(i,u),u=>rl(i,u),cl(t,g==1?CUT1+.07:CUT2+.07,g==1?CUT2-.07:200));c.steer(cl(-kapL(q+4)*3.6,-.35,.35));c.rl.material.color.set(Math.sin(t*22+i)>0?'#ff2010':'#300404')});
  EXC.value=g==0?.25:g==1?.35+.5*ss(OUT,OUT+.6,t)*(1-ss(50,52,t)):.3+.7*ss(TF-4,TF-1,t);for(const [A,sd] of TR.FLAG){A.visible=t>TF-9;A.rotation.set(.25*Math.sin(t*5.2),0,.15+.55*Math.sin(t*5.2+.9))}
  // 起跑燈: 每秒亮一盞, 全亮後一起熄滅
  for(const [i,m] of TR.lamp){const on=t>=LT+i&&t<OUT;m.color.set(on?'#ff1408':'#1c0403');if(on)m.color.multiplyScalar(3.2)}
  // 儀表
  const kmh=mv*3.6,GR=[0,75,115,155,195,235,275,310,400];let gr=1;while(gr<8&&kmh>GR[gr])gr++;const rp=g==1&&t<GO?mix(.35,.86,ss(LT+2.5,OUT-1,t))+.03*Math.sin(t*30)*ss(LT+3,OUT,t):cl(.55+.45*(kmh-GR[gr-1])/(GR[gr]-GR[gr-1]),.4,1),fm=x=>{x=Math.max(0,x);const m=Math.floor(x/60);return m+':'+(x-m*60).toFixed(3).padStart(6,'0')};
  const lapT=g==0?(t<TQ?LAP-TQ+t:LAP):g==1?t-GO:Math.min(LAP,LAP-TF+t);const gp=g==0?(t<TQ?'-0.'+String(Math.floor(120+90*ns(t*.6,3))).padStart(3,'0'):'-0.214'):g==1&&t<44?'--':(()=>{const i=t>=CUT2?0:t<47?2:t<HPT-.6?1:0,x=g==1?key(t,FLD[i][2]):key(t,FB[0][0]);return(x>0?'+':'-')+Math.abs(x).toFixed(3)})();
  CK.draw({gear:g==1&&t<GO-2?'N':String(gr),kmh,rpm:rp,pos:posAt(t),lap:fm(lapT),delta:gp,dc:gp[0]=='-'?'#49e07a':'#ffd23a',mode:kmh>285?'BOOST':''});
  // 頭部: 只跟車頭方向, 不傾斜
  const m=ME.g.matrixWorld;ME.g.updateMatrixWorld(true);const eye=V(0,8.35,-.35).applyMatrix4(m),fw=V(0,8.35,-10).applyMatrix4(m);
  TR.hill.position.set(eye.x,0,eye.z);SK.m.position.copy(eye);const ct=eye.clone().addScaledVector(fw.clone().sub(eye).normalize(),110).setY(0);sun.target.position.copy(ct);sun.position.copy(ct).addScaledVector(sd,450);sun.target.updateMatrixWorld();
  // 後照鏡
  OU.uI.value=0;back.position.copy(V(0,9.5,8).applyMatrix4(m));back.lookAt(V(0,7.5,60).applyMatrix4(m));back.updateMatrixWorld();ME.g.visible=false;P.rd.setScissorTest(false);P.rd.setRenderTarget(CK.rt);P.rd.shadowMap.autoUpdate=false;P.rd.autoClear=true;P.rd.render(sc,back);P.rd.setRenderTarget(null);ME.g.visible=true;
  P.G.fade.value=ss(0,.8,t)*(1-ss(CUT1-.6,CUT1,t)*(1-ss(CUT1,CUT1+.8,t)))*(t<CUT1?1:t<CUT1+.8?ss(CUT1,CUT1+.8,t):1)*(t<CUT2?1-ss(CUT2-.5,CUT2,t):ss(CUT2,CUT2+.6,t))*(1-ss(118.6,120,t));
  P.render(sc,eye,fw,.62,{aoR:2.4})};
 console.warn('L',L.toFixed(0),'LAP',LAP.toFixed(1),'HPT',HPT.toFixed(1),'CJ',CJ.toFixed(1),'s@CUT2',run(CUT2).toFixed(0),'sb',sb(CUT2).toFixed(0),'HP',TR.HP.toFixed(0),'T1',TR.T1.toFixed(0),'vmax',(Math.max(...[...Array(600)].map((_,i)=>spd(i/600*L)))*3.6).toFixed(0),'vmin',(Math.min(...[...Array(600)].map((_,i)=>spd(i/600*L)))*3.6).toFixed(0));
 return{cv:P.rd.domElement,frame,dbg:t=>{const g=seg(t),c=[[sP(t),latP(t),ME.g.position.toArray(),ME.g.rotation.y]];return c}, cars:t=>{const g=seg(t),lo=g==1?CUT1+.07:g==2?CUT2+.07:.07,hi=g==0?CUT1-.07:g==1?CUT2-.07:200,tt=cl(t,lo,hi),o=[];const p=at(sP(t),latP(t));o.push([p.x/10,p.z/10,head(sP,latP,tt),latP(t),sP(t)]);FLD.forEach((f,i)=>{const q=g?rs(i,t):null;if(q===null){o.push(null);return}const p=at(q,rl(i,t));o.push([p.x/10,p.z/10,head(u=>rs(i,u),u=>rl(i,u),tt),rl(i,t),q])});return o}}}
