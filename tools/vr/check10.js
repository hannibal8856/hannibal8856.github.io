// 夜隼片檢查: 路徑離建築, 橋塔, 鋼索多遠, 速度與加速度, 跑車與車流間距, 手腳有沒有跳格. 約 5 秒.
// 用法: node check10.js [tele.json]  有給檔名就輸出音軌用的動作資料
import * as P from './path.js';import {V} from './lib.js';import {city,bridge,BX,CAB,ANC,BZ,TH} from './city.js';import {makeCars} from './cars.js';import {pose} from './scene10.js';import fs from 'fs';
city(false);bridge();const K=makeCars();console.log('cars',K.total,'removed',K.removed,'boxes',BX.length,'anchors',ANC.length);
let worst={};const sd=(b,p)=>{const dx=Math.max(b[0]-p.x,p.x-b[1]),dy=Math.max(b[2]-p.y,p.y-b[3]),dz=Math.max(b[4]-p.z,p.z-b[5]);return Math.hypot(Math.max(dx,0),Math.max(dy,0),Math.max(dz,0))+Math.min(0,Math.max(dx,dy,dz))};
const seg=(a,b,p)=>{const d=b.clone().sub(a),k=Math.min(1,Math.max(0,p.clone().sub(a).dot(d)/d.lengthSq()));return p.distanceTo(a.clone().addScaledVector(d,k))};
const rows=[];for(let t=0;t<120;t+=1/30){const p=P.pos(t);let m=1e9,w='';const e=p.clone().add(V(0,7,0));for(const q of[p,e])for(const b of BX){const d=sd(b,q);if(d<m){m=d;w=b.map(x=>Math.round(x)).join(',')}}
 if(t>=74&&t<110){for(const [a,b] of CAB){const d=seg(a,b,e);if(d<m){m=d;w='cable'}}for(const z of BZ)for(const s of[-1,1]){const d=seg(V(s*200,0,z),V(s*42,TH,z),e)-40;if(d<m){m=d;w='tower'}}}
 rows.push([t,m,w,p])}
for(let s=0;s<120;s+=2){const a=rows.filter(r=>r[0]>=s&&r[0]<s+2),b=a.reduce((x,y)=>y[1]<x[1]?y:x),p=b[3];console.log(b[0].toFixed(2),'clear',b[1].toFixed(1),b[2],'pos',p.toArray().map(x=>x.toFixed(0)).join(','))}
// 加速度與跳格
let J=[];for(let i=1;i<rows.length-1;i++){const t=rows[i][0];if(P.seg(rows[i-1][0])!=P.seg(rows[i+1][0]))continue;const a=rows[i-1][3].clone().add(rows[i+1][3]).addScaledVector(rows[i][3],-2).multiplyScalar(900).length();J.push([a/98,t])}
J.sort((a,b)=>b[0]-a[0]);const pk=[];for(const j of J){if(pk.every(q=>Math.abs(q[1]-j[1])>1))pk.push(j);if(pk.length>11)break}console.log('accel g:',pk.map(j=>j[0].toFixed(1)+'@'+j[1].toFixed(1)).join(' '));
console.log('speed m/s',[13,17,22,27,35,42,46,60,78,85,90,97,102,106,109].map(t=>t+':'+(P.pos(t+.05).distanceTo(P.pos(t-.05))).toFixed(0)).join(' '));
for(const c of P.cables(ANC))console.log('cable',c.a.toFixed(1),c.c.toFixed(1),c.s,c.p.toArray().map(x=>x.toFixed(0)).join(','));
let mn=1e9,mt;for(let t=66;t<120;t+=1/30){const c=P.carP(t);for(const k of K){if(k.x<0)continue;const z=P.trafficZ(k,t),dx=Math.abs(P.laneX(k.x,z)-c.x)-20,dz=Math.abs(z-c.z)-46,d=Math.max(dx,dz);if(d<mn){mn=d;mt=t}}}console.log('car gap',mn.toFixed(1),mt.toFixed(1));
for(const t of[66,74,80,86,92,100,106,110])console.log('car',t,P.carP(t).toArray().map(x=>x.toFixed(0)).join(','),'hero',P.pos(t).toArray().map(x=>x.toFixed(0)).join(','));
// 手腳
{const J=[];let a=pose(0),pv=null;
for(let i=1;i<3600;i++){const t=i/30,b=pose(t);if(P.seg(t)==P.seg(t-1/30)){for(const s of['L','R'])for(const k of['h','f'])J.push([b[s][k].distanceTo(a[s][k])*3,t,s+k]);J.push([a.tq.angleTo(b.tq)*30*2,t,'tq(x2 rad/s)'])}a=b}
J.sort((x,y)=>y[0]-x[0]);const o=[];for(const j of J){if(o.every(q=>Math.abs(q[1]-j[1])>.6||q[2]!=j[2]))o.push(j);if(o.length>18)break}console.log('手腳相對身體最快 (公尺/秒):\n'+o.map(j=>j[2]+' '+j[0].toFixed(1)+'@'+j[1].toFixed(2)).join('  '));}
// 音軌資料
{const F=[];for(let i=0;i<3600;i++){const t=i/30,p=P.pos(t),s=P.seg(t),q=P.seg(t-1/30)==s?P.pos(t-1/30):p,c=P.carP(t);let n=1e9,nx=0;for(const k of K){const dx=P.laneX(k.x,P.trafficZ(k,t))-p.x,dz=P.trafficZ(k,t)-p.z,d=Math.hypot(dx,dz,p.y);if(d<n){n=d;nx=dx/d}}
 F.push([p.x,p.y,p.z,p.distanceTo(q)*3,s,c.x,c.z,n,nx].map(x=>+x.toFixed(2)))}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({F,TJ:P.TJ,RUN:P.RUN,CB:P.cables(ANC).map(c=>[c.a,c.b,c.c,c.s,c.g||2]),C1:P.C1,C2:P.C2,TL:P.TL}));}
