// 餓肚子的耶誕樹, 60 秒. 觀眾固定坐在餐廳中間, 每格只由時間 t 決定. 單位 1 = 10 公分
import {THREE,V,C,PI,T,cl,ss,mix,basic,paint,mat,add} from './lib.js';import {pipeline360,prepare} from './pipe360.js';import {restaurant} from './rest.js';import {tree} from './tree.js';import {man} from './man.js';import {cake,plate,phone,fork} from './props.js';
import {EV,TP,AP,BP,AP2,steps,at,feet} from './beats.js';
// 巢狀資料的內插
const mx=(a,b,k)=>{if(a===undefined)return b;if(b===undefined)return a;if(typeof a=='number')return a+(b-a)*k;if(Array.isArray(a))return a.map((v,i)=>mx(v,b[i],k));if(a&&typeof a=='object'){const o={};for(const q of new Set([...Object.keys(a),...Object.keys(b)]))o[q]=mx(a[q],b[q],k);return o}return k<.5?a:b};
const track=K=>{const L=[];let c={};for(const [t,o] of K){c={...c,...o};L.push([t,c])}return t=>{if(t<=L[0][0])return L[0][1];for(let i=0;i<L.length-1;i++)if(t<L[i+1][0])return mx(L[i][1],L[i+1][1],ss(L[i][0],L[i+1][0],t));return L[L.length-1][1]}};
// 眨眼: 閉合程度
const blink=(t,L)=>{let k=0;for(const b of L)k=Math.max(k,1-Math.abs(cl((t-b)/.11,-1,1)));return Math.min(1,k*1.4)};
const pulse=(t,a,b,e=.15)=>ss(a,a+e,t)*(1-ss(b-e,b,t)),sin=Math.sin;
// ---- 耶誕樹的表情與動作 ----
const hang=[[-7.6,9.6,2.6],[7.6,9.6,2.6]];
const TK=track([
 [0,{lift:0,sy:1,pitch:0,roll:0,twist:0,belly:0,scr:0,mh:8.2,mw:2.4,mo:.10,mc:.2,o:[0,0],sq:0,gaze:[0,0],brow:[-.3,0],browK:0,pupil:.42,tong:0,glow:.8,L:[-3,9.5,.5],R:[3,9.5,.5],sp:[.3,.3]}],
 [2.1,{}],[2.45,{o:[.55,0],browK:.6}],[2.8,{o:[.9,.5],browK:1,brow:[.1,0]}],[3.9,{gaze:[-.35,0]}],[4.15,{o:[1,1],mo:.2,mc:1,mw:2.7,gaze:[.3,.02]}],[4.6,{gaze:[.1,-.62],brow:[.3,.2]}],[5.5,{mc:-.8,mo:.25}],[5.9,{gaze:[.2,0],mc:.8,brow:[.2,0]}],
 [6.5,{}],[7.0,{lift:1.2,sy:.9,L:[-6.6,9.5,4],R:[6,8.5,2],sp:[.8,.8]}],[7.9,{lift:5.7,sy:1.03,L:[-7.0,13.5,3.6],R:[8,13,3],mo:.6,mc:1.5,mw:3.1,gaze:[.1,0]}],[8.3,{lift:5.3,sy:1}],
 [9.2,{gaze:[.45,-.05],R:[8.6,14,4]}],[11.3,{L:[-7.4,12,4.5],gaze:[.25,-.05],brow:[.4,.1]}],[12.0,{gaze:[.05,-.25],mo:.8,mc:1.7,tong:.3,brow:[.5,.25],pupil:.5}],[12.9,{pitch:.14,tong:.6}],
 [13.25,{pitch:.10,tong:0}],[13.75,{pitch:-.40,mo:2.9,mw:3.2,mc:0,mh:7.9,brow:[.7,-.3],L:[-8,17,2],R:[8,17,2],o:[1.1,1.1],gaze:[0,-.35],pupil:.36}],[14.0,{pitch:1.0,mo:3.3}],[14.1,{pitch:.95,mo:3.0}],[14.6,{pitch:-.16,mo:2.7,L:[-7.8,18,3.5],R:[8.2,17,3.6],lift:4.8,sp:[.9,.9]}],[16.1,{pitch:-.14}],[16.5,{pitch:-.34,mo:2.3}],[16.75,{mo:.25,mw:3.0,mc:.8,belly:.34,pitch:0,L:hang[0],R:[6.4,9,5],gaze:[.1,0]}],
 [18.1,{belly:.30,o:[.9,.9]}],[18.5,{gaze:[0,.1],brow:[.3,-.3],mc:0,mw:2.4}],[19.1,{scr:.5,sy:.96,o:[.5,.5],mc:-1.4,brow:[-.3,-.5],mw:2.6}],[19.7,{scr:1,sy:.88,o:[.16,.12],mc:-1.8,brow:[-.6,-.7],L:[-6,8,5.5],R:[6,8,5.5]}],[20.02,{sy:1.02,pitch:-.30,belly:.42,o:[.3,.25]}],[20.17,{pitch:.55,mo:2.9,mw:2.9,mc:0,belly:.15,scr:.3,sy:1,o:[.1,.1]}],[20.55,{pitch:.42,belly:0}],
 [21.2,{pitch:.10,mo:1.35,mw:2.7,mc:-1.5,mh:8,tong:1,scr:.8,sy:.94,roll:.10,twist:.12,o:[.42,.30],sq:.12,gaze:[.35,-.35],brow:[-.42,-.55],lift:4.6,L:[-6.4,7,4.2],R:[7.4,11,5.5]}],
 [22.0,{R:[3.4,11.4,7.6]}],[23.6,{}],[24.3,{tong:.0,mo:.35,mw:2.6,mc:-.9,scr:.2,sy:1,roll:0,twist:0,o:[.85,.85],sq:0,gaze:[.45,-.1],brow:[.25,.15],R:hang[1],L:hang[0],lift:5.2}],[26.8,{gaze:[.5,0]}],
 [27.8,{gaze:[-.05,-.55],o:[.62,.62],brow:[.05,.55],mc:-1.3,mw:2.5,mo:.22,sy:.93,pitch:.22,L:[-6.6,6.4,3],R:[6.6,6.4,3]}],[28.6,{R:[2.8,10.2,6.6]}],[29.9,{}],[30.5,{gaze:[.3,-.1],o:[1,1],brow:[.5,.1],pitch:.05,sy:1,mc:0}],[31.1,{pupil:.54,mo:.7,mc:1.7,mw:3.2,R:[7.5,13,4],L:[-7.5,13,4],glow:1.2}],
 [31.9,{pitch:.06}],[32.25,{pitch:-.40,mo:2.9,mw:3.3,mc:0,mh:7.9,brow:[.7,-.3],L:[-8,17,2],R:[8,17,2],o:[1.1,1.1],gaze:[0,-.3],pupil:.36}],[32.5,{pitch:1.0,mo:3.4}],[32.6,{pitch:.95}],[33.05,{pitch:-.16,mo:2.9,lift:4.8,L:[-7.8,18,3.5],R:[8.2,17,3.6]}],[33.9,{}],[34.25,{pitch:-.34,mo:2.5}],[34.5,{mo:.25,mw:3,mc:.6,belly:.40,pitch:0,L:hang[0],R:[6.4,9,5],gaze:[.1,0],o:[.9,.9],brow:[.2,0],glow:1}],
 [35.6,{o:[.8,.8]}],[35.85,{o:[1.2,1.2],pupil:.56,brow:[.8,-.2],mo:.4,mc:1,hl:0}],[36.3,{glow:2.1,hl:.8,mo:1.25,mw:3.3,mc:1.7,L:[-7.4,16,4.6],R:[7.4,16,4.6],gaze:[0,.1],belly:.32}],[37.1,{}],
 [37.4,{gaze:[.1,-.5],mo:.3,mc:0,brow:[.3,-.3],glow:1.7,pitch:-.1,L:hang[0],R:[7,10,5]}],[37.65,{pitch:.5,mo:2.9,mw:3,mc:0,belly:.16}],[38.1,{pitch:.40,belly:0}],[38.7,{pitch:.06,mo:.5,mc:.9,mw:3,gaze:[.3,-.3],o:[1,1],brow:[.3,.2],pupil:.46,lift:5}],
 [39.3,{gaze:[.42,-.42]}],[39.7,{o:[1.2,1.2],brow:[.8,-.2],mo:1.1,mc:1.6,glow:2.1,R:[8.2,14.5,6],L:[-7.2,13,4.5]}],[40.4,{}],[40.9,{o:[.8,.8],gaze:[.3,-.3],brow:[.25,.6],mo:.3,mc:.9,mw:2.7,glow:1.3,roll:.06,pitch:.14,L:[-3,11,7]}],
 [41.3,{R:[5.8,15.4,4.0]}],[41.6,{}],[42.4,{R:[2.1,8.5,7.3],pitch:.20,sq:0}],[43.1,{}],[43.5,{R:[8,11,5],L:[-7,12,4.5],mo:.9,mc:1.8,mw:3.3,o:[.62,.62],sq:.42,brow:[.35,.15],glow:1.6,pitch:.05}],[46,{}]]);
