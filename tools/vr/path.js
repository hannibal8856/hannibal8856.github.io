// 夜隼的動作路徑與時間點 (純計算, 檢查與配樂共用). 位置 = 骨盆
import {V,PI,cl,ss,mix} from './lib.js';import {ROOF,G,AV,SHORE,BZ,TH} from './city.js';
export const TJ=[12,15.4,18.0,20.4,23.05,25.45,29.85],C1=30.9,C2=44,SW=5,TA=97,TL=110,DUR=120;
const HB=ROOF[1].h+9,HC=ROOF[2].h+9,HG=G.h+9,par=(a,b,T,g,u)=>{const vy=(b.y-a.y+g*T*T/2)/T;return V(mix(a.x,b.x,u/T),a.y+vy*u-g*u*u/2,mix(a.z,b.z,u/T))};
const A0=V(-560,2543.3,4802.2),B0=V(-548,HB,4520),B1=V(-545,HB,4235),K0=V(-540,HC,3960),K1=V(-540,HC,3665),G0=V(-540,HG,3340),G1=V(-226,HG,2893),GC=V(-500,0,3130);
const roof=t=>{if(t<TJ[0])return A0.clone();if(t<TJ[1])return par(A0,B0,3.4,50,t-TJ[0]);if(t<TJ[2])return B0.clone().lerp(B1,(t-TJ[1])/(TJ[2]-TJ[1]));if(t<TJ[3])return par(B1,K0,2.4,70,t-TJ[2]);if(t<TJ[4])return K0.clone().lerp(K1,(t-TJ[3])/(TJ[4]-TJ[3]));if(t<TJ[5])return par(K1,G0,2.4,70,t-TJ[4]);if(t<TJ[6]){const u=(t-TJ[5])/(TJ[6]-TJ[5]),a=G0,b=G1;return V((1-u)**2*a.x+2*u*(1-u)*GC.x+u*u*b.x,HG,(1-u)**2*a.z+2*u*(1-u)*GC.z+u*u*b.z)}const u=t-TJ[6];return V(G1.x+118*u,HG+62*u-35*u*u,G1.z-62*u)};
// 俯衝: 沿玻璃下墜
const dive=t=>{const u=cl((t-C1)/(C2-C1),-.1,1.1),s=u+.10*Math.sin(2*PI*u)*-.9;return V(G.x+19+2.6*Math.sin(t*.55)+7*ss(.86,1,u),mix(2060,430,s),mix(3040,2900,u)+9*Math.sin(t*.42))};
// 街道擺盪: 每 5 秒一個弧
const Vz=267,Z0=2500;const swing=t=>{const n=(t-C2)/SW,w=2*PI*n;return V(42*Math.sin(PI*n),250+85*Math.cos(w)+130*(1-ss(0,4,t-C2)),Z0-Vz*(t-C2)+Vz*.28*SW/(2*PI)*Math.sin(w))};
const T3=74,sv=(f,t)=>f(t+.01).sub(f(t-.01)).divideScalar(.02);
const KP=[[T3,...swing(T3).toArray()],[78,-135,285,-6280],[82,-300,300,-7030],[87,-372,520,-7740],[92,-380,985,-8330],[97,-338,1330,-8690],[100,-262,1392,-9060],[104,-70,1010,-10230],[107,45,500,-11040],[109,79,140,-11540],[TL,82.2,14.25,-11692]];
const VP=KP.map((k,i)=>{if(!i)return sv(swing,T3);if(i==KP.length-1)return V(0,-118,-165);const a=KP[i-1],b=KP[i+1],h=b[0]-a[0],w=(k[0]-a[0])/h;return V(...[1,2,3].map(j=>{const s0=(k[j]-a[j])/(k[0]-a[0]),s1=(b[j]-k[j])/(b[0]-k[0]);return s0*(1-w)+s1*w}))});
const fly=t=>{let i=0;while(i<KP.length-2&&t>=KP[i+1][0])i++;const a=KP[i],b=KP[i+1],h=b[0]-a[0],u=(t-a[0])/h,u2=u*u,u3=u2*u;const f=(p,q,m,n)=>(2*u3-3*u2+1)*p+(u3-2*u2+u)*h*m+(3*u2-2*u3)*q+(u3-u2)*h*n;return V(f(a[1],b[1],VP[i].x,VP[i+1].x),f(a[2],b[2],VP[i].y,VP[i+1].y),f(a[3],b[3],VP[i].z,VP[i+1].z))};
// 跑車: 66 秒起出現, 換車道, 110 秒被跳上車頂
export const CAR0=60;const cz=t=>{const d=t-TL;return -11700-(d<0?(155*d-(d<-14?0:0)):165*d+3.2*d*d)};
const LX=[[60,58],[67,58],[69.5,21],[72,21],[74,40],[76,63],[80,63],[82.5,27],[87,27],[89.5,63],[94,99],[98,63],[103,63],[107,81],[111.5,81],[113.2,68],[115.4,92],[117.4,76],[120,81]];
export const carX=t=>{let i=0;while(i<LX.length-2&&t>=LX[i+1][0])i++;return mix(LX[i][1],LX[i+1][1],ss(LX[i][0],LX[i+1][0],t))};
export const carP=t=>V(carX(t),0,cz(t)),carY=t=>-Math.atan2(carX(t+.1)-carX(t-.1),-(cz(t+.1)-cz(t-.1)));
const onCar=t=>{const c=carP(t),u=t-TL,k=Math.exp(-u*5);const r=carY(t),s=Math.sin(r),q=Math.cos(r);return V(c.x+1.2*q+8*s,14.25-1.1*Math.exp(-u*3.2)*Math.sin(Math.min(u*7,PI)),c.z-1.2*s+8*q)};
const raw=t=>t<C1?roof(t):t<C2?dive(t):t<T3?swing(t):t<TL?fly(t):onCar(t);
export const seg=t=>t<C1?0:t<C2?1:2;
const lim=[[-9,C1-1e-4],[C1,C2-1e-4],[C2,999]];
// 位置做短時間平滑, 起跳和落地不會有硬轉折
export const pos=t=>{const [a,b]=lim[seg(t)],s=V();let W=0;const r=seg(t)==0?.13:t>TL-.4&&t<TL+.5?.05:.10;for(let i=-4;i<=4;i++){const w=Math.exp(-i*i/5);s.addScaledVector(raw(Math.min(b,Math.max(a,t+i/4*r))),w);W+=w}return s.divideScalar(W)};
export const land=t=>{let d=0;for(const k of[TJ[1],TJ[3],TJ[5]]){const u=t-k;if(u>-.05&&u<.9)d+=2.0*Math.sin(cl((u+.05)/.95)*PI)*(1-.5*cl(u))}return d};
const YK=[[0,-.12],[9,-.12],[13,0],[25.6,0],[28.8,-.62],[C1,-.66]],Y2=[[C2,0],[76,0],[88,-.36],[98,-.42],[108,0],[120,0]];
const ky=(K,t)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0])return mix(K[i-1][1],K[i][1],ss(K[i-1][0],K[i][0],t));return K[K.length-1][1]};
export const yaw=t=>seg(t)==0?ky(YK,t):seg(t)==1?1.42:ky(Y2,t);
// 跑步相位: 每秒約 2.9 步
export const RUN=[[TJ[1],TJ[2]],[TJ[3],TJ[4]],[TJ[5],TJ[6]]];
export const night=t=>{const K=[[0,.12],[30,.25],[44,.40],[74,.56],[100,.64],[120,.74]];for(let i=1;i<K.length;i++)if(t<=K[i][0])return mix(K[i-1][1],K[i][1],(t-K[i-1][0])/(K[i][0]-K[i-1][0]));return .74};
export const fade=t=>ss(0,1.2,t)*(1-ss(C1-.22,C1-.02,t)*(1-ss(C1,C1+.25,t)))*(1-ss(C2-.22,C2-.02,t)*(1-ss(C2,C2+.25,t)))*(1-ss(117.8,119.8,t));
// 光索: [開始射出, 接上, 放開, 手 (+1 右), 錨點函式]
export const cables=ANC=>{const L=[];for(let i=0;i<6;i++){const s=i%2?-1:1,t0=C2+SW*i,pm=raw(t0+SW*.5);let best=null,bd=1e9;for(const b of ANC){if(Math.sign(b.x)!=s||b.h<560)continue;const z=cl(pm.z-170,b.z-b.d/2+30,b.z+b.d/2-30),d=Math.abs(z-(pm.z-170));if(d<bd){bd=d;best=V(s*(AV+20),Math.min(b.h*.92,880),z)}}L.push({a:t0+(i?.05:-1),b:t0+(i?.40:-.6),c:t0+SW*.90,s,p:best,g:2})}
 L.push({a:C2-1.35,b:C2-.95,c:C2+9,s:1,p:V(AV+20,1050,2450),g:1});L.push({a:83.2,b:84.0,c:97.6,s:1,p:V(-58,TH-25,BZ[0]+14),g:2});return L};
// 車流: 同車道同速, 不會互撞; 會擋到跑車的先排除
export const R0=9000,RL=27000;export const trafficZ=(c,t)=>{const q=c.z+(c.d<0?-1:1)*c.v*t;return R0-((((R0-q)%RL)+RL)%RL)};
export const laneX=(x,z)=>{const a=Math.abs(x),b=a<30?27:a<70?63:99;return Math.sign(x)*mix(a,b,ss(-5300,-6000,z))};
