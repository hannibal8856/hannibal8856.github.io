import {THREE,V,PI,cl,ss,mix} from './lib.js';
const Q=(x,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
// 姿勢庫 (局部座標, 面向 -z, 原點骨盆)
export const POSE={
 stand:{tq:Q(-.12),wing:0,L:{h:V(-3.6,.6,-.9),e:V(-1,0,1),grip:1,hf:V(-1,0,-.2),f:V(-1.3,-8.7,-.9),k:V(-.1,0,-1)},R:{h:V(3.6,.6,-.9),e:V(1,0,1),grip:1,hf:V(1,0,-.2),f:V(1.3,-8.5,.5),k:V(.1,0,-1)}},
 crouch:{tq:Q(-.5),wing:.15,L:{h:V(-3.4,1.0,-3.0),e:V(-1,0,1),hf:V(-.6,1,0),f:V(-1.3,-6.2,-.9),k:V(-.1,0,-1)},R:{h:V(3.4,1.0,-3.0),e:V(1,0,1),hf:V(.6,1,0),f:V(1.3,-6.0,.5),k:V(.1,0,-1)}},
 leap:{tq:Q(-.5),wing:.6,L:{h:V(-3.0,4.3,-7.8),e:V(-1,-.6,0),hf:V(0,1,.2),f:V(-1.2,-4.6,-4.2),k:V(0,.6,-1),toe:V(0,-.3,-1)},R:{h:V(3.1,5.3,-7.6),e:V(1,-.6,0),hf:V(0,1,.2),f:V(1.2,-6.4,5.2),k:V(0,-.5,-1),toe:V(0,-1,-.4),fu:V(0,.4,-1)}},
 dive:{tq:Q(-.75),hq:Q(-.1),wing:1,flat:.35,L:{h:V(-5.6,4.9,-2.6),e:V(-.3,-.5,1),hf:V(0,.8,-.6),f:V(-1.5,-4.9,6.6),k:V(-.2,-1,-.6),toe:V(0,-1,.5),fu:V(0,.5,-1)},R:{h:V(5.6,4.9,-2.6),e:V(.3,-.5,1),hf:V(0,.8,-.6),f:V(1.5,-5.3,6.2),k:V(.2,-1,-.6),toe:V(0,-1,.5),fu:V(0,.5,-1)}},
 swingR:{tq:Q(-.25,0,-.10),wing:.3,L:{h:V(-3.2,4.3,-6.5),e:V(-1,-.7,0),hf:V(-.2,1,.2),f:V(-1.3,-5.0,-5.2),k:V(0,.6,-1),toe:V(0,-.2,-1)},R:{h:V(2.0,9.3,-4.4),e:V(1,-.2,.3),grip:1,hf:V(.3,0,-1),f:V(1.1,-6.5,-4.0),k:V(0,.5,-1),toe:V(0,-.6,-1)}},
 swingL:{tq:Q(-.25,0,.10),wing:.3,R:{h:V(3.2,4.3,-6.5),e:V(1,-.7,0),hf:V(.2,1,.2),f:V(1.3,-5.0,-5.2),k:V(0,.6,-1),toe:V(0,-.2,-1)},L:{h:V(-2.0,9.3,-4.4),e:V(-1,-.2,.3),grip:1,hf:V(-.3,0,-1),f:V(-1.1,-6.5,-4.0),k:V(0,.5,-1),toe:V(0,-.6,-1)}},
 apex:{tq:Q(-.2,0,-.10),wing:.9,flat:.6,R:{h:V(1.9,9.1,-4.3),e:V(1,-.2,.3),grip:1,hf:V(.3,0,-1),f:V(1.2,-7.6,-2.2),k:V(0,.3,-1),toe:V(0,-.8,-1)},L:{h:V(-3.5,4.2,-6.3),e:V(-1,-.6,.2),hf:V(-.2,1,0),f:V(-1.3,-5.6,-3.6),k:V(0,.5,-1),toe:V(0,-.6,-1)}},
 glide:{tq:Q(-.7),wing:1,flat:.9,L:{h:V(-5.3,3.9,-6.0),e:V(-.5,-.6,.6),hf:V(0,1,-.1),f:V(-1.3,-4.4,7.0),k:V(-.1,-1,-.4),toe:V(0,-.8,.8),fu:V(0,.7,-.6)},R:{h:V(5.3,3.9,-6.0),e:V(.5,-.6,.6),hf:V(0,1,-.1),f:V(1.3,-4.7,6.7),k:V(.1,-1,-.4),toe:V(0,-.8,.8),fu:V(0,.7,-.6)}},
 reach:{tq:Q(-.35),wing:.5,L:{h:V(-3.2,1.2,-6.2),e:V(-1,-.3,.2),hf:V(-.2,1,-.3),f:V(-1.6,-7.2,-3.4),k:V(-.2,.3,-1),toe:V(0,-.2,-1)},R:{h:V(3.4,1.8,-6.2),e:V(1,-.3,.2),hf:V(.2,1,-.3),f:V(1.6,-6.8,-2.6),k:V(.2,.3,-1),toe:V(0,-.2,-1)}},
 land:{tq:Q(-.75),wing:.2,L:{h:V(-.9,-1.65,-5.5),e:V(-1,.3,.2),hd:V(-.15,-.2,-1),hf:V(0,1,-.2),f:V(-2.2,-1.5,-1.0),k:V(-.6,1,-1)},R:{h:V(4.6,2.3,-6.2),e:V(1,-.2,.4),hf:V(.2,1,0),f:V(2.1,-1.5,2.6),k:V(.7,.3,-1),toe:V(0,-.5,-1)}}};
POSE.stand.L.hd=V(-.1,-1,-.3);
const D={toe:V(0,0,-1),fu:V(0,1,0)},I=new THREE.Quaternion();
const mv=(a,b,w,k)=>{const x=a[k]||D[k],y=b[k]||D[k];if(!x&&!y)return undefined;if(!x)return y.clone();if(!y)return x.clone();return x.clone().lerp(y,w)};
const side=(a,b,w)=>{const o={grip:(w<.5?a:b).grip};for(const k of['h','e','hf','f','k','toe','fu'])o[k]=mv(a,b,w,k);if(a.hd&&b.hd)o.hd=mv(a,b,w,'hd');else{const s=w<.5?a:b;if(s.hd)o.hd=s.hd}return o};
export const mixP=(a,b,w)=>w<=0?a:w>=1?b:{tq:a.tq.clone().slerp(b.tq,w),hq:(a.hq||a.tq).clone().slerp(b.hq||b.tq,w),wing:mix(a.wing||0,b.wing||0,w),flat:mix(a.flat||0,b.flat||0,w),L:side(a.L,b.L,w),R:side(a.R,b.R,w)};
// 跑步循環: p 相位 (弧度, 一圈兩步)
export const run=p=>{const leg=(q,s)=>{const z=-3.7*Math.cos(q),up=Math.max(0,-Math.sin(q));return{f:V(s*.8,-8.35+2.9*up,z+1.3*up),k:V(s*.05,.1,-1),toe:V(0,-.5*Math.max(0,z/3.7)-.2*up,-1)}},arm=(q,s)=>{const c=Math.cos(q);return{h:V(s*(3.0-.9*Math.max(0,c)),2.5+2.3*Math.max(0,c)-.4*Math.max(0,-c),-3.1-3.2*c),e:V(s*.8,-.5,1),grip:1,hf:V(s,.1,0)}};return{tq:Q(-.27,.07*Math.cos(p),0),wing:.12,L:{...leg(p,-1),...arm(p+PI,-1)},R:{...leg(p+PI,1),...arm(p,1)}}};