// 結尾: 坐在樓梯上
const TE=track([[46,{lift:1.7,sy:.95,pitch:-.03,roll:-.05,twist:0,belly:.16,scr:0,mh:7.8,mw:3.3,mo:.75,mc:1.9,o:[.9,.9],sq:.1,gaze:[-.15,-.3],brow:[.3,.18],pupil:.50,tong:0,glow:1.35,hl:.3}],[46.9,{mo:1.6,gaze:[-.2,-.35]}],[47.25,{}],[47.5,{mo:.25,mc:1.2}],[48.5,{o:[.62,.62],sq:.42,mo:.35,mc:1.9}],[49.0,{}],[49.3,{o:[1,1],sq:0,gaze:[.42,.02],brow:[.5,.1]}],[49.9,{mo:.8,brow:[.35,.2]}],[54.3,{gaze:[.38,-.05]}],[55.3,{o:[.9,.9]}],[56.0,{o:[.55,.55],sq:.45,mo:.8,mc:2,glow:1.7,gaze:[.1,0]}],[60,{}]]);
// ---- 人物姿勢 ----
const F=(x,z,o={})=>({p:[x,0,z],rx:0,ry:x>0?.2:-.2,rz:0,k:[x>0?.25:-.25,0,1],...o}),N0={eye:[.8,.8],gaze:[0,0],sq:0,brow:[0,0,0,0],mw:.42,mo:0,mc:.1,mx:0,tongue:0,wv:0};
const H=(h,pose,n,d,e)=>({h,pose:pose||'rest',n:n||[0,0,-1],e:e||[1,-1,-.5],...(d?{d}:{})});const Hr=(h,pose,n,d,e)=>H(h,pose,n,d,e||[-1,-1,-.5]);
const P_=(pel,hip,bend,head,L,R,f,face,o)=>({pel,hip,bend,head,L,R,f,face:{...N0,...face},...o});
const A_phone=P_([.1,8.85,0],[0,0,.03],[.12,0,-.04],[.42,.05,0],H([.55,11.2,3.0],'grip',[-.5,.5,-1],[-.55,.75,.35],[1,-1,-.3]),Hr([-2.55,8.2,.8],'rest',[1,0,0],[-.1,-1,.1]),[F(1,.5,{ry:.35}),F(-.85,-.1)],{eye:[.62,.62],gaze:[0,-.45],mc:.55});
const SF=[F(2.1,6.0,{rx:-.85,ry:.35,k:[.35,1,.4]}),F(-1.9,6.6,{rx:-1.15,ry:-.25,k:[-.3,1,.3]})];
const A_sit=P_([0,1.35,0],[-.16,0,.04],[.16,.06,.05],[.05,-.18,.12],H([3.9,7.9,2.6],'open',[-.2,0,1],[.25,1,.1],[1,-.6,-.2]),Hr([-3.6,7.2,3.2],'open',[.2,0,1],[-.35,1,.1],[-1,-.6,-.2]),SF,{eye:[.95,.5],sq:.32,brow:[.02,-.55,.10,-.30],mw:.50,mo:.30,mc:-1.0,tongue:1,gaze:[.42,-.30]});
const A_daze={...A_sit,head:[-.1,0,-.1],L:H([4.2,3.2,2.6],'open',[0,-1,0],[.6,-.3,.6]),R:Hr([-4.0,3.0,2.0],'open',[0,-1,0],[-.6,-.3,.6]),face:{...N0,eye:[1.1,1.1],brow:[.2,0,.2,0],mw:.34,mo:.32,mc:.2}};
const A_sniff={...A_sit,bend:[.20,.0,.1],head:[.12,.25,.05],L:H([1.9,7.5,3.3],'rest',[-.2,-.3,-1],[-.95,-.15,.25],[1,-.5,.3]),R:Hr([-3.4,4.5,3.4],'open',[0,-.3,1],[-.3,.6,.6]),face:{...N0,eye:[.7,.7],gaze:[.2,-.4],brow:[0,-.2,0,-.2],mw:.3,mc:-.4,mo:.02}};
const A_yuck={...A_sit,bend:[-.02,.0,-.1],head:[-.10,-.35,-.08],L:H([4.6,6.2,3.4],'open',[0,-.5,1],[.6,.5,.5],[1,-.6,-.2]),face:{...N0,eye:[.25,.2],sq:.4,brow:[-.14,-.6,-.14,-.6],mw:.58,mo:.36,mc:-1.1,tongue:1}};
const A_run=P_([0,8.5,0],[.16,0,0],[.20,0,0],[-.25,0,0],H([3.2,14.6,1.2],'open',[0,0,1],[.2,1,.1]),Hr([-3.2,14.4,1.4],'grip',[0,0,1],[-.2,1,.1]),[F(.8,0),F(-.8,0)],{eye:[1.15,1.15],brow:[.2,.5,.2,.5],mw:.46,mo:.55,mc:-.2,tongue:.6});
const A_grab={...A_run,pel:[0,5.2,-.8],hip:[.75,0,0],bend:[.6,0,0],head:[-.5,0,0],R:Hr([-1.6,1.6,3.6],'grip',[0,1,0],[0,-1,.2]),L:H([2.8,8,-1.5],'open'),face:{...A_run.face,mo:.2}};
const kick=(t,s,bare)=>{const a=t*11;return P_([0,.1,0],[0,0,0],[0,0,0],[0,0,0],H([1.5,2,1]),Hr([-1.5,2,1]),[0,1].map(i=>{const q=i?-1:1,w=sin(a+(i?PI:0));return F(q*(1.9+.6*Math.cos(a*.7)),0,{p:[q*(2.1+.5*sin(a*.6+i)),-5.4-1.3*w,3.2+2.3*w],rx:.8+.4*w,ry:q*.2,k:[q*.45,-.2,1]})}),{})};
const B_walk=P_([0,8.65,0],[0,0,0],[.03,0,0],[.22,.10,0],H([1.5,10.2,3.0],'rest',[-.1,1,0],[-.45,.05,1],[1,-.9,0]),Hr([-2.9,8,.9],'rest',[1,0,0],[-.1,-1,.1]),[F(.95,0),F(-.95,0)],{eye:[.72,.72],gaze:[0,-.4],mc:.9,brow:[.06,0,.06,0]});
const B_froz={...B_walk,bend:[-.10,0,0],head:[-.22,-.15,0],R:Hr([-2.8,10.5,2.4],'open',[0,0,1],[-.2,1,.2]),face:{...N0,eye:[1.15,1.15],gaze:[-.15,.25],brow:[.24,.3,.24,.3],mw:.30,mo:.26,mc:-.3}};
const SFb=[F(2.1,5.9,{rx:-.9,ry:.3,k:[.35,1,.4]}),F(-2.0,6.2,{rx:-1.0,ry:-.3,k:[-.35,1,.3]})];
const B_sit=P_([0,1.45,0],[-.10,0,0],[.12,0,0],[-.06,-.55,.04],H([2.6,6.0,4.0],'rest',[-.3,1,0],[-.35,.1,1],[1,-.8,0]),Hr([-2.9,5.9,3.7],'open',[.2,.3,1],[-.5,1,.2],[-1,-.8,0]),SFb,{eye:[1.08,1.08],gaze:[-.18,.10],brow:[.20,.12,.24,.12],mw:.30,mo:.26,mc:.4});
const B_plate={...B_sit,head:[.30,.22,0],R:Hr([-3.0,3.4,3.0],'rest',[0,-1,0],[-.3,-.3,1]),face:{...N0,eye:[.95,.95],gaze:[.15,-.4],brow:[.1,.3,.2,.1],mw:.28,mo:.05,mc:-.5}};
const B_take={...B_sit,head:[.02,-.50,.02],R:Hr([-3.9,6.0,3.3],'open',[.2,1,.2],[-.55,.15,.8],[-1,-.8,0]),face:{...N0,eye:[1,1],gaze:[-.2,-.2],brow:[.22,.2,.22,.2],mw:.30,mo:.08,mc:.8}};
const B_laugh={...B_sit,bend:[-.02,0,0],head:[-.16,-.38,.08],R:Hr([-2.4,7.2,3.7],'grip',[.6,.3,.2],[.1,1,.2],[-1,-.8,0]),face:{...N0,eye:[.55,.55],sq:.42,brow:[.16,.14,.16,.14],mw:.46,mo:.38,mc:1.3}};
const B_st=P_([0,4.55,0],[-.04,0,0],[.10,.06,0],[-.03,-.32,.10],H([1.9,7.0,4.0],'rest',[-.1,1,0],[-.5,.05,1],[1,-.8,0]),Hr([-2.3,8.6,3.7],'grip',[.6,.1,.4],[.3,.7,.5],[-1,-.8,0]),[F(1.5,4.9,{ry:.25,k:[.2,1,.6]}),F(-1.5,4.6,{k:[-.2,1,.6]})],{eye:[.66,.66],sq:.42,gaze:[-.2,.1],brow:[.16,.14,.16,.14],mw:.42,mo:.30,mc:1.3});
const B_dip={...B_st,bend:[.20,0,0],head:[.24,.12,0],R:Hr([.3,8.0,5.2],'grip',[.6,.1,.4],[.55,-.55,.4],[-1,-.8,0]),face:{...N0,eye:[.8,.8],gaze:[.1,-.4],mc:.9,mo:.02}};
const B_eat={...B_st,head:[.02,0,0],R:Hr([-1.5,8.9,3.9],'grip',[.6,.1,-.4],[.35,.75,-.35],[-1,-.6,0]),face:{...N0,eye:[.6,.6],sq:.3,mc:.3,mw:.32,mo:.28}};
const B_chew={...B_st,face:{...B_st.face,mo:.0,mc:1.4}};
const A_peek=P_([0,8.8,0],[0,0,-.10],[.06,-.20,0],[.02,-.30,-.16],H([1.0,10.3,2.6],'rest',[-.6,.2,-.6],[-.7,.3,.3]),Hr([-2.7,11.6,1.8],'rest',[0,0,-1],[-.2,1,.1]),[F(1,.2),F(-.8,-.2)],{eye:[1,1],gaze:[-.35,-.05],brow:[.14,.18,.14,.18],mo:.02,mc:.1});
const A_shy=P_([0,8.85,0],[0,0,0],[.10,0,0],[.08,0,0],H([1.0,10.3,2.6],'rest',[-.6,.2,-.6],[-.7,.3,.3]),Hr([-1.1,10.0,2.6],'rest',[.6,.2,-.6],[.7,.3,.3]),[F(.85,0),F(-.85,0)],{eye:[.9,.9],gaze:[-.1,.05],brow:[.12,.3,.12,.3],mc:.3});
const A_hold={...A_shy,bend:[.04,0,0],head:[.18,-.05,0],L:H([1.2,10.4,3.0],'rest',[-.1,1,0],[-.45,.05,1],[1,-.9,0]),R:Hr([-1.9,10.0,2.6],'rest',[.6,.3,0],[.5,.5,.6]),face:{...N0,eye:[.9,.9],gaze:[.1,-.35],brow:[.14,.1,.14,.1],mc:.7}};
const A_bite={...A_hold,head:[.06,0,0],R:Hr([-.8,13.4,2.4],'grip',[.6,.1,-.4],[.35,.75,-.35],[-1,-.6,0]),face:{...N0,eye:[.6,.6],mw:.3,mo:.28,mc:.2}};
const A_yum={...A_hold,head:[-.08,.08,.06],R:Hr([-2.2,11.2,3.0],'grip',[.6,.1,-.4],[-.1,1,.2],[-1,-.6,0]),face:{...N0,eye:[.55,.55],sq:.42,brow:[.18,.1,.18,.1],mw:.48,mo:.16,mc:1.4}};
const pk=K=>t=>{if(t<=K[0][0])return K[0][1];for(let i=0;i<K.length-1;i++)if(t<K[i+1][0])return mx(K[i][1],K[i+1][1],ss(K[i][0],K[i+1][0],t));return K[K.length-1][1]};
const AK=pk([[20.6,A_daze],[21.2,A_daze],[21.7,A_sit],[22.0,A_sit],[22.35,A_sniff],[22.75,A_sniff],[22.95,A_yuck],[23.9,A_yuck],[24.15,A_sit],[24.6,A_grab],[25.15,A_grab],[25.4,A_run],[60,A_run]]);
const BK=pk([[27,B_walk],[31.45,B_walk],[31.7,B_froz],[32.4,B_froz]]),BS=pk([[38.2,B_sit],[39.0,B_sit],[39.35,B_plate],[40.1,B_plate],[40.5,B_sit],[41.7,B_sit],[42.3,B_take],[42.95,B_take],[43.4,B_laugh],[46,B_laugh]]);
const BE=pk([[46,B_st],[46.6,B_dip],[46.9,B_dip],[47.3,B_eat],[47.5,B_eat],[47.9,B_chew],[49.4,B_st],[50.6,B_dip],[50.9,B_dip],[51.3,B_eat],[51.5,B_eat],[51.9,B_chew],[55,B_st],[60,B_st]]);
const AE=pk([[46,A_peek],[50.7,A_peek],[51.1,A_shy],[53.6,A_shy],[54.0,{...A_shy,L:H([1.9,11.6,3.8],'rest',[-.1,1,0],[.1,.2,1],[1,-.9,0])}],[54.25,{...A_shy,L:H([1.9,11.6,3.8],'rest',[-.1,1,0],[.1,.2,1],[1,-.9,0])}],[54.9,A_hold],[55.5,A_bite],[55.7,A_bite],[56.2,A_yum],[60,A_yum]]);
export function init(W,H_){const P=pipeline360(W,H_,{NR:.3,FAR:200}),sc=new THREE.Scene();sc.background=C('#201a18');const R_=restaurant();sc.add(R_.g);
 const hemi=new THREE.HemisphereLight(C('#fff2e2'),C('#9a7860'),.95),am=new THREE.AmbientLight(C('#ffeeda'),.10),sun=new THREE.DirectionalLight(C('#ffe6c6'),2.0);sun.position.set(12,44,16);sun.target.position.set(-2,0,-16);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:110});sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;sun.shadow.radius=4;sc.add(hemi,am,sun,sun.target);
 R_.big.traverse(o=>{if(o.isMesh&&o.geometry.type=='PlaneGeometry')o.castShadow=false});
 for(const [x,y,z,c,i] of[[19.8,19,-12,'#ffc07a',130],[2,27,-18,'#ffe2bc',170],[-16,26,-10,'#ffdcaa',90],[0,24,20,'#ffd0a0',170]]){const l=new THREE.PointLight(C(c),i,60,1.6);l.position.set(x,y,z);sc.add(l)}
 const TG=new THREE.PointLight(C('#ffc870'),0,34,1.5);sc.add(TG);
 const TR=tree(),A=man('A'),B=man('B');sc.add(TR.g,A.g,B.g);
 const ph=phone(),p1=plate(1.7),p2=plate(1.7),ck=cake(1.9,PI*1.62,.5),ckP=plate(2.5),sl=cake(1.7,.72,-.36),sl2=cake(1.7,.72,-.36),sl3=cake(1.7,.72,-.36),fk=fork(),fk2=fork(),shoe=new THREE.Group(),gift=new THREE.Group();add(shoe,A.shoeGeo,mat({roughness:.5}));add(gift,TR.ballGeo,TR.gold);gift.scale.setScalar(.6);ck.add(ckP);ckP.position.y=-.12;add(ck,paint(new THREE.LatheGeometry([[.01,-.1],[.3,-.12],[.28,-1.9],[.5,-2.5],[1.3,-2.9]].map(a=>new THREE.Vector2(...a)),32),C('#f6f4ee')),mat({roughness:.2,side:THREE.DoubleSide}));const PR=[ph,p1,p2,ck,sl,sl2,sl3,fk,fk2,shoe,gift];sc.add(...PR);
 const FN=300,NN=80,fl=new THREE.InstancedMesh(paint(new THREE.CircleGeometry(.07,5),C('#fff')),basic({side:THREE.DoubleSide}),FN),fn=new THREE.InstancedMesh(paint(new THREE.ConeGeometry(.05,.9,4),C('#fff')),mat({}),NN);for(const o of[fl,fn]){o.frustumCulled=false;o.setColorAt(0,C('#fff'));sc.add(o)}
 prepare(sc,[R_.big]);P.G.bloom.value=.3;P.G.sat.value=.98;
 for(const o of[TR.g,A.g,B.g])o.visible=false;const pm=new THREE.PMREMGenerator(P.rd);sc.environment=pm.fromScene(sc,0,.3,200,{position:V(0,12,-10)}).texture;sc.environmentIntensity=.6;
 const loc=(g,v)=>{g.updateMatrixWorld(true);return g.worldToLocal(v.clone()).toArray()},m4=new THREE.Matrix4(),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),Y=V(0,1,0),rs=i=>{const s=sin(i*127.1+3)*43758.5453;return s-Math.floor(s)};
 const root=(g,x,y,z,r=0,s=1)=>{g.visible=true;g.position.set(x,y,z);g.quaternion.setFromAxisAngle(Y,r);g.scale.setScalar(s);g.updateMatrixWorld(true)};
 const palm=(M,i,up=.35,fw=.75)=>{const h=M.hs[i].o;h.updateWorldMatrix(true,false);return V(0,-fw,up).applyMatrix4(h.matrixWorld)};
 // 嘴裡的位置: 深度 d, 大小 s
 const mouthM=(d)=>{const m=TR.mouth();TR.g.updateMatrixWorld(true);return{p:m.p.clone().add(V(0,-1.0,-d).applyQuaternion(m.q)).applyMatrix4(TR.g.matrixWorld),q:TR.g.quaternion.clone().multiply(m.q).multiply(q2.setFromEuler(new THREE.Euler(-PI/2+.10,0,0)))}};
 // 噴出的亮粉與松針: 拋物線, 落地後慢慢消失
 const EVS=[[EV.spitA,1,7],[EV.spitB,.45,7.5]],mo0={};
 const spray=(t,mw)=>{let e=null;for(const v of EVS)if(t>=v[0]&&t<v[0]+v[2])e=v;fl.visible=fn.visible=!!e;if(!e)return;const u=t-e[0],O=mo0[e[0]],D=O.d,out=(i,o)=>{const v=(13+15*rs(i))*(e[1]<1?.75:1),a=(rs(i+1)-.5)*1.5,b=(rs(i+2)-.25)*.9,dl=.16*rs(i+10),w=Math.max(0,u-dl),dr=1-Math.exp(-w*1.5),d=D.clone().applyAxisAngle(Y,a);o.copy(O.p).addScaledVector(d,v*dr/1.5).add(V(0,v*b*dr/1.5-7.5*w*w*.5*(1+.5*rs(i+3)),0));const fy=.05+.02*rs(i);if(o.y<fy)o.y=fy;return o.y<=fy+1e-4},p=V(),end=1-ss(e[2]-2,e[2]-.1,u);
  for(const [o,n,f] of[[fl,FN,0],[fn,NN,1]]){const m=Math.floor(n*e[1]);o.count=m;for(let i=0;i<m;i++){const g=out(i+f*500,p),w=g?0:u*(3+5*rs(i+11));q.set(rs(i+4)-.5,rs(i+5)-.5,rs(i+6)-.5,rs(i+7)-.5).normalize();if(g)q.setFromEuler(new THREE.Euler(f?PI/2:-PI/2,rs(i)*6,0,'YXZ'));else q.multiply(q2.setFromAxisAngle(V(rs(i)-.5,rs(i+1)-.5,.3).normalize(),w));const s=(.7+.8*rs(i+9))*end*cl(u*12);o.setMatrixAt(i,m4.compose(p,q,V(s,s,s)));o.setColorAt(i,f?C('#1f7a4a'):C(['#ffd24a','#ffe9a8','#f4f6ff','#ff6a6a','#8ad8ff'][i%5]).multiplyScalar(.5+2.5*rs(i+8)**3))}o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true}};
 // 樹
 const TBL=[3.05,3.6,5.2,9.6,10.9,15.4,17.5,23,25.8,29.3,31.6,39.0,40.5,41.9,48.7,51.5,53.2],legS=steps(TP,.44,8,44.5);
 const treeAt=t=>{const p=at(TP,t);root(TR.g,p.x,0,p.z,p.r);const k={...TK(t)};let lift=k.lift,roll=k.roll,pitch=k.pitch,sy=k.sy,twist=k.twist,mo=k.mo,mc=k.mc,mw=k.mw;
  // 走路搖晃
  const w=feet(legS,t,.34,(u)=>at(TP,u),[2.5,.25],1.5);roll+=w.sway*.085*w.go;lift+=w.go*.35*Math.abs(w.sway);twist+=w.go*.05*w.sway;
  // 起身前抖一抖, 肚子咕嚕, 咀嚼, 乾嘔, 美味的搖擺
  twist+=.22*sin(t*34)*pulse(t,5.95,6.6);roll+=.03*sin(t*41)*pulse(t,5.95,6.6);for(const g of EV.rumble){const u=pulse(t,g,g+1.25,.2);k.belly+=u*(.07+.05*sin(t*38));twist+=u*.02*sin(t*29)}
  const ch=Math.max(pulse(t,16.8,18.4),pulse(t,34.55,35.7),pulse(t,47.5,48.7));if(ch){const c=sin(t*15);mo+=ch*.28*(.5+.5*c);mw+=ch*.3*c;sy+=ch*.014*c;roll+=ch*.03*sin(t*7.5)}
  const gg=pulse(t,18.9,19.95);twist+=gg*.05*sin(t*30);const jy=pulse(t,36.1,37.25,.25);roll+=jy*.13*sin((t-36.1)*11);lift+=jy*.5*Math.abs(sin((t-36.1)*11));
  const sn=pulse(t,14.5,16.4,.3)+pulse(t,33,34.1,.25);roll+=sn*.05*sin(t*11);twist+=sn*.05*sin(t*8.3);
  const bl=blink(t,TBL),legs=w.f.map((f,i)=>({p:loc(TR.g,f.p),rx:f.lift*-.35,ry:f.r-p.r+(i?.25:-.25)})),grow=ss(6.3,6.9,t);
  const arm=(a,i)=>({p:a.map((v,j)=>v+[.25*sin(t*2.1+i*2),.3*sin(t*1.7+i),.2*sin(t*1.3)][j]*grow+(j==2?w.go*1.4*w.sway*(i?-1:1):0)),sp:k.sp[i],up:[0,i?1:.6,i?.3:1]});
  // 起步時左手扶著樓梯扶手
  let L=arm(k.L,0),R=arm(k.R,1);const hr=pulse(t,7.0,9.5,.5);if(hr){const h=loc(TR.g,V(-10.0,11.1,-17.4));L.p=mx(L.p,h,hr)}
  if(t>21.9&&t<23.7)R.p=[R.p[0]+1.6*sin(t*13)*pulse(t,21.9,23.7),R.p[1],R.p[2]];if(t>28.5&&t<30)R.p=[R.p[0]+1.1*sin(t*5),R.p[1]+1*Math.cos(t*5),R.p[2]];
  TR.pose({...k,lift,roll,pitch:pitch+.012*sin(t*1.6),sy:sy+.006*sin(t*1.9),twist,mo,mc,mw,open:k.o.map(o=>o*(1-bl)),legs:t>6.45?legs:null,arms:t>6.3?[L,R]:null,stand:.4,cream:t>=EV.yum&&t<46?1:0,hide:t>41.35?GB:null},t);
  const d=V(0,0,1).applyQuaternion(TR.g.quaternion);TG.position.copy(TR.g.position).addScaledVector(d,9).setY(13);TG.intensity=55*cl(k.glow-.9,0,1.3)};
 const GB=TR.balls.find(b=>b.h==10.9);
 for(const e of EVS){treeAt(e[0]+.05);const m=mouthM(-1);const d=V(0,0,1).applyQuaternion(TR.g.quaternion);mo0[e[0]]={p:m.p.clone(),d}}
 // 把人從 {root 位置, 方向, 姿勢} 兩種狀態之間插值
 const setMan=(M,a,b,k,s,t,arc=0)=>{M.g.visible=true;M.g.position.copy(a.p).lerp(b.p,k);M.g.position.y+=arc*4*k*(1-k);M.g.quaternion.copy(a.q).slerp(b.q,k);M.g.scale.setScalar(s);M.pose(mx(a.o,b.o,k),t);M.g.updateMatrixWorld(true)};
 const st=(x,z,r,o,y=0)=>({p:V(x,y,z),q:new THREE.Quaternion().setFromAxisAngle(Y,r),o}),life=(o,t,B_,ph)=>{const b=blink(t,B_);return{...o,face:{...o.face,eye:o.face.eye.map(e=>e*(1-b))},bend:[o.bend[0]+.012*sin(t*1.8+ph),o.bend[1],o.bend[2]]}};
 const stA=steps(AP,.17,25.15,28.2),stB=steps(BP,.43,27,31.5),stE=steps(AP2,.40,50.7,57),ABL=[1.2,4.4,6.8,9.9,12.3,21.4,23.95,48.5,50.1,52.3,54.6,57.4],BBL=[28.4,30.3,31.4,38.9,40.3,41.9,48.4,50.1,53.0,54.6,56.9];
 // 走路時的腳與骨盆
 const walk=(M,o,S,t,PT,D,wd,hi,bob)=>{const w=feet(S,t,D,u=>at(PT,u),[wd,0],hi),g=M.g;const f=w.f.map((f,i)=>({p:loc(g,f.p),rx:f.lift*-.2+f.toe*.6,ry:f.r-at(PT,t).r+(i?-.15:.15),rz:0,k:[i?-.2:.2,0,1]}));const e=w.go;return{...o,pel:[o.pel[0]+.18*w.sway*e,o.pel[1]-.25*e+bob*Math.abs(w.sway)*e,o.pel[2]],f:o.f.map((z,i)=>e>0||w.any?{...z,...f[i]}:z)}};
 const shoeFly=t=>{const u=cl((t-14.75)/.62),a=V(6.5,17.5,-12.5),b=V(9.2,.55,-9.6);shoe.visible=true;shoe.position.copy(a).lerp(b,u);shoe.position.y+=5*u*(1-u)*4*.5;const e=1-u;shoe.rotation.set(.2+9*e,2.3+4*e,1.35+6*e);const v=cl((t-15.37)/.3);if(v>0&&v<1)shoe.position.y+=.9*4*v*(1-v)};
 const frame=t=>{T.value=t;for(const o of[...PR,A.g,B.g,fl,fn])o.visible=false;let yw=0;
  const dr=pulse(t,25.9,28.6,.5);R_.door.rotation.y=1.35*dr;
  if(t<46){treeAt(t);spray(t);
   // ---- 客人 A ----
   if(t<EV.gulpA){const o=life(A_phone,t,ABL,0);o.L={...o.L,h:[.55,11.2+.05*sin(t*1.8),3]};o.pel=[.1+.22*ss(4,5,t)-.3*ss(8.5,9.5,t),8.85,0];o.head=[.42-.05*sin(t*.9),.05+.05*sin(t*.5),.04*sin(t*.7)];root(A.g,9.5,0,-17,-.75);A.pose(o,t);ph.visible=true;ph.position.copy(palm(A,0,.42,.8)).add(V(0,.35,0));ph.quaternion.setFromEuler(new THREE.Euler(-.75,-.75+PI,0,'YXZ'))}
   else if(t<16.72){const sk=ss(16.15,16.7,t),k=ss(EV.gulpA,EV.gulpA+.26,t),m=mouthM(-.2+7*sk),kk=kick(t);kk.f[1].bare=t>14.75;setMan(A,st(9.5,-17,-.75,A_phone),{...m,o:kk},k,1-.62*sk,t,1.5);const u=(t-EV.gulpA)/.7;if(u<1){ph.visible=true;ph.position.set(8.2+1.5*u,12+6*u-17*u*u+.1,-15+3*u);ph.rotation.set(8*u,3*u,2)}}
   else if(t>=EV.spitA&&t<28.2){const u=t-EV.spitA,k=cl(u/.48),sv=ss(0,1,cl((u-.48)/.8))*.0+1-(1-cl((u-.48)/.75))**2;const x=mix(3.0,5.2,u<.48?0:sv),z=mix(-14.6,-12.2,u<.48?0:sv);
    if(u<.48){const m=mo0[EV.spitA],kk=kick(t);setMan(A,{p:m.p,q:mouthM(0).q,o:{...kk,goo:1}},st(x,z,-.1,{...A_daze,goo:1}),k,mix(.4,1,ss(0,.16,u)),t,2.4)}
    else{const mv=ss(24.25,24.95,t);const p=t<24.95?{x:mix(x,7.6,mv),z:mix(z,-12.4,mv),r:mix(-.1-.2*sv,.55,mv)}:at(AP,t);root(A.g,p.x,0,p.z,p.r);let o=life({...AK(t),goo:1},t,ABL,0);
     if(t>23&&t<23.95){const s=sin(t*36)*pulse(t,23,23.95);o.L={...o.L,h:[o.L.h[0]+.5*s,o.L.h[1]+.35*s,o.L.h[2]]};o.R={...o.R,h:[o.R.h[0]-.5*s,o.R.h[1]-.35*s,o.R.h[2]]}}
     if(t>24.95){o=walk(A,o,stA,t,AP,.24,.8,2.2,.5);const f=sin(t*19)*ss(25.3,25.6,t);o.L={...o.L,h:[3.2+.5*f,14.6+.5*Math.cos(t*19),1.2]};o.R={...o.R,h:o.R.h.map((v,i)=>v+[-.5*f,.4*f,0][i])}}
     o.f=o.f.map((z,i)=>({...z,bare:i==1}));A.pose(o,t)}}
   if(t>=14.75&&t<28.2){if(t<25.0)shoeFly(t);else{shoe.visible=true;shoe.position.copy(palm(A,1,.4,.9));shoe.quaternion.copy(A.g.quaternion).multiply(q.setFromEuler(new THREE.Euler(.3,0,.5)));const k=ss(25,25.15,t);if(k<1){const p=shoe.position.clone();shoeFly(25);shoe.position.lerp(p,k)}}}
   // ---- 客人 B ----
   const cakeOn=(o,r)=>{p1.visible=true;p1.position.copy(palm(B,0,.62,1.5));p1.rotation.set(r,0,-.03*(r?1:0));if(o){sl.visible=true;sl.position.copy(p1.position).add(V(-.1,.12,-.8));sl.rotation.set(0,.4,0)}};
   if(t<EV.gulpB){const p=at(BP,t);root(B.g,p.x,0,p.z,p.r);let o=life(BK(t),t,BBL,2);o=walk(B,o,stB,t,BP,.36,.95,.75,.12);if(t>31.75){const s=.05*sin(t*40);o.head=[o.head[0],o.head[1]+s*.4,o.head[2]]}B.pose(o,t);cakeOn(true,0)}
   else if(t>=EV.gulpB&&t<34.45){const sk=ss(33.9,34.42,t),k=ss(EV.gulpB,EV.gulpB+.26,t),m=mouthM(-.2+7*sk),p=at(BP,EV.gulpB);setMan(B,st(p.x,p.z,p.r,B_froz),{...m,o:kick(t*.95)},k,1-.66*sk,t,1.5);if(t<EV.gulpB+.18)cakeOn(true,0)}
   else if(t>=EV.spitB){const u=t-EV.spitB,k=cl(u/.7),sv=1-(1-cl((u-.7)/.5))**2;if(u<.7){const m=mo0[EV.spitB];setMan(B,{p:m.p,q:mouthM(0).q,o:{...kick(t),goo:1,noSlime:true}},st(6.9,-13.5,-.45,{...B_sit,goo:1,noSlime:true}),k,mix(.4,1,ss(0,.2,u)),t,2.2)}
    else{root(B.g,mix(6.9,7.6,sv),0,mix(-13.5,-12.8,sv),mix(-.45,-.62,sv));const o=life({...BS(t),goo:1,noSlime:true},t,BBL,2);if(t>43.3){const s=sin(t*17)*pulse(t,43.3,45.6,.3);o.bend=[o.bend[0]+.025*s,o.bend[1],o.bend[2]];o.pel=[0,1.45+.06*Math.abs(s),0]}B.pose(o,t)}
    if(u>.12)cakeOn(false,.10)}
   // 賠禮的金色吊球
   if(t>41.35){gift.visible=true;const a=TR.lastHand?.()||null;const h=TK(t).R,w=V(h[0],h[1],h[2]).applyMatrix4(TR.g.matrixWorld).add(V(0,1.1,0)),b=palm(B,1,.62,.95),k=ss(42.75,43.0,t);gift.position.copy(w).lerp(b,k)}
  }else{yw=.56;const k={...TE(t)};root(TR.g,-18.6,0,-15.6,.62);const ch=pulse(t,47.5,48.7),c=sin(t*13),hp=ss(56,57,t)*sin(t*3.2);
   const give=V(-7.7,16.0,-16.2).lerp(V(-7.0,12.9,-15.2),ss(53.0,54.0,t)),gv=ss(49.4,50.2,t),res=V(-10.4,16.6,-19.0),pl_=res.clone().lerp(give,gv),back=ss(54.35,55.3,t),hand=pl_.clone().add(V(-.7,-.6,-.4)).lerp(V(-10.2,16.4,-18.6),back);
   // 左手把蛋糕送進嘴裡
   const eat=ss(46.3,47.2,t),hL=V(-22.2,9.6,-9.6),m0=(TR.pose({...k,open:[1,1],legs:null,arms:null},t),TR.mouth()),mw=m0.p.clone().add(V(-.4,-.5,2.6).applyQuaternion(m0.q)).applyMatrix4(TR.g.matrixWorld),lh=hL.clone().lerp(mw,eat*(1-ss(47.5,48.4,t)));const bl=blink(t,TBL);
   TR.pose({...k,mo:k.mo+ch*.2*(.5+.5*c),mw:k.mw+ch*.25*c,roll:k.roll+.06*hp+.015*sin(t*1.4),pitch:k.pitch+.015*sin(t*1.7),open:k.o.map(o=>o*(1-bl)),legs:[0,1].map(i=>({p:[i?2.7:-2.7,0,i?7:6.8],rx:-.25-.16*Math.max(0,sin(t*3.2*2+i*PI))*ss(48,49,t),ry:i?.3:-.25})),arms:[{p:loc(TR.g,lh),sp:.7,up:[0,0,1]},{p:loc(TR.g,hand),sp:.8,up:[0,0,1],b:[0,2.6,-.5]}],stand:.4,cream:1},t);TG.position.set(-11,13,-6);TG.intensity=26+20*cl(k.glow-1.2);
   if(t<47.42){sl3.visible=true;sl3.position.copy(lh).add(V(.1,.5,-.3));sl3.rotation.set(0,1.3,0)}
   root(B.g,-11.9,0,-15.6,.50);const o=life(BE(t),t,BBL,2);o.bend=[o.bend[0],o.bend[1]+.03*hp,o.bend[2]];B.pose(o,t);p1.visible=sl.visible=true;p1.position.copy(palm(B,0,.42,1.4));p1.rotation.set(0,0,0);sl.position.copy(p1.position).add(V(-.8,.12,-.1));sl.rotation.set(0,1.45,0);
   // 叉子從拳頭伸出: 平時朝上, 叉蛋糕時朝盤子, 送進嘴時朝嘴巴
   const fork_=(M,f,D_,E_,c)=>{f.visible=true;const p=palm(M,1,.30,.62);M.hd.updateWorldMatrix(true,false);const mo=V(0,.05,1.45).applyMatrix4(M.hd.matrixWorld),n=(w,a)=>w.sub(p).normalize().multiplyScalar(a),pu=L=>Math.max(0,...L.map(([a,b])=>pulse(t,a,b,.28))),e=pu(E_),k=pu(D_),d=V(.1,1,.35).applyQuaternion(M.g.quaternion).normalize().multiplyScalar(Math.max(.02,1-e-k)).add(n(mo,e)).add(n(c.clone().add(V(0,.9,0)),k)).normalize();f.quaternion.setFromUnitVectors(Y,d);f.scale.setScalar(1.25);f.position.copy(p).addScaledVector(d,.45)};fork_(B,fk,[[46.2,47.1],[50.2,51.1]],[[47.0,47.85],[51.0,51.85]],sl.position);
   ck.visible=true;ck.position.set(-13.6,2.9,-8.6);ck.rotation.y=.9;
   R_.door.rotation.y=1.25;const ap=at(AP2,t);root(A.g,ap.x,0,ap.z,ap.r);let a=life(AE(t),t,ABL,0);a.goo=1;a=walk(A,a,stE,t,AP2,.34,.85,.8,.12);if(t>49.9&&t<50.7)a.head=[a.head[0],a.head[1]+.0,a.head[2]];A.pose(a,t);
   p2.visible=sl2.visible=true;const on=ss(54.25,54.45,t);p2.position.copy(pl_).lerp(palm(A,0,.42,1.4),on);p2.rotation.set(0,0,0);sl2.position.copy(p2.position).add(V(-.8,.12,-.1));sl2.rotation.set(0,1.45,0);if(t>54.7)fork_(A,fk2,[[54.6,55.2]],[[55.2,55.95]],sl2.position)}
  P.G.fade.value=ss(.2,1.3,t)*(1-ss(45.1,45.85,t)*(1-ss(46.1,46.9,t)))*(1-ss(58.2,59.6,t));
  P.render(sc,V(0,11.5,0),V(-sin(yw),11.5,-Math.cos(yw)),.64,{aoR:1.3})};
 return{cv:P.rd.domElement,frame,TR,A,B}}
