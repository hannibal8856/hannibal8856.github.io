// 匯出腳步時間給音軌用: node tele11.mjs 輸出.json
import {TP,AP,BP,AP2,EV,steps,at} from './beats.js';import fs from 'fs';
const S=(K,...a)=>steps(K,...a).map(s=>{const p=at(K,s.t+.3);return[s.t,p.x,p.z]});
fs.writeFileSync(process.argv[2],JSON.stringify({EV,tree:S(TP,.44,8,44.5),A:S(AP,.17,25.15,28.2),B:S(BP,.43,27,31.5),A2:S(AP2,.40,50.7,57)}));
