// 車流清單 (城市車輛與壞人跑車共用), 先模擬一遍, 把會跟跑車相撞的車拿掉
import {reseed,R,RR,pick} from './lib.js';import {trafficZ,laneX,RL,R0,CAR0,DUR,carP} from './path.js';
export const makeCars=()=>{reseed(12);const cols=['#c9ccd0','#1c1f24','#7d8288','#6e1a1c','#1d3350','#e6e2d8','#39433c','#a8742a'],L=[];
 for(const [x,d,v] of[[21,-1,98],[58,-1,88],[95,-1,80],[-21,1,104],[-58,1,92],[-95,1,82]]){let z=R0;while(z>R0-RL+90){L.push({t:pick([0,0,0,1,1,2]),c:pick(cols),x,z,d,v});z-=RR(95,275)}}
 const n=L.length,bad=new Set();for(let t=CAR0;t<=DUR;t+=.05){const p=carP(t);L.forEach((c,i)=>{if(c.x<0||bad.has(i))return;const z=trafficZ(c,t);if(Math.abs(z-p.z)<62&&Math.abs(laneX(c.x,z)-p.x)<25)bad.add(i)})}
 const K=L.filter((_,i)=>!bad.has(i));K.removed=bad.size;K.total=n;return K};
