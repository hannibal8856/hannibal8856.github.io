import * as THREE from 'three';
import {mergeGeometries} from './node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
import {makeCrew} from './crew.js';
// 寬高相同 = 360 度立體輸出
const QS=new URLSearchParams(location.search),X=QS.get('w')===QS.get('h')&&!QS.get('flat'),P3=X?await import('./pipe360.js'):null,TM=X?(await import('./node_modules/three/examples/jsm/modifiers/TessellateModifier.js')).TessellateModifier:null;
// scene7 = 高空空戰: 換掉飛行路徑, 加上 dogfight.js 的內容
const FM=QS.get('p')==='scene7'?await import('./dogfight.js'):null,Y7=3400;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h),PI=Math.PI,D2=PI/180;
let seed=5;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},RR=(a,b)=>a+(b-a)*R();
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const key=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0])return mix(k[i-1][1],k[i][1],ss(k[i-1][0],k[i][0],t));return k[k.length-1][1]};
const DUR=FM?FM.DUR:300,DECK=19,EYE=DECK+2.46,LA=65;
// ---- 飛行路徑: 1/60 秒積分 ----
const spd=t=>FM?FM.path.spd(t):t<LA?0:t<LA+2.5?30*(t-LA):key(t,[[67.5,75],[95,125],[125,165],[185,190],[270,235],[300,240]]);
const gam=t=>FM?FM.path.gam(t):key(t,[[67.5,0],[68.6,-1.3],[70.2,-.4],[74,5.5],[84,6.5],[112,6.0],[126,9.5],[172,9.6],[186,8.5],[205,3.8],[224,2.8],[243,0],[300,0]])*D2;
const pit=t=>FM?gam(t)+FM.path.aoa(t):gam(t)+key(t,[[65,0],[66,-.6],[67.5,.5],[70,6.5],[80,5.5],[110,3],[300,2.2]])*D2;
const rol=t=>FM?FM.path.rol(t):key(t,[[76,0],[82,5],[90,0],[128,0],[134,-2.5],[141,2],[150,-2],[160,1.5],[170,0],[212,0],[221,19],[243,19],[253,0],[300,0]])*D2;
const HZ=60,TB=[];{let x=0,y=FM?Y7:EYE,z=0,h=0,fl=0;for(let i=0;i<=DUR*HZ+60;i++){const t=i/HZ,v=spd(t),g=gam(t);TB.push([x,y,z,h,fl]);h+=9.81*Math.tan(rol(t))/Math.max(v,60)*1.75/HZ;x-=Math.sin(h)*Math.cos(g)*v/HZ;z-=Math.cos(h)*Math.cos(g)*v/HZ;y+=Math.sin(g)*v/HZ;fl+=(.004+.55*Math.pow(cl(v/160),1.3))/HZ}}
const st=t=>{const f=cl(t,0,DUR+.5)*HZ,i=Math.floor(f),k=f-i,a=TB[i],b=TB[i+1];return a.map((q,j)=>mix(q,b[j],k))};
const showAlt=y=>FM?9200+(y-Y7):y<2700?y:2700+(y-2700)*(10050-2700)/(TB[272*HZ][1]-2700);
export const info={y:t=>st(t)[1]};
const HTOP=h=>h; const SUN=V(-Math.sin(38*D2)*Math.cos(25*D2),Math.sin(25*D2),-Math.cos(38*D2)*Math.cos(25*D2)).normalize();
const sg=`vec3(${SUN.x.toFixed(5)},${SUN.y.toFixed(5)},${SUN.z.toFixed(5)})`;
const BASE=760;
const up=t=>ss(2150,2850,st(t)[1]);      // 0 陰天, 1 雲上
const U={T:{value:0},cp:{value:V(0,0,0)},up:{value:0},wet:{value:1},flow:{value:0}};
const SKY=`vec3 skyC(vec3 d){float y=max(d.y,0.);float s=max(dot(d,${sg}),0.);vec3 c=mix(vec3(.50,.68,.90),vec3(.030,.16,.55),1.-exp(-y*4.6));c=mix(c,vec3(.012,.07,.33),smoothstep(.35,1.,y));
c+=vec3(1.,.86,.62)*(pow(s,9.)*.09+pow(s,60.)*.45+pow(s,700.)*2.5)+vec3(40.,36.,28.)*smoothstep(.99985,.99994,s);return c;}
const vec3 HAZE=vec3(.43,.47,.51);`;

export function init(W2,H2){const EW=W2/2;
const rd=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});rd.setSize(W2,H2,false);document.body.appendChild(rd.domElement);rd.toneMapping=THREE.NoToneMapping;rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;rd.autoClear=false;
const S=THREE.ShaderChunk;
for(const k of['color_pars_vertex','color_pars_fragment','normal_pars_vertex','normal_pars_fragment','uv_pars_vertex','uv_pars_fragment'])S[k]=S[k].replace(/\bvarying vec/g,'centroid varying vec');
S.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFD;\n#endif';S.fog_vertex='#ifdef USE_FOG\nvFD=length(mvPosition.xyz);\n#endif';S.fog_pars_fragment='#ifdef USE_FOG\nvarying float vFD;uniform vec3 fogColor;uniform float fogNear;\n#endif';
S.fog_fragment='#ifdef USE_FOG\ngl_FragColor.rgb=mix(clamp(gl_FragColor.rgb,0.,20.),fogColor,1.-exp(-vFD*fogNear));\n#endif';
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.ctx=x;return t};
const paint=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=typeof f=='function'?f(p.getX(i),p.getY(i),p.getZ(i)):f;c.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
const bare=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g};
const mrg=L=>mergeGeometries(L.map(bare));
const box=(w,h,d,x,y,z,c,r)=>{const g=new THREE.BoxGeometry(w,h,d);if(r)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)));g.translate(x,y,z);return paint(g,c instanceof THREE.Color||typeof c=='function'?c:C(c))};
const cyl=(a,b,r0,r1,c,n=12)=>{const d=b.clone().sub(a),l=d.length(),g=new THREE.CylinderGeometry(r1,r0,l,n);g.translate(0,l/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(a.x,a.y,a.z);return paint(g,C(c))};
const sph=(r,x,y,z,c,sx=1,sy=1,sz=1)=>{const g=new THREE.SphereGeometry(r,16,12);g.scale(sx,sy,sz);g.translate(x,y,z);return paint(g,C(c))};
const loft=(secs,cf,n=36,capC)=>{const P=[],ix=[];secs.forEach(([z,cx,cy,rx,ry,p=2])=>{for(let i=0;i<=n;i++){const a=i/n*2*PI,s=Math.sin(a),c=Math.cos(a),e=2/p;P.push(cx+rx*Math.sign(s)*Math.pow(Math.abs(s),e),cy+ry*Math.sign(c)*Math.pow(Math.abs(c),e),z)}});
 for(let j=0;j<secs.length-1;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;ix.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();
 {const N=g.attributes.normal;for(let j=0;j<secs.length;j++){const a=j*(n+1),b=a+n,v=V(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}}
 const L=[paint(g,cf)];for(const [j,s] of[[0,-1],[secs.length-1,1]]){const q=[],m=secs[j];for(let i=0;i<n;i++){const a=(j*(n+1)+i)*3,b=a+3;const t=[[m[1],m[2],m[0]],[P[a],P[a+1],P[a+2]],[P[b],P[b+1],P[b+2]]];if(s>0)t.reverse();q.push(...t.flat())}const c=new THREE.BufferGeometry();c.setAttribute('position',new THREE.Float32BufferAttribute(q,3));c.computeVertexNormals();L.push(paint(c,capC||cf))}return mrg(L)};
// 平板翼面: pts [x,z], 厚度沿翼尖變薄
const slab=(pts,y,th,cf,vert)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelSize:.03,bevelThickness:th*.35,bevelSegments:2});g.translate(0,0,-th/2);if(vert)g.rotateY(-PI/2),g.translate(0,0,0);else g.rotateX(PI/2),g.translate(0,y,0);return paint(g,cf)};

// ---- F-14 外型: 依公開三視圖量測, 單位公尺. s = 距機鼻, z = s-9, y 基準在機身中線 ----
const rings=(Rg,cf,capA=1,capB=1,capC)=>{const n=Rg[0].length-1,P=Rg.flat(2),ix=[];for(let j=0;j<Rg.length-1;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;ix.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<Rg.length;j++){const a=j*(n+1),b=a+n,v=V(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}
 const L=[paint(g,cf)];for(const [on,j] of[[capA,0],[capB,Rg.length-1]]){if(!on)continue;const r=Rg[j],c=r.slice(0,n).reduce((a,p)=>[a[0]+p[0]/n,a[1]+p[1]/n,a[2]+p[2]/n],[0,0,0]),q=[];for(let i=0;i<n;i++)q.push(...c,...r[i],...r[i+1]);const k=new THREE.BufferGeometry();k.setAttribute('position',new THREE.Float32BufferAttribute(q,3));k.computeVertexNormals();L.push(paint(k,capC||cf))}return mrg(L)};
// 平滑插值截面 [s, cx, cy, rx, ry, 方度, 斜切]
const body=(K,cf,o={})=>{K=K.map(k=>[...k.slice(0,5),k[5]??2,k[6]??0]);const M=o.m||6,n=o.n||44,Rg=[];const cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);for(let k=0;k<K.length-1;k++)for(let m=0;m<(k==K.length-2?M+1:M);m++){const t=m/M,q=K[k].map((_,i)=>{const b=K[k][i],c=K[k+1][i],a=(K[k-1]||K[k])[i],d=(K[k+2]||K[k+1])[i];const v=cr(a,b,c,d,t);return i==0?mix(b,c,t):cl(v,Math.min(b,c)-.03,Math.max(b,c)+.03)});const [s,cx,cy,rx,ry,p=2,rk=0]=q,r=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,S=Math.sin(a),Cc=Math.cos(a),e=2/p;const y=Math.sign(Cc)*Math.pow(Math.abs(Cc),e)*Math.max(ry,.004);r.push([cx+Math.sign(S)*Math.pow(Math.abs(S),e)*Math.max(rx,.004),cy+y,s-9-rk*y])}Rg.push(r)}return rings(Rg,cf,o.a??1,o.b??1,o.cap)};
// 翼面: 真實翼型截面 [翼展位置, 前緣, 後緣, 高度, 厚度]
const foil=(K,cf,map)=>{const n=30;return rings(K.map(([x,le,te,y,th])=>{const r=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,u=(1-Math.cos(a))/2,k=5*th*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1036*u**4)*(Math.sin(a)>=0?1:-1);r.push(map(x,y+k,mix(le,te,u)-9))}return r}),cf)};
const GT=C('#8a9298'),GB=C('#9ba2a5');let JR=false; // 僚機: 海盜旗中隊 (VF-84, 1970 年代末) 淺色機身
const JT=C('#c9cdcb'),JB=C('#e4e4de'),skin=(x,y,z)=>JR?JT.clone().lerp(JB,ss(.12,-.3,y)):GT.clone().lerp(GB,ss(.12,-.3,y));
const planeMat=()=>{const m=new THREE.MeshPhongMaterial({vertexColors:true,shininess:34,specular:0x3a4146,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;'+NZ).replace('#include <color_fragment>',`#include <color_fragment>
 {float w=max(max(fwidth(vOP.z),fwidth(vOP.x)),fwidth(vOP.y));float ft=smoothstep(.09,.012,w);vec3 q=abs(fract(vec3(vOP.x/.86+.5,vOP.y/.62,vOP.z/1.18))-.5);float ln=max(smoothstep(.012+w*.5,.004,abs(q.z-.5)*1.18),smoothstep(.010+w*.5,.003,abs(q.x-.5)*.86)*step(.35,h2(vec2(floor(vOP.z/1.18),floor(vOP.x/.86)))));diffuseColor.rgb*=1.-.30*ln*ft;
 float st=fb(vec2(vOP.x*2.6+vOP.y*2.,vOP.z*.55)),s2=fb(vec2(vOP.x*9.+vOP.y*7.,vOP.z*2.2));diffuseColor.rgb*=.84+.22*st+.12*s2;}`)};m.customProgramCacheKey=()=>'plane';return m};
// 海盜旗中隊塗裝: 依 1979 年公開照片自行重畫 (垂尾 s 14.6~19.4, h 0~3.6; 機身側面 s 1.5~16.5, y -1~1). d=1 機鼻在左, d=-1 機鼻在右 (字才不會反)
const livery=()=>{const K='#0b0b0d',YL='#f2b01e',WH='#f1efe6';const cv=(w,h,s0,s1,y0,y1,d,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),X=s=>{const u=(s-s0)/(s1-s0)*w;return d>0?u:w-u},Y=y=>(y1-y)/(y1-y0)*h,k=w/(s1-s0);const poly=(c,...p)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](X(a),Y(b)));x.closePath();x.fill()};f(x,X,Y,k,poly);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 const fin=d=>cv(1024,768,14.6,19.4,0,3.6,d,(x,X,Y,k,poly)=>{x.fillStyle=K;x.fillRect(0,0,1024,768);const le=h=>h<.62?14.9+(h-.18)*1.02:15.35+(h-.62)*1.027;
  poly(WH,[le(0)-.6,0],[le(.0)+.22,0],[le(2.95)+.30,2.95],[le(2.95)-.6,2.95]);poly(YL,[14.6,3.6],[19.4,3.6],[19.4,2.90],[le(2.9)-.3,2.90]);
  // 骷髏與交叉骨
  const cx=X(17.75),cy=Y(1.86),u=k*.44;x.save();x.translate(cx,cy);x.fillStyle=WH;x.strokeStyle=WH;x.lineCap='round';for(const s of[-1,1]){x.lineWidth=u*.24;x.beginPath();x.moveTo(-u*1.15*s,u*.95);x.lineTo(u*1.15*s,u*1.75);x.stroke();for(const e of[-1,1])for(const q of[-1,1]){x.beginPath();x.arc(e*s*u*1.2+q*u*.05,(e<0?u*.95:u*1.75)+q*u*.15,u*.19,0,7);x.fill()}}
  x.strokeStyle=K;x.lineWidth=u*.10;x.beginPath();x.ellipse(0,-u*.12,u*.86,u*.84,0,0,7);x.fill();x.beginPath();x.roundRect(-u*.46,u*.38,u*.92,u*.66,u*.2);x.fill();
  x.fillStyle=K;for(const s of[-1,1]){x.beginPath();x.ellipse(s*u*.36,u*.05,u*.235,u*.20,s*.25,0,7);x.fill()}x.beginPath();x.moveTo(0,u*.22);x.lineTo(-u*.12,u*.47);x.lineTo(u*.12,u*.47);x.fill();x.fillRect(-u*.36,u*.68,u*.72,u*.045);for(let i=-3;i<=3;i++)x.fillRect(i*u*.115-u*.018,u*.58,u*.036,u*.25);x.restore();
  // 尾碼 AJ
  x.fillStyle=K;x.strokeStyle=YL;x.lineWidth=k*.05;x.font=`bold ${k*.78}px Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';const [a,b]=d>0?['A','J']:['J','A'];x.strokeText(a,X(16.72),Y(1.42));x.strokeText(b,X(18.62),Y(2.32))});
 const side=d=>cv(4096,546,1.5,16.5,-1,1,d,(x,X,Y,k,poly)=>{poly(K,[2.35,1],[2.35,.13],[3.3,.24],[8.0,.50],[9.0,.80],[9.0,1]);
  poly(YL,[5.05,.36],[5.75,.40],[7.35,-1],[6.65,-1]);poly(K,[4.75,.34],[5.5,.38],[7.1,-1],[6.35,-1]);poly(YL,[6.62,-.62],[7.4,-.62],[7.4,-.88],[6.8,-.88]);
  {const cx=X(5.92),cy=Y(-.17),q=k*.33;x.fillStyle=WH;x.fillRect(cx-q*1.95,cy-q*.27,q*3.9,q*.54);x.strokeStyle='#1c2a4a';x.lineWidth=q*.09;x.strokeRect(cx-q*1.95,cy-q*.27,q*3.9,q*.54);x.fillStyle='#16233f';x.beginPath();x.arc(cx,cy,q,0,7);x.fill();x.fillStyle=WH;x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?q*.37:q*.94;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.fill()}
  x.fillStyle='#24282c';x.textAlign='center';x.textBaseline='middle';x.font=`bold ${k*.42}px Arial,sans-serif`;x.fillText('203',X(3.35),Y(-.12));x.font=`bold ${k*.60}px Arial,sans-serif`;x.fillText('NAVY',X(13.9),Y(-.33))});
 return{jfA:{value:fin(1)},jfB:{value:fin(-1)},jsA:{value:side(1)},jsB:{value:side(-1)}}};
const jrMat=()=>{const m=planeMat(),o=m.onBeforeCompile,U=livery();m.shininess=50;m.specular.set(0x060707);m.onBeforeCompile=s=>{o(s);Object.assign(s.uniforms,U);s.fragmentShader=s.fragmentShader.replace('varying vec3 vOP;','varying vec3 vOP;uniform sampler2D jfA,jfB,jsA,jsB;').replace('#include <color_fragment>',`#include <color_fragment>
 {float S=vOP.z+9.,ax=abs(vOP.x),sg=sign(vOP.x);vec4 d=vec4(0.);
 if(S>14.7&&vOP.y>.30&&ax>1.3&&ax<2.05){float o=(ax-(1.52+(vOP.y-.18)*.0875))*sg;vec2 u=vec2((S-14.6)/4.8,vOP.y/3.6);d=o<0.?texture2D(jfA,u):texture2D(jfB,vec2(1.-u.x,u.y));}
 else if((S<9.&&ax<.90)||(S>12.4&&S<15.4&&ax>1.6&&ax<2.3&&vOP.y<.12)){vec2 u=vec2((S-1.5)/15.,(vOP.y+1.)*.5);if(u.x>0.&&u.y>0.&&u.y<1.)d=sg<0.?texture2D(jsA,u):texture2D(jsB,vec2(1.-u.x,u.y));}
 diffuseColor.rgb=mix(diffuseColor.rgb,d.rgb,d.a);}`)};m.customProgramCacheKey=()=>'planeJR';return m};
let pmat;const f14=(sweep,gear,lite,ab,jr=false)=>{pmat??=planeMat();JR=jr;const L=[],g=new THREE.Group();const DK=C('#3b4247'),NZL=(x,y,z)=>C('#4a4742').lerp(C('#2a2826'),ss(8.4,9.5,z)).multiplyScalar(.75+.5*Math.pow(.5+.5*Math.cos(Math.atan2(y+.33,Math.abs(x)-1.45)*24),.6));
 // 前機身 -> 背脊
 L.push(body([[0,0,-.55,.01,.01],[.35,0,-.50,.13,.12],[1.16,0,-.39,.37,.335],[2.1,0,-.31,.56,.53],[3.04,0,-.20,.70,.655],[3.9,0,-.14,.79,.72],[5.3,0,.0,.85,.74,2.15],[6.6,0,.06,.86,.73,2.2],[8,0,.16,.82,.67,2.2],[9.6,0,.24,.74,.58],[12,0,.28,.66,.54],[14.7,0,.26,.52,.38],[17,0,.22,.36,.2],[18.4,0,.18,.16,.08]],(x,y,z)=>{const s=z+9;if(s<1.7)return JR?JB.clone():C('#59626a');return skin(x,y,z).lerp(DK,ss(.02,.2,y)*(1-ss(3.2,3.7,s)))},{n:52}));
 L.push(cyl(V(0,-.55,-9),V(0,-.555,-9.75),.022,.008,'#b9bdbd',8));
 // 扁平中段 (兩發動機艙之間) 與尾端
 L.push(body([[6.7,0,.16,1.0,.10,3],[8,0,.18,1.75,.21,3.2],[11,0,.17,2.2,.27,3.2],[14.5,0,.14,2.2,.25,3.2],[16.6,0,.10,1.5,.20,3],[17.4,0,.07,.62,.17,3],[18.6,0,.06,.45,.07,3.4],[19.13,0,.06,.36,.03,3.4]],skin,{n:48}));
 for(const s of[-1,1]){
  // 發動機艙: 斜切矩形進氣口 -> 圓形尾段
  const nac=[[7.15,1.34,-.27,.50,.60,9,1.15],[7.7,1.36,-.29,.54,.63,7,1.05],[8.8,1.40,-.30,.62,.65,4.6,.6],[10.4,1.45,-.30,.74,.64,3.1,.15],[12.5,1.47,-.29,.80,.64,2.5],[14.6,1.47,-.29,.80,.63,2.2],[16.2,1.46,-.31,.72,.63,2],[17.0,1.45,-.33,.655,.63,2]].map(k=>[k[0],s*k[1],...k.slice(2),...(k.length<7?[0]:[])]);
  L.push(body(nac,skin,{n:52,a:0,b:0}));
  // 進氣道內部
  L.push(body([[7.17,s*1.34,-.27,.475,.575,9,1.15],[9.4,s*1.40,-.28,.46,.52,4,.4],[10.6,s*1.45,-.28,.45,.46,2,0]],(x,y,z)=>C('#c9cdcc').lerp(C('#0a0b0c'),ss(-1.6,.4,z)),{n:40,a:0,cap:C('#050606')}));
  // 噴嘴: 收縮魚鱗片
  L.push(body([[17.0,s*1.45,-.33,.655,.63],[17.35,s*1.45,-.33,.65,.64],[18.0,s*1.45,-.33,.60,.60],[18.62,s*1.45,-.33,.50,.50]],NZL,{n:72,a:0,b:0}));L.push(body([[18.62,s*1.45,-.33,.49,.49],[18.0,s*1.45,-.33,.44,.44],[17.3,s*1.45,-.33,.46,.46]],()=>C('#0d0c0b'),{n:40,a:0,cap:C('#070606')}));
  const M=(x,y,z)=>[s*x,y,z];
  // 翼套 + 可變後掠翼
  L.push(foil([[.7,5.9,15.2,.30,.50],[1.72,6.75,15.1,.30,.50],[2.4,8.75,14.7,.31,.44],[2.95,10.35,14.25,.32,.36],[3.12,11.0,13.9,.32,.28]],skin,M));
  const a=(sweep-20)*D2,px=2.72,pz=11.9-9;const W=(x,y,z)=>{const dx=x-px,dz=z-pz;return[s*(px+dx*Math.cos(a)-dz*Math.sin(a)),y,pz+dx*Math.sin(a)+dz*Math.cos(a)]};
  L.push(foil([[2.2,10.62,14.15,.33,.30],[3.2,10.95,14.13,.335,.29],[5.5,11.75,14.11,.35,.21],[8,12.62,14.09,.37,.13],[9.45,13.13,14.07,.38,.085],[9.68,13.26,14.0,.38,.05],[9.775,13.5,13.92,.38,.02]],skin,W));
  // 全動式水平尾翼
  L.push(foil([[2.05,15.1,18.35,-.16,.16],[2.5,15.55,18.75,-.165,.15],[4.55,18.0,19.25,-.18,.06],[4.9,18.42,19.2,-.18,.035],[4.98,18.65,19.0,-.18,.01]],skin,M));
  // 垂直尾翼, 外傾 5 度
  const tc=(x,y,z)=>y>3.02?C('#2a3a52'):y>2.92?C('#a8322a'):GT.clone().multiplyScalar(.97);
  L.push(foil([[.18,14.9,18.75,0,.26],[.62,15.35,18.72,0,.24],[1.6,16.35,18.88,0,.17],[2.6,17.38,19.05,0,.11],[3.18,17.98,19.13,0,.075],[3.33,18.2,19.12,0,.04],[3.37,18.45,19.05,0,.01]],(x,y,z)=>tc(x,y,z),(h,t,z)=>[s*(1.52+(h-.18)*.0875)+t,h,z]));
  // 腹鰭
  L.push(foil([[-.75,13.85,16.9,0,.09],[-1.15,14.25,16.6,0,.07],[-1.42,14.55,15.5,0,.03]],skin,(h,t,z)=>[s*(1.62-(h+.75)*.12)+t,h,z]));
  if(gear){L.push(cyl(V(s*2.05,-.5,2.3),V(s*2.42,-1.08,2.35),.10,.08,'#e2e4e4'),cyl(V(s*2.28,-1.06,2.35),V(s*2.62,-1.06,2.35),.45,.45,'#17181a',26),cyl(V(s*2.25,-1.06,2.35),V(s*2.64,-1.06,2.35),.22,.22,'#d6d9d9',18));L.push(box(.04,.65,1.3,s*1.95,-1.0,1.6,'#e2e4e4',[0,0,s*.3]))}}
 if(gear){L.push(cyl(V(0,-.7,-4.9),V(0,-1.24,-4.75),.095,.075,'#e2e4e4'));for(const s of[-1,1])L.push(cyl(V(s*.10,-1.24,-4.75),V(s*.27,-1.24,-4.75),.28,.28,'#17181a',22));L.push(box(.03,.45,.9,.42,-1.02,-5.1,'#e2e4e4'),cyl(V(0,-1.1,-4.8),V(0,-1.35,-5.5),.04,.04,'#ddd',8))}
 g.add(new THREE.Mesh(mrg(L),jr?jrMat():pmat));JR=false;
 // 座艙: 座椅, 兩名機組員, 透明罩與框
 const I=[box(.85,.06,4.2,0,.46,-3.6,'#15181a')];for(const [z,y] of[[-4.38,.74],[-2.9,.82]])I.push(box(.42,.80,.16,0,y-.10,z+.34,'#23282a',[-.2,0,0]),box(.30,.16,.16,0,y+.27,z+.36,'#3a3f41'),sph(.15,0,y+.20,z,'#e3e4df',1,1.05,1.12),sph(.125,0,y+.18,z-.05,'#121518',1,.75,1),sph(.24,0,y-.16,z+.03,'#4c5239',1,.75,.7));I.push(box(.6,.2,.4,0,.66,-5.15,'#1b1f21'),box(.6,.3,.35,0,.74,-3.62,'#1b1f21'));g.add(new THREE.Mesh(mrg(I),pm));
 const cs=[[3.02,0,.44,.06,.02],[3.4,0,.50,.36,.30],[3.85,0,.56,.47,.50],[4.5,0,.62,.53,.61],[5.3,0,.68,.55,.62],[6.2,0,.70,.52,.55],[7.0,0,.72,.42,.38],[7.75,0,.74,.2,.14]];
 const cn=new THREE.Mesh(body(cs,()=>C('#26343a'),{n:44}),new THREE.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.42,shininess:190,specular:0xffffff,side:THREE.FrontSide,depthWrite:false}));cn.renderOrder=3;g.add(cn);
 const Fm=[];const hoop=(z0,rx,ry,cy,w)=>{const Rg=[];for(let i=0;i<=28;i++){const a=mix(-PI/2,PI/2,i/28),c=[Math.sin(a)*rx,cy+Math.cos(a)*ry,z0-9];const o=[Math.sin(a),Math.cos(a)];Rg.push([[c[0]+o[0]*.02,c[1]+o[1]*.02,c[2]-w],[c[0]+o[0]*.02,c[1]+o[1]*.02,c[2]+w],[c[0]-o[0]*.03,c[1]-o[1]*.03,c[2]+w],[c[0]-o[0]*.03,c[1]-o[1]*.03,c[2]-w],[c[0]+o[0]*.02,c[1]+o[1]*.02,c[2]-w]])}Fm.push(rings(Rg,GT,0,0))};hoop(3.82,.47,.495,.56,.045);hoop(5.35,.55,.62,.68,.05);hoop(6.95,.43,.39,.72,.05);
 for(const s of[-1,1]){for(let i=0;i<14;i++){const f=k=>{const z=mix(3.1,3.8,k/14),r=mix(.12,.46,Math.pow(k/14,.7));return V(s*r*.62,.46+.10*k/14+mix(.06,.49,k/14)*.79,z-9)};Fm.push(cyl(f(i),f(i+1),.022,.022,'#8a9298',6))}}
 const fm=new THREE.Mesh(mrg(Fm),pm);g.add(fm);g.canopy=[cn,fm,g.children[1]];
 if(ab){const fl=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{T:U.T,a:{value:1}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform float T,a;void main(){float z=(p.z-8.4)/5.6;float k=pow(max(1.-z,0.),1.8);float d=.6+.4*cos(z*30.);gl_FragColor=vec4((mix(vec3(1.,.55,.2),vec3(.35,.45,1.),clamp(z,0.,1.)*.8)*k*d*1.5)*a*(.9+.1*sin(T*60.)),1.);}'});
  for(const s of[-1,1]){const e=new THREE.CircleGeometry(.43,24);e.translate(s*1.45,-.33,8.5);g.add(new THREE.Mesh(e,fl));const c=new THREE.CylinderGeometry(.44,.12,5.2,20,10,true);c.rotateX(-PI/2);c.translate(s*1.45,-.33,11.2);const q=new THREE.Mesh(c,fl);q.renderOrder=4;g.add(q)}g.flame=fl}
 return g};

// ================= 場景 A: 甲板, 海, 艦 =================
const A=new THREE.Scene();A.fog=new THREE.Fog(new THREE.Color(.43,.47,.51),.00022,1);
const hA=new THREE.HemisphereLight(0xd6e2ee,0x6a7078,2.35);A.add(hA);const dA=new THREE.DirectionalLight(0xe8eef4,.75);dA.position.set(-.3,1,-.2);A.add(dA);
const W=new THREE.Group();A.add(W);     // 世界座標, 每格平移成相機相對
const NZ=`float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}`;
// 海
// 海面分成由近到遠的同心環. 原因: 三角形太大, 側面方向的座標內插會失準, 海面變成單色
const seaG=(()=>{const RD=[1,6,14,30,60,120,240,480,960,1900,3800,7600,15000,30000,60000],g=new THREE.RingGeometry(1,2,96,RD.length-1),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),r=Math.hypot(x,y),k=RD[Math.round((r-1)*(RD.length-1))];q.setXY(i,x/r*k,y/r*k)}g.computeBoundingSphere();return g})();
const sea=new THREE.Mesh(seaG,new THREE.ShaderMaterial({uniforms:{T:U.T,cp:U.cp},vertexShader:'varying vec3 r;void main(){r=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(r,1.);}',fragmentShader:`varying vec3 r;uniform float T;uniform vec3 cp;${NZ}
const vec3 HAZE=vec3(.43,.47,.51);
void main(){float D=length(r);vec3 v=-r/D;vec2 p=r.xz+cp.xz;p.y-=T*13.;float a1=1./(1.+D*.0016),a2=1./(1.+D*.012);
vec2 s=vec2(0.);float am=1.;for(int i=0;i<7;i++){float f=float(i);vec2 d=vec2(cos(f*1.9+.5),sin(f*1.9+.5));float k=.045*pow(1.62,f);float w=dot(p,d)*k+T*sqrt(9.8*k)+n2(p*k*.6+f*9.)*3.;s+=d*cos(w)*am*.085*(f<4.?a1:a2);am*=.93;}
s+=(vec2(n2(p*.9+T*.8),n2(p*.9+40.-T*.7))-.5)*.34*a2;
vec3 n=normalize(vec3(-s.x,1.,-s.y));float f=.03+.97*pow(1.-max(dot(n,v),0.),4.);vec3 rf=reflect(-v,n);vec3 sk=mix(vec3(.50,.54,.58),vec3(.30,.335,.375),clamp(rf.y*1.4,0.,1.));
vec3 c=mix(vec3(.016,.045,.058),sk,f*.85);
float cr=fb(p*.045+vec2(0,T*.05));float wc=smoothstep(.60,.70,cr+.10*n2(p*.8))*smoothstep(.45,.75,n2(p*vec2(.35,.9)+T*.25));c=mix(c,vec3(.66,.70,.73),wc*.75*mix(a1,1.,.2));
// 艦體航跡
vec2 q=r.xz+cp.xz;float hx=abs(q.x-24.)-36.-3.*n2(vec2(q.y*.06,T*.6));float al=smoothstep(-215.,-150.,q.y);float fm=smoothstep(9.+max(q.y+150.,0.)*.02,0.,hx)*al*smoothstep(2600.,150.,q.y);fm*=.45+.8*fb(vec2(q.x*.35,(q.y-T*14.)*.12));c=mix(c,vec3(.74,.79,.81),clamp(fm*1.15,0.,1.)*.85);
gl_FragColor=vec4(mix(c,HAZE,1.-exp(-D*.00013)),1.);}`}));sea.rotation.x=-PI/2;A.add(sea);
// 甲板輪廓 (x,z): 左側斜甲板末端在 z=-101, 右側艦首延伸到 -190
const edge=[[-13,-101],[13,-101],[17,-150],[24,-186],[34,-191],[44,-186],[52,-150],[56,-90],[62,-60],[62,60],[58,130],[40,148],[-4,148],[-16,60],[-15,-60]];
let deckMesh=null;const deckU=`${NZ}
float ln(float d,float w){float a=fwidth(d)*.8+.0005;return smoothstep(w+a,w-a,abs(d));}`;
const deckM=new THREE.ShaderMaterial({extensions:{derivatives:true},uniforms:{T:U.T},side:THREE.DoubleSide,vertexShader:'varying vec3 w,r;void main(){w=position;r=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(r,1.);}',fragmentShader:`varying vec3 w,r;uniform float T;${deckU}
void main(){vec2 p=w.xz;float D=length(r);float fn=exp(-D*.03);float g=fb(p*.35),g2=fb(p*vec2(1.7,.12)+9.);vec3 c=vec3(.085,.088,.092)*(.72+.6*g)*(.85+.35*g2);c*=1.+(h2(floor(p*38.))-.5)*.5*exp(-D*.12);
c*=1.-.35*ln(mod(p.y+2.,6.1)-3.05,.012)*fn-.3*ln(mod(p.x+1.,3.05)-1.52,.010)*fn;
// 繫留孔
vec2 k=mod(p,vec2(2.2))-1.1;float pe=length(k);c=mix(c,vec3(.03),smoothstep(.10,.085,pe)*fn*1.5);c+=vec3(.10)*smoothstep(.022,.0,abs(pe-.105))*fn;
// 輪胎與油漬
c*=1.-.5*smoothstep(1.4,.2,abs(abs(p.x)-2.5))*fb(p*vec2(1.2,.07))-.35*smoothstep(3.,0.,abs(p.x))*g2;
vec3 wh=vec3(.62)*(.62+.5*fb(p*3.)),ye=vec3(.62,.42,.03)*(.7+.5*fb(p*3.)),rd=vec3(.50,.05,.03)*(.7+.5*fb(p*3.));float wear=smoothstep(.22,.42,fb(p*2.2));
float on=step(-101.,p.y);
// 彈射軌道
float tr=step(-97.,p.y)*step(p.y,3.);c=mix(c,vec3(.17,.175,.18)*(.6+.7*fb(p*vec2(5.,.4))),smoothstep(.62,.58,abs(p.x))*tr);c=mix(c,vec3(.02),ln(p.x,.045)*tr);c=mix(c,vec3(.05),(ln(abs(p.x)-.6,.018)+ln(mod(p.y,3.6)-1.8,.015)*step(abs(p.x),.6))*tr);
c=mix(c,wh,ln(abs(p.x)-3.6,.10)*step(.35,fract(p.y/4.6))*on*wear*step(p.y,20.));
c=mix(c,ye,ln(p.x-10.5,.11)*wear);c=mix(c,rd,ln(p.x-10.85,.10)*step(.5,fract(p.y/2.4))*wear);
c=mix(c,wh,ln(p.x-33.-.03*(p.y+100.),.09)*step(.4,fract(p.y/5.))*wear);c=mix(c,wh,ln(p.x+11.6,.12)*on*wear);
for(int i=0;i<4;i++){float z=-20.-float(i)*22.;c=mix(c,wh,ln(p.y-z,.08)*step(3.6,abs(p.x))*step(abs(p.x),5.4)*wear);}
c=mix(c,mix(ye,vec3(.03),step(.5,fract((p.x+p.y)*.5))),step(p.y,-99.6)*step(-101.2,p.y)*step(p.x,13.));
// 濕甲板反光
float wt=smoothstep(.38,.66,fb(p*vec2(.55,.22)+3.));vec3 v=normalize(-r);float f=pow(1.-max(v.y,0.),4.5);c=mix(c*mix(1.,.68,wt),vec3(.46,.50,.54),clamp(f*(.22+.62*wt),0.,.85));
gl_FragColor=vec4(mix(c,vec3(.43,.47,.51),1.-exp(-D*.00013)),1.);}`});
const pm=new THREE.MeshPhongMaterial({vertexColors:true,shininess:12,specular:0x22262a,side:THREE.DoubleSide});
{const s=new THREE.Shape(edge.map(p=>new THREE.Vector2(p[0],-p[1])));const g=new THREE.ShapeGeometry(s);g.rotateX(-PI/2);g.translate(0,DECK,0);const m=deckMesh=new THREE.Mesh(g,deckM);W.add(m);
 const L=[];const wall=(a,b,y0,y1,k,c)=>{const cx=24,q=(p,s)=>[cx+(p[0]-cx)*s,p[1]*(s<1?.985:1)];const a1=q(a,k),b1=q(b,k),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([a[0],y1,a[1],b[0],y1,b[1],a1[0],y0,a1[1],b[0],y1,b[1],b1[0],y0,b1[1],a1[0],y0,a1[1]],3));g.computeVertexNormals();return paint(g,C(c))};
 edge.forEach((a,i)=>{const b=edge[(i+1)%edge.length];L.push(wall(a,b,DECK-2.2,DECK,1,'#555c62'),wall(a,b,0,DECK-2.2,.62,'#6b737a'))});
 // 舷邊走道與欄杆
 for(let z=-96;z<140;z+=5){const x=z<-60?mix(-13,-15,(z+101)/41):z<60?mix(-15,-16,(z+60)/120):-16+(z-60)*.13;L.push(box(1.5,.12,5,x-.75,DECK-1.15,z,'#4b5258'));L.push(cyl(V(x-1.5,DECK-1.1,z),V(x-1.5,DECK-.05,z),.025,.025,'#8b9298',5),cyl(V(x-1.5,DECK-.1,z),V(x-1.5,DECK-.1,z+5),.02,.02,'#8b9298',5))}
 // 艦島
 const I=(w,h,d,x,y,z,c='#767f86')=>L.push(box(w,h,d,x,DECK+y+h/2,z,c));const X=47,Z=-62;I(11,7.5,34,X,0,Z);I(9.5,3.2,28,X+.3,7.5,Z);I(11.5,3.6,21,X-.2,10.7,Z-2,'#7e878d');I(9,3.4,16,X,14.3,Z-1);I(6.5,4,9,X+.4,17.7,Z+2);I(12.6,.35,22.6,X-.2,10.5,Z-2,'#5c646a');I(12.6,.35,22.6,X-.2,14.2,Z-2,'#5c646a');I(10,.35,17.4,X,17.6,Z-1,'#5c646a');
 I(5,6.5,8,X+1.2,17,Z+12,'#4a5055');
 for(const [y,w,d,z0] of[[12.1,11.6,21.1,Z-2],[15.6,9.1,16.1,Z-1]]){L.push(box(w,1.15,d,X-.1*(y<14?2:0),DECK+y,z0,'#101a20'));for(let i=-7;i<=7;i++){if(Math.abs(i)*1.45<d/2)L.push(box(w+.1,1.2,.16,X-.1*(y<14?2:0),DECK+y,z0+i*1.45,'#7e878d'));if(Math.abs(i)*1.45<w/2)L.push(box(.16,1.2,d+.1,X-.2+i*1.45,DECK+y,z0,'#7e878d'))}}
 for(let i=0;i<7;i++){L.push(box(.12,2,.95,X-5.55,DECK+1.05,Z-13+i*4.4,'#3d454b'));L.push(box(.5,.35,.5,X-5.7,DECK+5.6,Z-14+i*4.6,'#c9ced0'));L.push(box(.14,.5,.5,X-5.55,DECK+4.2,Z-15+i*4.7,'#141b20'))}
 for(let i=0;i<5;i++)L.push(cyl(V(X-6.4,DECK+8.6+(i>2?3.4:0),Z-15+i*6),V(X-6.4,DECK+9.7+(i>2?3.4:0),Z-15+i*6),.03,.03,'#9aa2a7',5));
 L.push(cyl(V(X+.4,DECK+21,Z+1),V(X+.4,DECK+43,Z+1),.75,.3,'#6d757b',10));for(const [y,w] of[[26,8],[31,10],[36,6]]){L.push(cyl(V(X+.4-w/2,DECK+y,Z+1),V(X+.4+w/2,DECK+y,Z+1),.13,.13,'#6d757b',6));for(const s of[-1,-.5,.5,1])L.push(cyl(V(X+.4+s*w/2,DECK+y,Z+1),V(X+.4+s*w/2,DECK+y+2.2,Z+1),.05,.03,'#8b9398',5))}
 L.push(sph(1.5,X-2.5,DECK+23.6,Z-5,'#cfd4d6'),sph(1.1,X+3,DECK+23,Z-4,'#cfd4d6'),sph(1.7,X+1.5,DECK+25,Z+11,'#cfd4d6'));
 // 艦首天線, 甲板車輛
 for(const x of[20,30,41,48])L.push(cyl(V(x,DECK-1,-184+Math.abs(x-34)*.8),V(x,DECK+.6,-190),.08,.05,'#888',5));
 const tug=(x,z,a,c='#d8a90f')=>{const g=mrg([box(1.7,.7,3,0,.75,0,c),box(1.5,.35,1.1,0,1.25,.8,c),box(.6,.5,.6,.35,1.25,-.3,'#1c1c1c'),...[-1,1].flatMap(s=>[-1,1].map(q=>cyl(V(s*.75,.38,q),V(s*.98,.38,q),.38,.38,'#121212',14)))]);g.rotateY(a);g.translate(x,DECK,z);L.push(g)};tug(19,-34,.4);tug(24,-88,2.6);tug(36,-24,1.2,'#e5e7e7');tug(29,-128,.2);
 // 擋焰板
 W.add(new THREE.Mesh(mrg(L),pm))}
const jbd=new THREE.Group();{const L=[];for(let i=0;i<6;i++)L.push(box(1.75,4.2,.18,-4.6+i*1.85,2.1,0,i%2?'#5a5f63':'#666c70'));for(let i=0;i<6;i++)L.push(cyl(V(-4.6+i*1.85,.1,2.4),V(-4.6+i*1.85,2.6,.1),.09,.09,'#aaa',6));jbd.add(new THREE.Mesh(mrg(L),pm));jbd.position.set(0,DECK,24);W.add(jbd)}
const radar=new THREE.Mesh(mrg([box(6.5,2.6,.25,0,1.4,0,'#8a9297'),cyl(V(0,-1.2,0),V(0,.6,0),.3,.3,'#666',8),...[...Array(9)].map((_,i)=>box(.07,2.6,.3,-3+i*.75,1.4,.05,'#5c6469'))]),pm);radar.position.set(47.4,DECK+44,-61);W.add(radar);
// 停放的戰機
const shadT=tex(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,63);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.5,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const blob=(x,z,w,d,a=0,o=.75)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:shadT,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fog:false}));m.rotation.set(-PI/2,0,a);m.position.set(x,DECK+.02,z);m.renderOrder=2;W.add(m);return m};
const proto=f14(68,true);for(const [x,z,a] of[[25,-52,-2.45],[27.5,-72,-2.5],[24.5,-112,-2.75],[26.5,-132,-2.75],[30,-152,-2.8],[44,-116,2.6],[46,-136,2.7],[42,-158,2.75],[50,-20,1.9],[30,20,-2.4]]){const g=proto.clone();g.position.set(x,DECK+1.51,z);g.rotation.y=a;W.add(g);blob(x,z,11,17,a,.8)}
// 地勤
// 起飛程序: 引導員 (黃衣) 揮手引導 -> 交給彈射官 (黃背心, 綠頭盔) -> 彈射官比兩指要求全推力 -> 回禮 -> 跪下觸甲板, 手指艦首
const CW=makeCrew({THREE,paint,mrg,mat:pm,parent:W,deck:DECK,blob});{const YL='#e0b912',GN='#2f7d3c',WT='#dfe3e2',RD='#b3261e',PU='#6a3b93',BR='#6d4a2c',P=CW.put,S_=Math.sin;
 const jet=(t,x,z)=>Math.atan2(x,z-(t>65?st(t)[2]:0)),at=a=>()=>a,cc=(j,v=j,h=j)=>({jersey:j,vest:v,helmet:h});
 // 引導員: 兩手在臉前向後招, 到位後握拳煞停, 指向彈射官, 退到旁邊蹲低
 P(cc(YL),{path:[[0,-4.2,-13.5],[43.5,-4.2,-13.5],[47.5,-10.9,-16.5],[300,-10.9,-16.5]],face:jet,act:t=>{const g=ss(1,2,t)*(1-ss(35,36,t)),f=ss(35.6,36.2,t)*(1-ss(39,39.6,t)),p=ss(39.4,40.1,t)*(1-ss(42.6,43.2,t)),w=.5+.5*S_(t*3.4),lo=ss(48.5,50,t);
  if(g+f>.02&&p<.02){const k=Math.max(g,f),h=f>.5?'fist':'open',a={w:[.24,mix(.50+.16*w,.66,f),mix(-.38+.20*w,-.22,f)],p:[1,-.35,.05],h,k};return{L:a,R:a,look:0}}
  if(p>.02)return{R:{w:[.50,.44,-.22],p:[.3,-1,.3],h:'open',k:p},L:{w:[-.02,.30,-.30],p:[1,-.6,.1],h:'open',k:p},look:-.9*p};return{crouch:.55*lo,lean:.1*lo,look:0,R:{w:[.20,.12,-.22],p:[.6,-1,.2],k:lo},L:{w:[.20,.12,-.22],p:[.6,-1,.2],k:lo}}}});
 // 彈射官
 P(cc(YL,YL,'#2f7d3c'),{path:[[0,11.5,-21],[24,11.5,-21],[29.5,6.4,-14.6],[300,6.4,-14.6]],face:jet,act:t=>{const k=ss(59.4,61.2,t)*(1-ss(74,76,t)),u=ss(42.4,43.2,t)*(1-ss(54,54.6,t)),sa=ss(55.4,55.9,t)*(1-ss(57.6,58.2,t)),to=ss(61,62,t)*(1-ss(62.6,63.2,t)),pt=ss(62.8,63.5,t)*(1-ss(73.5,75,t)),lk=ss(30.5,31.5,t)*(1-ss(33,34,t))-ss(34,35,t)*(1-ss(37,38,t))+.9*ss(50,50.6,t)*(1-ss(51.6,52.2,t));
  const R=sa>.02?{w:[.115,.660,-.150],p:[1,-.25,-.15],h:'open',k:sa,tw:-1.2}:u>.02?{w:[.30+.09*S_(t*10),.80,-.14],p:[1,-.5,.1],h:'two',k:u}:to>.02&&pt<.3?{w:[.16,-.36,-.46],p:[1,.2,.4],h:'open',k:to}:pt>.02?{w:[.74,.47,-.16],p:[.2,-1,.2],h:'point',k:pt}:null;
  return{kn:k,turn:-1.05*ss(61.6,63,t)*(1-ss(73.5,75,t)),lean:.10*k+.42*to,look:pt>.02?mix(.75,-.75,ss(65.2,67,t))*pt:lk*.8,R,L:k>.02?{w:[.10,.02,-.34],p:[1,-.3,.2],h:'rest',k}:{w:[.22,.08,-.20],p:[1,-.6,.4],h:'fist',k:u}}}});
 // 前輪掛鉤人員: 從機鼻旁跑開, 蹲在安全線外, 豎拇指
 P(cc(GN),{path:[[0,-1.9,-7.4],[38.5,-1.9,-7.4],[42.5,-8.2,-12],[300,-8.2,-12]],face:(t,x,z)=>t<40?-1.9:jet(t,x,z),act:t=>{const a=1-ss(37,38.4,t),b=ss(43.5,45,t)*(1-ss(76,78,t)),u=ss(46,46.6,t)*(1-ss(63,64,t));return a>.02?{crouch:a,lean:.35*a,nod:.3*a,R:{w:[.10,-.02+.05*S_(t*4),-.42],p:[1,-.2,.2],h:'fist',k:a},L:{w:[.10,-.05-.05*S_(t*4),-.42],p:[1,-.2,.2],h:'fist',k:a}}:{kn:b,look:0,R:{w:[.34,.62,-.24],p:[.8,-1,.1],h:'thumb',k:u,tw:1.2}}}});
 // 右側檢查員 (白), 安全觀察員 (綠)
 P(cc(WT),{path:[[0,3.4,-8.6],[8,3.4,-8.6],[12,6.4,-5.6],[31,6.4,-5.6],[37,11.1,-17.8],[300,11.1,-17.8]],face:(t,x,z)=>jet(t,x,z),act:t=>{const u=ss(46.6,47.2,t)*(1-ss(64,65,t)),i=(1-ss(30,31,t))*(.5+.5*S_(t*.9));return{crouch:.35*ss(48,50,t)*(1-ss(76,78,t)),lean:.22*i,nod:.2*i,look:u>.02?0:null,R:u>.02?{w:[.30,.66,-.22],p:[.8,-1,.1],h:'thumb',k:u,tw:1.2}:{w:[.30,.34,-.36],p:[1,-.6,.2],h:'point',k:i*.9}}}});
 P(cc(GN),{path:[[0,10.7,-10.5],[300,10.7,-10.5]],face:jet,act:t=>{const k=ss(45,47,t)*(1-ss(77,79,t)),h=ss(20,21,t)*(1-ss(25,26,t));return{crouch:.6*k,lean:.12*k,R:{w:[.20,.585,-.03],p:[1,.05,-.25],h:'open',k:Math.max(h,k*.9)},L:{w:[.20,.585,-.03],p:[1,.05,-.25],h:'open',k:k*.9}}}});
 // 重量板人員 (綠): 舉板走過機鼻前方再離開
 const wb=new THREE.Mesh(new THREE.BoxGeometry(.44,.24,.02),new THREE.MeshPhongMaterial({map:tex(256,140,x=>{x.fillStyle='#15171a';x.fillRect(0,0,256,140);x.fillStyle='#f3f1e4';x.font='bold 76px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('62000',128,76)})}));wb.rotation.y=PI;P(cc(GN),{prop:wb,path:[[0,-9.5,-26],[5,-9.5,-26],[12,-6.6,-18.6],[27,-6.6,-18.6],[35,-11.2,-29],[300,-11.2,-29]],face:jet,act:t=>{const u=ss(12.5,13.4,t)*(1-ss(25.5,26.5,t));const w=[mix(.21,.215,u),mix(.10,.80,u),-.30],q={w,p:[1,-.7,.2],h:'fist',k:1};wb.position.set(0,w[1]-.02,-.33);return{look:u>.02?0:null,R:q,L:q}}});
 // 其他作業人員: 巡走, 引導, 搬運, 觀看
 const idle=(o={})=>(t,ph)=>{const c=.5+.5*S_(t*.55+ph);return{...o,R:{w:[.16,.30,-.24],p:[1,-.6,.2],h:'rest',k:ss(.55,.9,c)*.95}}},carry=t=>{const a={w:[.17,.10,-.30],p:[.8,-1,.4],h:'fist',k:1};return{L:a,R:a}},wave=(a,b)=>(t,ph)=>{const u=ss(a,a+.6,t%b)*(1-ss(b-1.4,b-.6,t%b));const w=.5+.5*S_(t*3.1+ph),q={w:[.26,.52+.15*w,-.36+.18*w],p:[1,-.35,.05],h:'open',k:u};return{L:q,R:q}};
 P(cc(RD),{path:[[0,-11,-36],[14,-11,-36],[30,-11,-58],[42,-11,-58],[56,-11,-38],[300,-11,-38]],face:jet,act:idle()});
 P(cc(RD),{path:[[0,15,-24],[18,15,-24],[28,17.5,-38],[300,17.5,-38]],face:jet,act:idle()});
 P(cc(PU),{path:[[0,21.5,-33],[4,21.5,-33],[22,13.6,-17],[30,13.6,-17],[44,16,-34],[300,16,-34]],face:jet,act:carry});
 P(cc(BR),{path:[[0,20.5,-44],[10,20.5,-44],[17,15.4,-54],[33,15.4,-54],[41,20.8,-43],[300,20.8,-43]],face:jet,act:idle()});
 P(cc(GN),{path:[[0,13.8,-62],[26,13.6,-28],[36,13.6,-28],[60,13.8,-64],[300,13.8,-64]],face:jet,act:idle()});
 P(cc(YL),{path:[[0,16.5,-66],[300,16.5,-66]],face:at(-1.9),act:wave(2,19)});
 P(cc(WT),{path:[[0,11.8,-56],[20,11.8,-56],[32,11.8,-76],[300,11.8,-76]],face:jet,act:idle()});
 P(cc(BR),{path:[[0,19,-80],[300,19,-80]],face:at(-2.2),act:idle({lean:.05})});P(cc(GN),{path:[[0,16,-98],[16,16,-98],[40,14,-72],[300,14,-72]],face:jet,act:carry});P(cc(RD),{path:[[0,34,-46],[300,34,-46]],face:jet,act:idle()});P(cc(PU),{path:[[0,14.2,-122],[34,14.2,-90],[300,14.2,-90]],face:jet,act:carry});
 P(cc(BR),{path:[[0,14,14],[12,14,14],[24,15.5,-4],[300,15.5,-4]],face:jet,act:idle()});P(cc(YL),{path:[[0,-12.8,20],[300,-12.8,20]],face:jet,act:idle()});P(cc(GN),{path:[[0,-12.6,2],[9,-12.6,2],[20,-12.6,15],[38,-12.6,15],[300,-12.6,15]],face:jet,act:idle()})}

// 柔邊粒子
const puffT=tex(128,128,x=>{for(let i=0;i<46;i++){const a=R()*6.28,r=R()*30,px=64+Math.cos(a)*r,py=64+Math.sin(a)*r,q=RR(14,32);const g=x.createRadialGradient(px,py,0,px,py,q);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}});
const bill=(n,map,sc)=>{const g=new THREE.InstancedBufferGeometry();const q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.attributes.position=q.attributes.position;g.attributes.uv=q.attributes.uv;g.setAttribute('ip',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));g.setAttribute('ic',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));g.instanceCount=n;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:map}},vertexShader:'attribute vec4 ip,ic;varying vec2 u;varying vec4 c;void main(){u=uv;c=ic;vec4 p=viewMatrix*vec4(ip.xyz,1.);float a=ip.x*3.+ip.w;p.xy+=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*ip.w;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform sampler2D m;varying vec2 u;varying vec4 c;void main(){float a=texture2D(m,u).a*c.a;gl_FragColor=vec4(c.rgb,a);}'}));m.frustumCulled=false;m.renderOrder=5;sc.add(m);return{ip:g.attributes.ip,ic:g.attributes.ic,n}};
const NS=210,steam=bill(NS,puffT,A),sP=[...Array(NS)].map((_,i)=>({x:RR(-.5,.5),z:-RR(3,96),p:R(),r:R(),k:i}));
// 雨絲
const NR=900;const rain=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(NR*6),3)),new THREE.LineBasicMaterial({color:C('#c9d3da'),transparent:true,opacity:.26,depthWrite:false,fog:false}));rain.frustumCulled=false;rain.renderOrder=6;A.add(rain);const rP=[...Array(NR)].map(()=>[RR(-14,14),R(),RR(-26,-1.9),RR(.8,1.2)]);if(X)rP.forEach(q=>q[0]=Math.sign(q[0])*(1.3+Math.abs(q[0])*.95));

// ================= 雲 (低解析度體積光線步進) =================
const NT=64,nd=new Uint8Array(NT**3*2);{const hh=(x,y,z,s)=>{let n=Math.sin((x*127.1+y*311.7+z*74.7+s*19.3))*43758.5453;return n-Math.floor(n)};const md=(a,n)=>((a%n)+n)%n;
 const per=(x,y,z,f)=>{const X=x*f,Y=y*f,Z=z*f,i=Math.floor(X),j=Math.floor(Y),k=Math.floor(Z);let u=X-i,v=Y-j,w=Z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const g=(a,b,c)=>hh(md(i+a,f),md(j+b,f),md(k+c,f),f);return mix(mix(mix(g(0,0,0),g(1,0,0),u),mix(g(0,1,0),g(1,1,0),u),v),mix(mix(g(0,0,1),g(1,0,1),u),mix(g(0,1,1),g(1,1,1),u),v),w)};
 const wor=(x,y,z,f)=>{const X=x*f,Y=y*f,Z=z*f,i=Math.floor(X),j=Math.floor(Y),k=Math.floor(Z);let m=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){const I=md(i+a,f),J=md(j+b,f),K=md(k+c,f);const dx=i+a+hh(I,J,K,1)-X,dy=j+b+hh(I,J,K,2)-Y,dz=k+c+hh(I,J,K,3)-Z,d=dx*dx+dy*dy+dz*dz;if(d<m)m=d}return 1-Math.min(1,Math.sqrt(m))};
 let q=0;for(let z=0;z<NT;z++)for(let y=0;y<NT;y++)for(let x=0;x<NT;x++){const a=x/NT,b=y/NT,c=z/NT;nd[q++]=255*cl(.55*per(a,b,c,4)+.28*per(a,b,c,8)+.17*per(a,b,c,16));nd[q++]=255*cl(.62*wor(a,b,c,4)+.26*wor(a,b,c,8)+.12*wor(a,b,c,16))}}
const n3=new THREE.Data3DTexture(nd,NT,NT,NT);n3.format=THREE.RGFormat;n3.minFilter=n3.magFilter=THREE.LinearFilter;n3.wrapS=n3.wrapT=n3.wrapR=THREE.RepeatWrapping;n3.unpackAlignment=1;n3.needsUpdate=true;
const cloudM=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{N:{value:n3},cp:U.cp,rot:{value:new THREE.Matrix3()},tn:{value:new THREE.Vector4()},T:U.T},vertexShader:'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;precision highp sampler3D;in vec2 v;out vec4 o;uniform sampler3D N;uniform vec3 cp;uniform mat3 rot;uniform vec4 tn;uniform float T;${SKY}
float topH(vec2 p){float a=texture(N,vec3(p/21000.,.31)).x,b=texture(N,vec3(p/7300.+.4,.62)).y;return 2270.+(a-.5)*620.+(b-.45)*1050.;}
float F(vec3 p,float D){float h=topH(p.xz);float w=texture(N,p/vec3(2300.,1900.,2300.)).y-.5;float f=h+w*760.-p.y;if(D<9000.)f+=(texture(N,p/620.+.13).y-.5)*190.;if(D<2600.)f+=(texture(N,p/170.).y-.5)*62.;
float b=p.y-${BASE}.-(texture(N,vec3(p.xz/1500.,.2)).x-.5)*330.-(texture(N,p/420.).x-.5)*120.;return min(f,b);}
void main(){vec2 q=mix(tn.xz,tn.yw,v);vec3 d=normalize(rot*vec3(q,-1.));const float LO=600.,HI=3380.;float t0=0.,t1=60000.;
if(cp.y>HI){if(d.y>-.0008){o=vec4(0.);return;}t0=(HI-cp.y)/d.y;t1=min(t1,(LO-cp.y)/d.y);}else if(cp.y<LO){if(d.y<.0008){o=vec4(0.);return;}t0=(LO-cp.y)/d.y;t1=min(t1,(HI-cp.y)/d.y);}else t1=min(t1,d.y>0.?(HI-cp.y)/d.y:(LO-cp.y)/d.y);
float jit=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
vec3 col=vec3(0.);float tr=1.,t=t0+jit*(4.+t0*.008);float mu=max(dot(d,${sg}),0.);float ds=0.,ws=0.;
for(int i=0;i<84;i++){if(t>t1||tr<.015)break;vec3 p=cp+d*t;float f=F(p,t);float dt=5.+t*.016;
 if(f>0.){float depth=max(topH(p.xz)+60.-p.y,0.);float near=1.-smoothstep(200.,900.,t);
  float wis=texture(N,p/vec3(330.,170.,330.)).x*.62+texture(N,p/88.).y*.38;
  float den=smoothstep(0.,70.+t*.01,f)*.020*mix(1.,.04+6.5*pow(smoothstep(.40,.66,wis),2.),near);
  float l=F(p+${sg}*70.,t),l2=F(p+${sg}*230.,t);float sh=exp(-max(l,0.)*.013-max(l2,0.)*.0060);
  float skyv=exp(-depth/620.);vec3 amb=mix(vec3(.150,.168,.190),vec3(.24,.34,.52),skyv)*mix(1.,.45+1.25*smoothstep(.36,.64,wis),near);
  amb*=cp.y<LO+500.?.35+1.5*smoothstep(.25,.75,texture(N,vec3(p.xz/3000.,.7)).x*.6+texture(N,vec3(p.xz/900.,.3)).y*.4):1.;
  vec3 c=amb+vec3(1.45,1.27,1.02)*sh*(.55+.55*pow(mu,6.))*smoothstep(1100.,60.,depth);
  float a=1.-exp(-den*dt);float fz=1.-exp(-t*(cp.y<1200.?.00012:.000014));vec3 hz=cp.y<1200.?HAZE:mix(vec3(.50,.66,.86),vec3(1.0,.88,.72),pow(mu,5.));c=mix(c,hz,fz);
  col+=tr*a*c;ds+=tr*a*t;ws+=tr*a;tr*=1.-a;t+=dt;}
 else t+=max(dt,-f*.62);}
if(cp.y<LO&&d.y>0.){tr=0.+tr*step(t1,59000.)*0.;col+=0.*col;if(ws<.99){col+=(1.-ws)*mix(vec3(.30,.33,.36),HAZE,exp(-d.y*14.));}}
else if(cp.y<LO+900.&&d.y>0.&&tr>.02&&tr<.98){col+=tr*vec3(.36,.39,.43);tr=0.;}
if(cp.y>=LO&&d.y<0.&&t>=t1&&t1>=59000.){col+=tr*vec3(.50,.66,.86);tr=0.;}
tr=max(0.,(tr-.025)/.975);o=vec4(col,1.-tr);}`});
const bgM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{rot:cloudM.uniforms.rot,tn:cloudM.uniforms.tn,cp:U.cp},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:`varying vec2 v;uniform mat3 rot;uniform vec4 tn;uniform vec3 cp;${SKY}void main(){vec3 d=normalize(rot*vec3(mix(tn.xz,tn.yw,v),-1.));vec3 c=cp.y<900.?HAZE:skyC(d);if(cp.y>=900.&&d.y<0.)c=vec3(.50,.66,.86);gl_FragColor=vec4(c,1.);}`});
const upM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{m:{value:null},px:{value:new THREE.Vector2()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D m;uniform vec2 px;void main(){vec4 s=texture2D(m,v)*.28;for(int i=0;i<8;i++){float a=float(i)*.7854;s+=texture2D(m,v+vec2(cos(a),sin(a))*px*(i%2==0?.8:1.35))*.09;}gl_FragColor=s;}'});

// ================= 場景 B: 僚機, 座艙 =================
const B=new THREE.Scene();B.fog=new THREE.Fog(0xffffff,0,1);const hB=new THREE.HemisphereLight(0xffffff,0x555555,1);B.add(hB);const sB=new THREE.DirectionalLight(0xfff1da,0);B.add(sB,sB.target);
sB.castShadow=true;sB.shadow.mapSize.set(2048,2048);Object.assign(sB.shadow.camera,{left:-1.3,right:1.3,top:1.3,bottom:-1.3,near:.1,far:8});sB.shadow.bias=-.0015;sB.shadow.normalBias=.006;sB.shadow.radius=3;
const wing=f14(22,false,false,true,true);B.add(wing);
const NC=1000,trail=bill(NC,puffT,B);
const NW=90,wisp=bill(NW,puffT,B),wP=[...Array(NW)].map(()=>[RR(-85,85),RR(-60,60),RR(0,260),RR(24,60),R()]);const K=new THREE.Group();B.add(K);   // 座艙, 原點 = 雙眼中點
const cm=new THREE.MeshPhongMaterial({vertexColors:true,shininess:22,specular:0x2a2c2e,side:THREE.DoubleSide,fog:false});
const kadd=(L,m=cm)=>{const q=new THREE.Mesh(mrg(L),m);q.castShadow=q.receiveShadow=true;K.add(q);return q};
{const L=[loft([[-4.35,0,-1.0,.02,.02],[-4.0,0,-.98,.13,.13],[-3.5,0,-.95,.27,.27],[-2.6,0,-.88,.47,.47],[-1.6,0,-.84,.58,.56],[-1.2,0,-.84,.62,.565]],(x,y,z)=>z<-3.35?C('#33383b'):C('#6d757a').multiplyScalar(.9+.1*Math.sign(Math.sin(z*5)))),cyl(V(0,-1.0,-4.33),V(0,-1.0,-5.0),.025,.008,'#a9adad',8)];for(const s of[-1,1])L.push(cyl(V(s*.40,-.60,-2.35),V(s*.53,-.54,-2.55),.012,.006,'#bbb',6));kadd(L)}
// 玻璃截面: 前端到弓形框
const secA=(z)=>{const u=cl((z+1.28)/.80);return{w:mix(.36,.455,Math.pow(u,.8)),h:mix(.03,.66,Math.pow(u,.86)),y:-.265+.02*u}};const arc=(z,a)=>{const s=secA(z);return V(s.w*Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.82),s.y+s.h*Math.pow(Math.abs(Math.cos(a)),.9),z)};
const arcX=(z,a)=>{const q=arc(-.48,a),k=ss(1.5,2.75,z);return V(q.x*mix(1,.72,k),-.258+(q.y+.258)*(1-.80*k),z)};   // 360 版: 座艙罩往後延伸, 收到背脊
const strip=(f,n,w,th,c)=>{const L=[];for(let i=0;i<n;i++){const a=f(i/n),b=f((i+1)/n),d=b.clone().sub(a),l=d.length(),g=new THREE.BoxGeometry(w,th,l*1.06);const m=a.clone().add(b).multiplyScalar(.5),up=V(m.x,m.y+.12,0).normalize();const z=d.normalize(),x=V().crossVectors(up,z).normalize(),y=V().crossVectors(z,x);g.applyMatrix4(new THREE.Matrix4().makeBasis(x,y,z).setPosition(m));L.push(paint(g,C(c)))}return L};
{const L=[];const FC='#3a4246';
 L.push(...strip(u=>arc(-.48,mix(-PI/2,PI/2,u)),44,.062,.03,FC));L.push(...strip(u=>arc(-.435,mix(-PI/2,PI/2,u)).multiplyScalar(1.0),44,.018,.045,'#3b4246'));
 {const ov=(u,k,dz)=>{const f=mix(.03,PI*.9995,u),z=mix(-.50,-1.25,(1-Math.cos(f))/2)+dz,w=secA(z).w,x=k*Math.pow(Math.sin(f),.6);return arc(z,Math.asin(Math.min(.98,Math.pow(Math.min(x/w,.99),1/.82))))};
 for(const s of[-1,1]){const m=p=>V(p.x*s,p.y,p.z);L.push(...strip(u=>m(ov(u,.345,0)),60,.056,.034,FC));L.push(...strip(u=>m(ov(u,.324,.004)).multiplyScalar(.985),60,.008,.018,'#4c5535'));for(let i=1;i<26;i++){const p=m(ov(i/26,.352,.004)).multiplyScalar(.972);L.push(sph(.0042,p.x,p.y,p.z,'#8f9698'))}
  // 框座與橫桿
  }L.push(box(.10,.03,.036,0,arc(-1.245,0).y,-1.245,FC));}
 L.push(...strip(u=>arc(-1.27,mix(-PI/2,PI/2,u)),20,.03,.03,FC));
 for(const s of[-1,1]){L.push(...strip(u=>{const z=mix(-1.27,.6,u),q=arc(Math.min(z,-.48),s*PI/2);return V(q.x+s*.012,q.y-.012,z)},30,.06,.045,FC));L.push(...strip(u=>{const z=mix(-1.2,.6,u),q=arc(Math.min(z,-.48),s*PI/2);return V(q.x-s*.012,q.y+.012,z)},30,.012,.012,'#586065'))}
 for(let i=0;i<17;i++){const p=arc(-.45,mix(-1.4,1.4,i/16));L.push(sph(.005,p.x*.975,p.y-.02,-.447,'#747b7f'))}
 // 遮光罩
 {const P=[],ix=[],n=40,m=8;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=(i/n*2-1),v=j/m,hw=secA(mix(-.63,-1.24,v)).w+.012;const hump=.045*Math.exp(-Math.pow(x*3.1,4));P.push(x*hw,-.315+hump*(1-v*.5)-.028*x*x*(1-v*.4)+(j==0?-.018:0),mix(-.63,-1.24,v));if(i<n&&j<m){const q=j*(n+1)+i;ix.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();L.push(paint(g,C('#22272a')))}
 // 遮光罩兩側補板
 for(const sd of[-1,1]){const P=[];for(let i=0;i<24;i++){const f=k=>{const z=mix(-.55,-1.27,k/24),q=arc(Math.min(z,-.48),sd*PI/2),x=q.x+sd*.012;return[[x,q.y,z],[x*.80,-.345,z]]},a=f(i),b=f(i+1);P.push(...a[0],...a[1],...b[0],...a[1],...b[1],...b[0])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();L.push(paint(g,C('#2a3033')))}
 // HUD 投影座
 L.push(box(.17,.03,.20,0,-.268,-.86,'#0c0e0f'),box(.19,.012,.22,0,-.25,-.86,'#1d2123'));
 L.push(box(.036,.075,.05,0,-.212,-.90,'#1a1d1f'),box(.040,.012,.056,0,-.172,-.90,'#2b3033'),cyl(V(0,-.19,-.87),V(0,-.19,-.873),.012,.012,'#050606',14));
 {const f=u=>{const x=u*2-1,hw=secA(-.63).w+.004;return V(x*hw,-.333+.045*Math.exp(-Math.pow(x*3.1,4))-.028*x*x,-.622)};for(let i=0;i<48;i++)L.push(cyl(f(i/48),f((i+1)/48),.0095,.0095,i%5==2?'#7d8283':'#4a4f50',10))}
 // 側台, 地板, 儀表板邊框
 for(const s of[-1,1]){L.push(box(.20,.05,1.0,s*.38,-.625,-.42,'#565e61'),box(.165,.03,.94,s*.38,-.5875,-.43,'#141618'),box(.02,.36,1.2,s*.475,-.46,-.45,'#394044'));for(let i=0;i<10;i++)for(let j=0;j<3;j++){const x=s*(.315+j*.05),z=-.74+i*.055;R()<.55?L.push(cyl(V(x,-.575,z),V(x,-.560,z),.0085,.007,'#2c3032',12),box(.002,.002,.010,x,-.559,z,'#d8dcd8')):L.push(cyl(V(x,-.575,z),V(x,-.558,z-.005),.0022,.0032,'#c3c7c7',8),box(.018,.001,.0025,x,-.572,z+.014,'#aab0ae'))}}
 L.push(box(1,.02,1,0,-1.1,-.6,'#0e1011'));
 // 操縱桿
 L.push(cyl(V(0,-.92,-.44),V(0,-.60,-.47),.018,.016,'#202324'),cyl(V(0,-.61,-.47),V(.004,-.47,-.488),.022,.020,'#2a2f32',14),sph(.029,.004,-.462,-.488,'#30363a',1.05,.8,1.1),sph(.008,-.012,-.442,-.482,'#b3201a'),sph(.007,.016,-.442,-.486,'#c9cdcc'),box(.012,.03,.014,.004,-.49,-.514,'#a01813'));
 // 油門
 for(const s of[0,1])L.push(box(.028,.10,.03,-.36+s*.036,-.53,-.50,'#34393c'),sph(.022,-.36+s*.036,-.475,-.50,'#2c3235',.8,1,1.5));
 kadd(L)}
// 後視鏡
const mrt=new THREE.WebGLRenderTarget(384,192,{type:THREE.HalfFloatType,samples:4});const mL=[],mirM=new THREE.MeshBasicMaterial({map:mrt.texture,fog:false,color:0xd0d6d8});
for(const [a,rz,off] of[[0,0,.0],[-.82,.42,-.3],[.82,-.42,.3]]){const p=arc(-.46,a).multiplyScalar(.93);p.z=-.475;if(a==0)p.y-=.022;else p.y-=.02;const g=new THREE.Group();g.position.copy(p);g.rotation.set(-.22,-Math.sign(a)*.25,rz);const w=.15,h=.058;const fr=new THREE.Mesh(box(w+.014,h+.014,.016,0,0,-.009,'#1b1f21'),cm);const pg=new THREE.PlaneGeometry(w,h);const uv=pg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,cl(.5-(uv.getX(i)-.5)*.62-off*.55),uv.getY(i)*.9+.05);const q=new THREE.Mesh(pg,mirM);q.position.z=.0005;g.add(fr,q);K.add(g)}
// 儀表板 (每格重畫)
const PW=1536,PH=832;const pan=tex(PW,PH,()=>{});const psf=new THREE.Mesh(new THREE.PlaneGeometry(.86,.466,X?14:1,X?8:1),new THREE.MeshPhongMaterial({map:pan,emissiveMap:pan,emissive:0xffffff,emissiveIntensity:.35,shininess:30,specular:0x222222,fog:false}));psf.position.set(0,-.605,-.735);psf.rotation.x=-.20;psf.receiveShadow=true;K.add(psf);
const stat=document.createElement('canvas');stat.width=PW;stat.height=PH;const F=(x,s,b='600')=>x.font=`${b} ${s}px "Arial Narrow",Arial,sans-serif`;
const dial=(x,cx,cy,r,a0,a1,n,sub,lab,ttl)=>{x.fillStyle='#4a5154';x.beginPath();x.arc(cx,cy,r+13,0,7);x.fill();x.fillStyle='#15181a';x.beginPath();x.arc(cx,cy,r+5,0,7);x.fill();x.fillStyle='#050607';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.strokeStyle='#e9ece8';for(let i=0;i<=n*sub;i++){const a=mix(a0,a1,i/(n*sub)),k=i%sub==0;x.lineWidth=k?3.5:1.6;x.beginPath();x.moveTo(cx+Math.sin(a)*r*.95,cy-Math.cos(a)*r*.95);x.lineTo(cx+Math.sin(a)*r*(k?.8:.87),cy-Math.cos(a)*r*(k?.8:.87));x.stroke()}x.fillStyle='#eef0ec';x.textAlign='center';x.textBaseline='middle';F(x,r*.23);lab.forEach((s,i)=>{const a=mix(a0,a1,i/n);x.fillText(s,cx+Math.sin(a)*r*.62,cy-Math.cos(a)*r*.62)});F(x,r*.15);x.fillText(ttl,cx,cy+r*.36)};
const G=PI*.8;{const x=stat.getContext('2d');x.fillStyle='#3c4447';x.fillRect(0,0,PW,PH);for(let i=0;i<5000;i++){x.fillStyle=`rgba(${R()<.5?0:255},${R()<.5?0:255},255,.018)`;x.fillRect(R()*PW,R()*PH,RR(1,5),RR(1,3))}

 const P=(a,b,w,h,c='#15181a')=>{x.fillStyle=c;x.fillRect(a,b,w,h)},Tx=(s,a,b,z,c='#e6e9e4')=>{x.fillStyle=c;F(x,z);x.textAlign='center';x.textBaseline='middle';x.fillText(s,a,b)};
 x.strokeStyle='#23292b';x.lineWidth=4;for(const r of[[20,60,418,402],[1098,60,418,402],[236,474,214,340],[1096,474,204,340]])x.strokeRect(...r);
 for(const [a,b] of[[34,76],[424,76],[34,448],[424,448],[1112,76],[1502,76],[1112,448],[1502,448],[248,488],[438,488],[1108,488],[1288,488]]){x.fillStyle='#878e90';x.beginPath();x.arc(a,b,7,0,7);x.fill();x.strokeStyle='#2a2f31';x.lineWidth=2.5;x.beginPath();x.moveTo(a-4,b-4);x.lineTo(a+4,b+4);x.stroke()}
 // 左: 升降率, 馬赫, 空速, 高度
 dial(x,122,182,60,-G*1.1,G*1.1,6,4,['6','4','2','0','2','4','6'],'VERT');dial(x,316,176,84,-G,G,8,5,['0','.3','.6','.9','1.2','1.5','1.8','2.1','2.4'],'MACH');dial(x,130,360,82,-G,G,8,5,['0','1','2','3','4','5','6','7','8'],'KNOTS');dial(x,328,362,84,0,2*PI,10,5,['0','1','2','3','4','5','6','7','8','9',''],'');
 // 左下: 發動機直條表
 P(244,500,198,300,'#0a0c0d');['RPM','TIT','FF'].forEach((s,i)=>{Tx(s,278+i*65,784,18);for(let k=0;k<=10;k++){x.fillStyle='#cfd4d0';x.fillRect(272+i*65,516+k*25,12,k%5?1.5:3)}});
 for(const [a,b,t] of[[70,540,'OIL'],[160,540,'OIL'],[70,640,'NOZ'],[160,640,'NOZ']])dial(x,a,b,30,-G,G,4,2,['','','','',''],t);
 // 中上: 武器面板
 P(452,20,632,176,'#101314');x.strokeStyle='#343a3c';x.lineWidth=3;x.strokeRect(452,20,632,176);
 P(462,40,40,140,'#0c1a55');for(let k=0;k<=12;k++){x.fillStyle='#dfe6ff';x.fillRect(464,46+k*10.5,k%3?10:18,2)}Tx('AOA',482,190,11);
 x.save();x.beginPath();x.rect(522,58,44,58);x.clip();P(522,58,44,58,'#b3261c');x.strokeStyle='#e9e4da';x.lineWidth=7;for(let k=-3;k<8;k++){x.beginPath();x.moveTo(516,58+k*18);x.lineTo(574,30+k*18);x.stroke()}x.restore();
 x.save();x.beginPath();x.rect(1010,46,40,74);x.clip();P(1010,46,40,74,'#b3261c');x.strokeStyle='#e9e4da';x.lineWidth=7;for(let k=-3;k<9;k++){x.beginPath();x.moveTo(1004,46+k*18);x.lineTo(1058,18+k*18);x.stroke()}x.restore();
 [['GUN RATE','HIGH'],['SW COOL','OFF'],['MSL PREP','OFF']].forEach(([a,b],i)=>{Tx(a,655+i*105,46,15);P(615+i*105,58,80,36,'#050606');Tx(b,655+i*105,77,17,'#5a2620')});Tx('MASTER ARM',955,42,13);Tx('SAFE',955,80,17,'#8c9496');Tx('ACM',544,132,14);
 ['1A','1B','3','4','','','5','6','8B','8A'].forEach((s,i)=>{if(!s)return;const a=590+i*47-(i>5?0:18);P(a-16,134,32,22,'#050606');P(a-11,139,22,11,'#c9cdca');Tx(s,a,172,15)});
 P(748,104,88,62,'#2a2f31');P(756,112,72,46,'#030404');
 // 中: VDI 與兩側警示燈
 P(530,206,476,352,'#1b1f21');P(556,218,424,328,'#050706');P(548,572,440,260,'#1b1f21');
 const wl=['WHEELS','BRAKES','ACLS','AUTO PLT','REF','AUTO THR','CANOPY'],wr=['SAM','WING SWP','REDUCE SPD','ALT LOW','L STALL','R STALL','MASTER'];for(let i=0;i<7;i++)for(const s of[0,1]){const a=s?1010:454;P(a,212+i*48,72,40,'#0b0d0e');Tx((s?wr:wl)[i],a+36,233+i*48,12.5,'#6d6a58')}
 for(let i=0;i<4;i++)for(const s of[0,1]){x.fillStyle='#8f9698';x.beginPath();x.arc(s?1028:508,610+i*50,13,0,7);x.fill();x.fillStyle='#34393b';x.beginPath();x.arc(s?1028:508,610+i*50,8,0,7);x.fill()}
 // 右: 備用姿態儀, 加速度, 羅盤, 時鐘
 dial(x,1186,178,60,-G,G,1,1,['',''],'');dial(x,1390,178,60,-G,G,8,2,['-2','','1','','4','','7','','9'],'ACCEL');dial(x,1196,362,84,0,2*PI,1,1,['',''],'');dial(x,1396,352,62,0,2*PI,12,5,['12','','','3','','','6','','','9','','',''],'');
 P(1106,500,184,300,'#0b0d0e');Tx('FUEL QTY',1198,520,18);P(1150,536,96,34,'#000');P(1116,586,72,28,'#000');P(1208,586,72,28,'#000');for(let k=0;k<=10;k++){P(1190,632+k*15,16,k%5?1.5:3,'#cfd4d0')}Tx('LBS X1000',1198,792,13);
 dial(x,1360,540,42,-G,G,4,4,['','5','10','15',''],'OXY');dial(x,1360,660,42,-G,G,4,4,['','1','2','3',''],'HYD')}
const needle=(x,cx,cy,r,a,w=6,c='#f5f7f2')=>{x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=c;x.beginPath();x.moveTo(-w,r*.2);x.lineTo(-w*.5,-r*.82);x.lineTo(0,-r*.92);x.lineTo(w*.5,-r*.82);x.lineTo(w,r*.2);x.fill();x.fillStyle='#24292b';x.beginPath();x.arc(0,0,r*.13,0,7);x.fill();x.restore()};
const drawPanel=s=>{const x=pan.ctx;x.drawImage(stat,0,0);x.textAlign='center';x.textBaseline='middle';const g=(v,m)=>mix(-G,G,cl(v/m));needle(x,130,360,82,g(s.kts,800));needle(x,328,362,84,(s.ft%1000)/1000*2*PI);

 x.fillStyle='#000';x.fillRect(282,338,92,32);x.fillStyle='#fff';F(x,27,'700');x.fillText(String(Math.round(s.ft/20)*20).padStart(5,'0'),328,355);
 needle(x,122,182,60,mix(-G*1.1,G*1.1,cl(.5+s.fpm/12000)));needle(x,316,176,84,g(s.mach,2.4));needle(x,1390,178,60,g(s.g+2,11));const c=s.t+10*3600+8*60;needle(x,1396,352,62,(c/43200)*2*PI,5);needle(x,1396,352,62,(c/3600)*2*PI,3.5);needle(x,1396,352,62,(Math.floor(c)%60)/60*2*PI,1.6,'#ff5a3a');
 // 直條表
 [s.rpm,s.rpm*.86,s.ff].forEach((v,i)=>{for(const q of[0,1]){const h=250*cl(v+(q?.012:0)),a=254+i*65+q*32;x.fillStyle='#1b2022';x.fillRect(a,516,14,250);x.fillStyle=i==2?'#ffd44d':'#eef2ee';x.fillRect(a,766-h,14,h)}});
 for(const [a,b,v] of[[70,540,.5],[160,540,.52],[70,640,s.ab>.3?.95:.25],[160,640,s.ab>.3?.93:.27]])needle(x,a,b,30,g(v,1),3);
 // 側滑儀, 攻角
 x.strokeStyle='#e9ece8';x.lineWidth=5;x.beginPath();x.arc(792,86,58,PI*.36,PI*.64);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(792,144,7,0,7);x.fill();x.fillRect(792-6+cl(s.roll*60,-18,18),116,12,14);
 x.fillStyle='#fff';x.fillRect(486,46+126*(1-cl(.30+(s.pitch-s.gam)*2.2)),14,5);
 // 備用姿態儀
 x.save();x.beginPath();x.arc(1186,178,54,0,7);x.clip();x.translate(1186,178);x.rotate(s.roll);{const o=s.pitch/D2*1.5;x.fillStyle='#aeb6ba';x.fillRect(-80,-120+o,160,120);x.fillStyle='#17191a';x.fillRect(-80,o,160,120);x.fillStyle='#fff';x.fillRect(-80,o-1.5,160,3);for(const k of[-2,-1,1,2]){x.fillStyle=k>0?'#17191a':'#eee';x.fillRect(-14,o-k*15,28,2)}}x.restore();x.fillStyle='#ff9d2e';x.fillRect(1146,176,26,5);x.fillRect(1200,176,26,5);
 // 羅盤
 x.save();x.translate(1196,362);x.save();x.rotate(-s.hdg*D2);x.fillStyle='#eef0ec';for(let k=0;k<72;k++){x.save();x.rotate(k*5*D2);x.fillRect(-1.2,-80,2.4,k%2?7:12);if(k%6==0){F(x,19);x.fillText(['N','3','6','E','12','15','S','21','24','W','30','33'][k/6],0,-56)}x.restore()}x.rotate(40*D2);x.fillRect(-2.5,-44,5,88);x.beginPath();x.moveTo(-9,-34);x.lineTo(0,-50);x.lineTo(9,-34);x.fill();x.restore();x.beginPath();x.moveTo(-7,-90);x.lineTo(7,-90);x.lineTo(0,-76);x.fill();x.restore();
 // 油量
 const fq=16.2-s.t*.012;x.fillStyle='#fff';F(x,25,'700');x.fillText(String(Math.round(fq*100)*10),1198,554);F(x,20,'700');x.fillText(String(Math.round(fq*50)*10),1152,601);x.fillText(String(Math.round(fq*50)*10),1244,601);for(const q of[0,1]){const h=150*fq/20;x.fillStyle='#1b2022';x.fillRect(1170+q*40,632,14,150);x.fillStyle='#eef2ee';x.fillRect(1170+q*40,782-h,14,h)}needle(x,1360,540,42,g(16,20),4);needle(x,1360,660,42,g(3,4),4);
 if(s.gear>.02||s.flap>.5){x.fillStyle='#7dff9a';F(x,13);if(s.gear>.95)x.fillText('WHEELS',490,233)}
 // VDI 姿態
 x.save();x.beginPath();x.rect(556,218,424,328);x.clip();x.translate(768,382);x.rotate(s.roll);const o=s.pitch/D2*7.2;x.fillStyle='#123c2a';x.fillRect(-500,-600+o,1000,600);x.fillStyle='#04120b';x.fillRect(-500,o,1000,600);x.strokeStyle='#62ff9a';x.fillStyle='#62ff9a';x.lineWidth=4;x.beginPath();x.moveTo(-500,o);x.lineTo(500,o);x.stroke();x.lineWidth=2.5;F(x,20);for(let k=-6;k<=6;k++){if(!k)continue;const yy=o-k*72;x.beginPath();x.moveTo(-70,yy);x.lineTo(70,yy);x.stroke();x.fillText(Math.abs(k*10),92,yy)}x.restore();x.strokeStyle='#d6ffe4';x.lineWidth=6;x.beginPath();x.moveTo(690,382);x.lineTo(742,382);x.lineTo(768,400);x.lineTo(794,382);x.lineTo(846,382);x.stroke();
 // HSD 羅盤
 x.save();x.beginPath();x.rect(562,584,412,248);x.clip();x.fillStyle='#03100a';x.fillRect(562,584,412,248);x.translate(768,722);x.strokeStyle=x.fillStyle='#62ff9a';x.save();x.rotate(-s.hdg*D2);x.lineWidth=2.5;x.beginPath();x.arc(0,0,126,0,7);x.stroke();F(x,22);for(let k=0;k<36;k++){x.save();x.rotate(k*10*D2);x.beginPath();x.moveTo(0,-126);x.lineTo(0,k%3?-116:-108);x.stroke();if(k%3==0)x.fillText(['N','3','6','E','12','15','S','21','24','W','30','33'][k/3],0,-92);x.restore()}x.restore();x.lineWidth=4;x.beginPath();x.moveTo(0,-22);x.lineTo(0,24);x.moveTo(-20,2);x.lineTo(20,2);x.moveTo(-9,20);x.lineTo(9,20);x.stroke();x.beginPath();x.moveTo(0,-128);x.lineTo(-8,-143);x.lineTo(8,-143);x.fill();x.restore();
if(FT7)FT7.panel(x);pan.needsUpdate=true};
// 抬頭顯示器: 光學無限遠
const HP=1024,HT=.27;const hud=tex(HP,HP,()=>{});hud.colorSpace=THREE.NoColorSpace;const hm=new THREE.Mesh(new THREE.PlaneGeometry(HT*2*60,HT*2*60),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:hud},k:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D m;uniform float k;void main(){float a=${X?'pow(texture2D(m,v).g,.55)':'texture2D(m,v).g'};float h=0.;for(int i=0;i<8;i++){float q=float(i)*.7854;h=max(h,texture2D(m,v+vec2(cos(q),sin(q))*.0035).g);}gl_FragColor=vec4(mix(vec3(.0,.05,.02),mix(vec3(.05,1.2,.26),vec3(.0,.60,.09),k),a),max(a,h*mix(.6,.85,k)));}`}));hm.position.set(0,-.02*60,-60);hm.renderOrder=8;K.add(hm);
const drawHud=s=>{const x=hud.ctx,deg=D2/HT*HP/2;x.clearRect(0,0,HP,HP);x.fillStyle='#000';x.fillRect(0,0,HP,HP);x.save();x.beginPath();x.ellipse(512,512,500,505,0,0,7);x.clip();x.strokeStyle=x.fillStyle='#fff';x.textBaseline='middle';x.textAlign='center';
 const y0=512-.02/HT*512;x.save();x.beginPath();x.rect(190,150,644,790);x.clip();x.translate(512,y0);x.rotate(s.roll);const P=s.pitch/D2;for(let k=-30;k<=60;k+=10){const yy=Math.tan((P-k)*D2)/HT*512;if(Math.abs(yy)>600)continue;x.lineWidth=k?7:9;x.setLineDash(k<0?[20,14]:[]);const w=k?150:190;x.beginPath();x.moveTo(-w,yy+(k?Math.sign(k)*18:0));x.lineTo(-w,yy);x.lineTo(-58,yy);x.moveTo(58,yy);x.lineTo(w,yy);x.lineTo(w,yy+(k?Math.sign(k)*18:0));x.stroke();if(k){F(x,46,'700');x.fillText(Math.abs(k),-w-34,yy);x.fillText(Math.abs(k),w+34,yy)}}x.setLineDash([]);x.restore();
 if(s.v>40){const yy=y0+Math.tan(s.pitch-s.gam)/HT*512;x.lineWidth=8;x.beginPath();x.arc(512,yy,17,0,7);x.moveTo(529,yy);x.lineTo(562,yy);x.moveTo(495,yy);x.lineTo(462,yy);x.moveTo(512,yy-17);x.lineTo(512,yy-36);x.stroke()}
 x.lineWidth=8;x.beginPath();x.moveTo(470,y0);x.lineTo(495,y0);x.lineTo(503,y0+13);x.lineTo(512,y0);x.lineTo(521,y0+13);x.lineTo(529,y0);x.lineTo(554,y0);x.stroke();
 F(x,66,'700');x.lineWidth=8;x.strokeRect(122,470,150,80);x.fillText(Math.round(s.kts),197,513);x.strokeRect(724,470,200,80);x.fillText(Math.round(s.ft/10)*10,824,513);F(x,46,'700');x.fillText('M '+(s.mach).toFixed(2),197,592);x.fillText('G '+s.g.toFixed(1),197,644);x.fillText((s.fpm>=0?'+':'-')+Math.abs(Math.round(s.fpm/100)*100),824,592);
 x.save();x.beginPath();x.rect(262,60,500,100);x.clip();for(let k=-40;k<=40;k+=5){const h=Math.round(s.hdg/5)*5+k,xx=512+(h-s.hdg)*13;x.beginPath();x.moveTo(xx,128);x.lineTo(xx,h%10?140:150);x.stroke();if(h%10==0){F(x,46,'700');x.fillText(String(((h+360)%360)/10).padStart(2,'0'),xx,100)}}x.restore();x.beginPath();x.moveTo(512,156);x.lineTo(500,176);x.lineTo(524,176);x.closePath();x.stroke();if(s.ab>.3&&(FM||s.t<130)){F(x,46,'700');x.fillText('A/B',197,FM?378:436)}if(FT7)FT7.hud(x,HT);x.restore();hud.needsUpdate=true};
// 玻璃與水珠
{const n=72,m=X?90:40,P=[],Uv=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const z=mix(-1.27,X?2.70:.15,j/m),a=mix(-PI/2,PI/2,i/n),p=X&&z>-.48?arcX(z,a):arc(Math.min(z,-.48),a);p.z=z;P.push(p.x,p.y,p.z);Uv.push(a*.46,(z+1.27)*1.1);if(i<n&&j<m){const q=j*(n+1)+i;ix.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}}for(let i=0;i<P.length;i+=3){P[i]*=1.06;P[i+1]=(P[i+1]+.24)*1.06-.232}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setIndex(ix);g.computeVertexNormals();
 const m2=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{T:U.T,wet:U.wet,flow:U.flow,up:U.up,amb:{value:V(1,1,1)},sd:{value:V(0,1,0)}},vertexShader:'varying vec2 u;varying vec3 n,e;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);e=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`varying vec2 u;varying vec3 n,e;uniform float wet,flow,up,T;uniform vec3 amb,sd;${NZ}
vec3 drop(vec2 p,float sc,float mv,float den,float el){p*=sc;p.y-=mv*sc;p.y/=el;p.x+=(n2(vec2(p.x*.7,p.y*.35))-.5)*.7*step(1.01,el);vec2 i=floor(p),f=fract(p)-.5;float r=h2(i+sc);vec2 o=(vec2(h2(i+3.1),h2(i+7.7))-.5)*.5;float rad=mix(.10,.30,h2(i+5.3))*step(r,den)*step(.004,den);vec2 d=(f-o)/max(rad,.001);d.y*=mix(1.,el*.55,step(1.01,el));float l=length(d);return vec3(d*step(l,1.)*step(.01,rad),smoothstep(1.,.72,l)*step(.01,rad));}
void main(){vec3 E=normalize(e);float fr=pow(1.-abs(dot(n,E)),3.);vec4 o=vec4(amb*(.35+.4*up),.035+.16*fr);
float gl=pow(max(dot(reflect(E,n),sd),0.),40.)*up;o.rgb+=vec3(1.,.9,.7)*gl*2.;o.a+=gl*.25;
float sm=n2(u*vec2(9.,5.))*n2(u*vec2(60.,14.));o.a+=pow(max(dot(E,sd),0.),14.)*up*sm*.22;
float st=smoothstep(.15,1.2,flow);vec3 a=drop(u,46.,0.,.42*wet*(1.-st*.75),1.),b=drop(u+.37,24.,flow,.34*wet,1.+st*3.2),c=drop(u+.71,85.,flow*.4,.5*wet,1.+st*1.2);
vec3 k=a.z>b.z?a:b;if(c.z>k.z)k=c;if(k.z>.01){float g=k.y*.5+.5;vec3 dc=amb*mix(.34,1.25,smoothstep(.1,.95,g));dc+=vec3(1.)*smoothstep(.35,.1,length(k.xy-vec2(-.35,-.4)))*amb*.9;float ed=smoothstep(.4,1.,length(k.xy));dc*=1.-.35*ed;o=mix(o,vec4(dc,.62),k.z*.85);}
gl_FragColor=o;}`}));m2.renderOrder=9;K.add(m2);K.glass=m2.material}
// 後視鏡用的自機
const own=f14(22,false,false,false);own.canopy.forEach(m=>m.visible=false);const Mir=new THREE.Scene();const hM=new THREE.HemisphereLight(0xffffff,0x667078,2);Mir.add(hM,own);

// ---- 360 版: 轉頭會看到的座艙後半段, 後座, 駕駛的身體, 自機的機翼與垂尾 ----
let rio=null;if(X){const L=[],FC='#3a4246',OD='#4c5239',GLV='#3c4030';
 for(const s of[-1,1]){L.push(...strip(u=>{const q=arcX(mix(.58,2.75,u),s*PI/2);return V(q.x+s*.012,q.y-.012,q.z)},24,.06,.045,FC));L.push(box(.02,.62,2.75,s*.475,-.58,1.52,'#394044'),box(.20,.05,2.0,s*.38,-.625,1.10,'#565e61'),box(.165,.03,1.9,s*.38,-.5875,1.10,'#141618'));for(let i=0;i<16;i++)for(let j=0;j<3;j++){const x=s*(.315+j*.05),z=.18+i*.11;L.push(i*3%7<3?cyl(V(x,-.575,z),V(x,-.56,z),.0085,.007,'#2c3032',10):box(.012,.012,.02,x,-.566,z,i%4?'#c9cdca':'#b3862a'))}}
 L.push(...strip(u=>arcX(.98,mix(-PI/2,PI/2,u)),40,.07,.034,FC),...strip(u=>arcX(2.70,mix(-PI/2,PI/2,u)),30,.12,.04,FC),box(1,.02,3.2,0,-1.1,1.3,'#0e1011'),box(.70,.04,.62,0,-.275,2.62,'#2a3033'),box(.92,.85,.03,0,-.68,2.35,'#23282a'));
 // 彈射椅 (駕駛, 後座)
 for(const z of[.0,1.72]){const h=z?.0:-.03;L.push(box(.40,.82,.09,0,-.62+h,z+.36,'#2b2f30',[-.10,0,0]),box(.27,.22,.13,0,-.11+h,z+.41,'#34393a',[-.10,0,0]),box(.21,.14,.03,0,-.10+h,z+.338,'#40372c',[-.10,0,0]));for(const s of[-1,1]){L.push(box(.035,.95,.05,s*.19,-.50+h,z+.46,'#6d7476',[-.10,0,0]));for(let i=0;i<14;i++){const f=k=>{const a=k/14*2*PI;return V(s*(.050-.036*Math.cos(a)),.028+h+.030*Math.sin(a),z+.395)};L.push(cyl(f(i),f(i+1),.0065,.0065,i%2?'#111':'#e3b515',7))}}}
 // 後座儀表罩
 L.push(box(.72,.20,.26,0,-.40,1.02,'#1c2022'),box(.60,.05,.34,0,-.29,1.04,'#22272a'));
 // 駕駛的身體: 坐姿, 右手握桿, 左手扶油門
 const cap=(a,b,r0,r1,c)=>[cyl(a,b,r0,r1,c,16),sph(r0,a.x,a.y,a.z,c),sph(r1,b.x,b.y,b.z,c)];
 L.push(sph(1,0,-.56,.19,OD,.185,.27,.115),sph(1,0,-.80,.12,OD,.19,.13,.16));for(const s of[-1,1]){L.push(...cap(V(s*.10,-.83,.10),V(s*.155,-.74,-.34),.088,.066,OD),...cap(V(s*.155,-.74,-.34),V(s*.17,-1.02,-.60),.062,.048,OD),sph(1,s*.17,-1.05,-.68,'#17160f',.05,.045,.13),box(.045,.40,.012,s*.085,-.50,.076,'#23271c',[.10,0,0]))}
 L.push(box(.10,.055,.03,0,-.62,.060,'#8d9496'),box(.13,.012,.19,.142,-.688,-.18,'#20231f',[.20,-.1,0]),box(.115,.004,.165,.142,-.680,-.18,'#e8e6da',[.20,-.1,0]));for(let i=0;i<6;i++)L.push(box(.085,.001,.004,.142,-.6775+.2*(.05-i*.02),-.13-i*.02,'#7a7d78',[.20,-.1,0]));
 L.push(...cap(V(.215,-.36,.18),V(.285,-.60,-.06),.060,.048,OD),...cap(V(.285,-.60,-.06),V(.045,-.525,-.405),.046,.034,OD),sph(1,.022,-.498,-.455,GLV,.036,.050,.042),...cap(V(-.215,-.36,.18),V(-.300,-.585,-.06),.060,.048,OD),...cap(V(-.300,-.585,-.06),V(-.335,-.485,-.42),.046,.034,OD),sph(1,-.340,-.462,-.475,GLV,.044,.026,.052));
 for(let i=0;i<4;i++)L.push(cyl(V(.040-.004*i,-.478-.013*i,-.478),V(-.018,-.480-.013*i,-.500),.0095,.0085,GLV,8),cyl(V(-.365+i*.017,-.458,-.51),V(-.365+i*.017,-.470,-.545),.0095,.0085,GLV,8));
 kadd(L);
 // 後座雷達官: 頭會左右看
 {const Q=[sph(1,0,-.42,1.86,OD,.20,.28,.13),sph(1,0,-.22,1.86,OD,.215,.08,.10),box(.05,.38,.014,-.09,-.38,1.735,'#23271c'),box(.05,.38,.014,.09,-.38,1.735,'#23271c')];for(const s of[-1,1])Q.push(...cap(V(s*.24,-.24,1.84),V(s*.31,-.48,1.62),.060,.048,OD),...cap(V(s*.31,-.48,1.62),V(s*.16,-.46,1.32),.046,.035,OD),sph(.045,s*.15,-.45,1.27,GLV));kadd(Q);
  rio=new THREE.Group();rio.position.set(0,-.10,1.86);const h=new THREE.Mesh(mrg([sph(1,0,.115,-.01,'#e6e6df',.128,.140,.150),sph(1,0,.105,-.045,'#0d1013',.112,.070,.118),sph(1,0,.035,-.115,'#2b2f2a',.052,.055,.055),cyl(V(0,.02,-.15),V(.05,-.14,-.10),.018,.018,'#2f332d',10),box(.03,.07,.20,0,.235,-.01,'#b3261e',[.0,0,0]),sph(1,.118,.08,.0,'#d8d8d0',.022,.045,.045),sph(1,-.118,.08,.0,'#d8d8d0',.022,.045,.045),cyl(V(0,-.08,.01),V(0,.0,.0),.055,.055,'#b98562',12)]),cm);rio.add(h);K.add(rio)}
 // 自機外觀: 挖掉座艙開口與機鼻 (機鼻由座艙模型畫)
 const me=f14(22,false,false,false);me.canopy.forEach(m=>m.visible=false);const om=planeMat(),o0=om.onBeforeCompile;om.onBeforeCompile=q=>{o0(q);q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>','if(vOP.z<-5.75||(abs(vOP.x)<.49&&vOP.y>-.30&&vOP.z<-1.80))discard;\n#include <color_fragment>')};om.customProgramCacheKey=()=>'planeOwn';me.children[0].material=om;me.position.set(0,-.95,4.55);K.add(me)}
// 空戰 (要在 360 材質處理之前加入場景)
const quatAt=t=>{const s=st(t);return new THREE.Quaternion().setFromEuler(new THREE.Euler(pit(t),s[3],rol(t),'YXZ'))};
const FT7=FM?FM.makeFight({THREE,V,C,B,K,X,U,body,foil,mrg,box,cyl,sph,planeMat,pm,puffT,tex,st,quatAt,rd}):null;
// ---- 鏡頭與後製 ----
const TX=1.0,TY=1.06,cam=new THREE.PerspectiveCamera(50,1,.12,70000);const setP=(n,f)=>{cam.near=n;cam.far=f;cam.projectionMatrix.makePerspective(-TX*n,TX*n,TY*n,-TY*n,n,f);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()};cam.updateProjectionMatrix=()=>{};
const PXU=EW/1.5,rw=Math.round(TX*2*PXU),rh=Math.round(TY*2*PXU);const hf={type:THREE.HalfFloatType};const rt=new THREE.WebGLRenderTarget(X?8:rw,X?8:rh,{...hf,samples:4}),crt=new THREE.WebGLRenderTarget(Math.round(rw/3.2),Math.round(rh/3.2),{...hf,depthBuffer:false}),mcr=new THREE.WebGLRenderTarget(128,64,{...hf,depthBuffer:false});
const mk=()=>new THREE.WebGLRenderTarget(rw>>3,rh>>3,{...hf,depthBuffer:false}),b1=mk(),b2=mk();const mcam=new THREE.PerspectiveCamera(58,2,.3,70000);mcam.updateProjectionMatrix();
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);const quad=(m,t)=>{qm.material=m;rd.setRenderTarget(t);rd.render(qs,qc)};const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const blur=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:null},d:{value:new THREE.Vector2()},th:{value:0}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)/26.);vec3 c=min(texture2D(t,v+d*float(i)).rgb,vec3(9.));s+=k*(th>0.?max(c-th,0.):c);w+=k;}gl_FragColor=vec4(s/w,1.);}`});
const post=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:rt.texture},b:{value:b1.texture},fade:{value:1},ex:{value:1}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t,b;uniform float fade,ex;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 p=(v-.5)*vec2(1.5,${(1.5*H2/EW).toFixed(5)});float r=dot(p,p);vec2 u=p*(1.+.18*r+.06*r*r)/vec2(${(TX*2).toFixed(3)},${(TY*2).toFixed(3)})+.5;vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*.42;c=aces(c*ex);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.06);
vec2 e=abs(v-.5)*2.;float m=(1.-smoothstep(.965,1.,e.x))*(1.-smoothstep(.965,1.,e.y))*(1.-smoothstep(1.02,1.10,length(p)));gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2))*m*fade,1.);}`});
// 360 度立體: 座艙固定不動 (正前方 = 機鼻), 外面的世界隨飛機傾斜. 原因: 有固定的座艙當參考比較不會暈
let pano=null;if(X){const OU=P3.OU,FT=1.03,FS=Math.round(W2/PI*FT/8)*8,E3=H2/2,wr={...hf,depthBuffer:false,wrapS:THREE.RepeatWrapping};
 for(const g of[A,B])g.traverse(o=>{const m=o.material;if(!m||!m.isShaderMaterial||m===sea.material)return;let q=m.vertexShader;if(q.includes('ods('))return;if(q.includes('attribute vec4 ip'))q=q.replace('p.xy+=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*ip.w;gl_Position=projectionMatrix*p;','vec3 dd=normalize(p.xyz),rr=normalize(cross(dd,uUp)+vec3(1e-5)),uu=cross(rr,dd);vec2 cc=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*ip.w;p.xyz+=rr*cc.x+uu*cc.y;gl_Position=projectionMatrix*vec4(ods((p).xyz),1.);');
  q=q.replace('gl_Position=projectionMatrix*viewMatrix*vec4(r,1.);','gl_Position=projectionMatrix*vec4(ods((viewMatrix*vec4(r,1.)).xyz),1.);').replace('gl_Position=projectionMatrix*viewMatrix*w;','gl_Position=projectionMatrix*vec4(ods((viewMatrix*w).xyz),1.);');m.vertexShader=q});
 sea.material.userData.sky=true;P3.prepare({traverse(f){A.traverse(f);B.traverse(f)}},[deckMesh]);
 // 座艙的大三角形切小
 K.traverse(o=>{if(o.isMesh&&o.material===cm&&!o.isInstancedMesh){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;o.geometry=new TM(.16,8).modify(g)}});
 const mkF=n=>new THREE.WebGLRenderTarget(n,n,{...hf,samples:4,depthTexture:new THREE.DepthTexture(n,n,THREE.UnsignedIntType)}),F0=mkF(FS),F1=mkF(Math.round(FS*.7/8)*8),ceq=new THREE.WebGLRenderTarget(Math.round(W2/3),Math.round(E3/3),wr),eq=new THREE.WebGLRenderTarget(W2,E3,wr),g1=new THREE.WebGLRenderTarget(W2>>3,E3>>3,wr),g2=g1.clone();
 const cm3=cloudM.clone();cm3.uniforms={...cloudM.uniforms,rot:{value:new THREE.Matrix3()}};cm3.fragmentShader=cm3.fragmentShader.replace('vec2 q=mix(tn.xz,tn.yw,v);vec3 d=normalize(rot*vec3(q,-1.));','float lo=(v.x-.5)*6.28318531,la=(v.y-.5)*3.14159265;vec3 d=normalize(rot*vec3(sin(lo)*cos(la),sin(la),-cos(lo)*cos(la)));');
 const upX=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{m:{value:ceq.texture},fr:{value:new THREE.Matrix3()}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D m;uniform mat3 fr;void main(){vec3 d=normalize(fr*vec3((v*2.-1.)*${FT},-1.));vec2 u=vec2(atan(d.x,-d.z)/6.28318531+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);vec2 e=vec2(1./float(${ceq.width})/max(.08,sqrt(1.-d.y*d.y)),1./float(${ceq.height}));vec4 s=texture2D(m,u)*.28;for(int i=0;i<8;i++){float a=float(i)*.7854;s+=texture2D(m,u+vec2(cos(a),sin(a))*e*(i%2==0?.8:1.35))*.09;}gl_FragColor=s;}`});
 const face=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:null},m:{value:new THREE.Matrix3()}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t;uniform mat3 m;void main(){float lo=(v.x-.5)*6.28318531,la=(v.y-.5)*3.14159265;vec3 q=m*vec3(sin(lo)*cos(la),sin(la),-cos(lo)*cos(la));float k=-q.z;if(k<=0.||max(abs(q.x),abs(q.y))>k*1.0008)discard;gl_FragColor=vec4(texture2D(t,q.xy/k/${FT}*.5+.5).rgb,1.);}`});
 const bl3=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:null},d:{value:new THREE.Vector2()},th:{value:0}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;vec2 e=d;if(d.x>0.)e.x/=max(cos((v.y-.5)*3.14159),.12);for(int i=-9;i<=9;i++){float k=exp(-float(i*i)/26.);vec3 c=min(texture2D(t,v+e*float(i)).rgb,vec3(9.));s+=k*(th>0.?max(c-th,0.):c);w+=k;}gl_FragColor=vec4(s/w,1.);}`});
 const po=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:eq.texture},b:{value:g1.texture},fade:post.uniforms.fade,ex:post.uniforms.ex},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t,b;uniform float fade,ex;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.42;c=aces(c*ex);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.06);gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2))*fade+(h1(gl_FragCoord.xy)-.5)/255.,1.);}`});
 const FQ=[[0,0],[0,PI/2],[0,-PI/2],[0,PI],[PI/2,0],[-PI/2,0]].map(([a,b])=>{const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(a,b,0,'YXZ')),i=q.clone().invert(),M=z=>new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(z));return{q,fr:M(q),m:M(i),up:V(0,1,0).applyQuaternion(i)}}),pc=new THREE.PerspectiveCamera(90,1,.12,70000);pc.updateProjectionMatrix=()=>{};const sp=(n,f)=>{pc.near=n;pc.far=f;pc.projectionMatrix.makePerspective(-FT*n,FT*n,FT*n,-FT*n,n,f);pc.projectionMatrixInverse.copy(pc.projectionMatrix).invert()};
 pano=(att,before,low)=>{cm3.uniforms.rot.value.setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(att));rd.setRenderTarget(ceq);rd.clear();quad(cm3,ceq);pc.position.set(0,0,0);rd.shadowMap.autoUpdate=true;
  for(const e of[0,1]){OU.uI.value=(e-.5)*.064;for(const [fi,F] of FQ.entries()){const r=fi<4?F0:F1;pc.quaternion.copy(att).multiply(F.q);pc.updateMatrixWorld(true);OU.uUp.value.copy(F.up);sp(1.2,70000);
    cloudM.uniforms.rot.value.setFromMatrix4(pc.matrixWorld);cloudM.uniforms.tn.value.set(-FT,FT,-FT,FT);rd.setRenderTarget(r);rd.clear();quad(bgM,r);if(before)rd.render(A,pc);upX.uniforms.fr.value=F.fr;quad(upX,r);if(low&&!before){rd.clearDepth();rd.render(A,pc)}
    sp(.09,30000);rd.setRenderTarget(r);rd.clearDepth();rd.render(B,pc);rd.shadowMap.autoUpdate=false;
    face.uniforms.t.value=r.texture;face.uniforms.m.value=F.m;const h0=Math.floor(E3*.25)-1,h1=Math.ceil(E3*.5)+2,p=Math.ceil(E3*.31),W=W2,R=[[[W*.375-1,h0,W*.25+2,h1]],[[W*.125-1,h0,W*.25+2,h1]],[[W*.625-1,h0,W*.25+2,h1]],[[0,h0,W*.125+1,h1],[W*.875-1,h0,W*.125+1,h1]],[[0,E3-p,W,p]],[[0,0,W,p]]][fi];for(const q of R){eq.scissor.set(...q);eq.scissorTest=true;quad(face,eq)}eq.scissorTest=false}
   const bl=(a,b,dx,dy,th)=>{bl3.uniforms.t.value=a.texture;bl3.uniforms.d.value.set(dx,dy);bl3.uniforms.th.value=th;quad(bl3,b)};bl(eq,g2,1/g1.width,0,1.25);bl(g2,g1,0,1/g1.height,0);
   const y=e?0:E3;rd.setRenderTarget(null);rd.setViewport(0,y,W2,E3);rd.setScissor(0,y,W2,E3);rd.setScissorTest(true);qm.material=po;rd.render(qs,qc);rd.setScissorTest(false);rd.setViewport(0,0,W2,H2)}OU.uI.value=0;rd.shadowMap.autoUpdate=true}}
const m3=new THREE.Matrix4(),att=new THREE.Quaternion();
const posAt=t=>{const s=st(t);return V(s[0],s[1],s[2])};
// 僚機相對位置 (右,上,前), 以航向為準
// 出雲後 (196~226 秒) 靠近到約 35 公尺, 看得清楚中隊塗裝
const wgOff=t=>V(key(t,[[84,-75],[104,-26],[122,-22],[196,-21],[208,-13.5],[226,-13]]),key(t,[[84,-14],[104,1],[122,2.2],[196,2.4],[208,1.7],[228,1.8]])+.35*Math.sin(t*.5),key(t,[[84,-60],[104,47],[122,44],[196,43],[208,33],[226,33]])+.6*Math.sin(t*.33));
// 僚機狀態 {p 世界座標, h 航向, r 滾轉, q 俯仰}. WB 秒後脫離編隊: 左傾轉彎, 慢慢飛遠變小
const WB=248,wfm=t=>{const s=st(t),o=wgOff(t),p=V(o.x,o.y,-o.z).applyAxisAngle(V(0,1,0),s[3]);p.y+=o.z*Math.tan(gam(t));return{p:p.add(V(s[0],s[1],s[2])),h:s[3],r:rol(t-.35)+.02*Math.sin(t*.7),q:pit(t)-.01}};
const WT=[];{const a=wfm(WB),b=wfm(WB+.05),p=a.p.clone(),v0=b.p.clone().sub(a.p).multiplyScalar(20);let h=a.h,vh=Math.hypot(v0.x,v0.z);const dh=Math.atan2(-v0.x,-v0.z)-a.h,hT=st(258)[3]+4.8*D2;let r=a.r;for(let i=0;i<=(DUR+1-WB)*60;i++){const t=WB+i/60;WT.push([p.x,p.y,p.z,h,r]);
 // 左傾約 30 度轉彎, 再加速往左前方飛遠 (留在左前方視野內, 不用一直轉頭找)
 r+=cl(cl((hT-h)*4.5,0,30*D2)-r,-.30/60,.30/60);h+=9.81*Math.tan(r)/vh*1.75/60;const v=vh*mix(1,1.058,ss(WB+1,WB+14,t)),d=h+dh*(1-ss(WB,WB+6,t));p.x-=Math.sin(d)*v/60;p.z-=Math.cos(d)*v/60;p.y+=(v0.y*(1-ss(WB,WB+5,t))+3.5*ss(WB+2,WB+9,t))/60}}
const wst=t=>{if(t<=WB)return wfm(t);const f=Math.min((t-WB)*60,WT.length-1.01),i=Math.floor(f),k=f-i,a=WT[i],b=WT[i+1],m=a.map((q,j)=>mix(q,b[j],k));return{p:V(m[0],m[1],m[2]),h:m[3],r:m[4],q:mix(pit(WB)-.01,3.2*D2,ss(WB,WB+5,t))}};
const shake=(t,s)=>V(Math.sin(t*61+s)*.6+Math.sin(t*97+s*2),Math.sin(t*73+s*3)+.6*Math.sin(t*113),0);

function frame(t){const s=st(t),p=V(s[0],s[1],s[2]),v=spd(t),u=up(t),tk=FM?295:t;   // tk: 只看時間的光線與天候設定, 空戰片一律用高空的值
 U.T.value=t;U.up.value=u;U.wet.value=key(tk,[[0,.85],[66,1],[90,.55],[118,.5],[126,1],[172,1],[184,.45],[194,0]]);U.flow.value=s[4];
 const ab=t<130?ss(47,49,t):1-0*t;const abOn=FM?ss(104,106,t)*(1-ss(172,176,t)):t<130?ab*(1-ss(118,128,t)):0;att.copy(quatAt(t));
 // 震動只給座艙, 幅度 1~3 mm
 const sk=FM?FT7.shake(t):.0004*ss(47,49,t)*(1-ss(64,65,t))+.0022*ss(64.9,65.1,t)*(1-ss(67.3,68.4,t))+.0006*ss(122,130,t)*(1-ss(172,182,t));const so=shake(t,1).multiplyScalar(sk);
 K.quaternion.copy(att);K.position.copy(so).applyQuaternion(att);
 const fpm=(showAlt(posAt(t+.25).y)-showAlt(posAt(Math.max(0,t-.25)).y))/.5*196.85;const kts=v*1.944;const gg=!FM&&t>LA&&t<LA+2.5?1.0:1/Math.cos(rol(t))+(gam(t+.3)-gam(t-.3))/.6*v/9.81;
 const S0={t,v,kts,ft:Math.max(0,showAlt(p.y)-(t<LA?0:0))*3.2808,fpm,mach:v/mix(340,300,ss(0,10000,showAlt(p.y))),g:gg,pitch:pit(t),gam:v<40?0:gam(t),roll:rol(t),hdg:((350-s[3]/D2)%360+360)%360,gear:FM?0:1-ss(74,79,t),flap:!FM&&t<84?1:0,rpm:FM?.88+.1*abOn:.62+.36*ss(44,48,t)-.1*ss(120,135,t),ff:FM?.42+.5*abOn:.2+.72*ss(47,49,t)-.5*ss(118,128,t),ab:abOn};if(FT7)FT7.update(t,p,att);drawPanel(S0);drawHud(S0);
 // 光線
 const inC=ss(BASE-60,BASE+260,p.y)*(1-u);const br=key(tk,[[0,1],[112,1],[128,.80],[150,.9],[172,1.35],[182,2.0],[190,1.7]]);
 const sunO=ss(2480,2720,p.y);hB.color.setRGB(mix(.80,.62,u),mix(.88,.80,u),mix(.95,1.05,u));hB.groundColor.setRGB(mix(.40,.62,u),mix(.43,.66,u),mix(.46,.70,u));hB.intensity=2.3*br*mix(1,.62,u);sB.intensity=5.2*sunO;sB.position.copy(SUN).multiplyScalar(4);sB.target.position.set(0,0,0);
 K.glass.uniforms.amb.value.set(.50,.55,.60).multiplyScalar(br*mix(1,1.1,u));K.glass.uniforms.sd.value.copy(SUN);hm.material.uniforms.k.value=Math.max(u,inC*.6);psf.material.emissiveIntensity=mix(.55,.22,u);
 // 僚機
 const ws=wst(t),wq=new THREE.Quaternion().setFromEuler(new THREE.Euler(ws.q,ws.h,ws.r,'YXZ')),wp=ws.p.clone().sub(p);wing.position.copy(wp);wing.quaternion.copy(wq);wing.visible=!FM&&t>84;wing.flame.uniforms.a.value=1-ss(124,150,t)+.9*ss(WB+1,WB+2.5,t);const wd=wp.length();
 const cloudHere=ss(BASE-30,BASE+140,p.y)*(1-ss(2380,2620,p.y));B.fog.near=mix(.00013*(1-u),.017,cloudHere);{const k=br*.36;B.fog.color.setRGB(mix(.43,k*1.0,cloudHere),mix(.47,k*1.08,cloudHere),mix(.51,k*1.17,cloudHere))}
 // 凝結尾
 {const on=FM?0:ss(208,216,t);for(let i=0;i<NC;i++){const e=Math.floor(i/2),sd=i%2?1:-1,f=(e+1)/(NC/2),age=1.1*Math.pow(f,1.35);const tt=t-age,wo=wst(tt),w=V(sd*1.45,-.33,9.7).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,wo.h,wo.r,'YXZ'))).add(wo.p).sub(p);const nz=.5+.5*Math.sin(tt*37+sd)*Math.sin(tt*23.7);trail.ip.setXYZW(i,w.x+.15*nz,w.y+.2*(nz-.5),w.z,.85+age*2.6+.22*nz);const a=on*(.13+.05*nz)*ss(.02,.10,age)*(1-ss(.7,1.08,age));trail.ic.setXYZW(i,1.25,1.27,1.33,a)}trail.ip.needsUpdate=trail.ic.needsUpdate=true}
 {const on=cloudHere*(1-u);wisp.ip.array.fill(0);wisp.ic.array.fill(0);if(on>.01){const fw=V(0,0,-1).applyQuaternion(att),rt2=V(1,0,0).applyQuaternion(att),up2=V(0,1,0).applyQuaternion(att);const dist=-(s[2]);const it=wP.map((q,i)=>{const d=((q[2]-dist*.62)%260+260)%260-(X?130:14);return{q,d}}).sort((a,b)=>X?Math.hypot(b.d,b.q[0],b.q[1])-Math.hypot(a.d,a.q[0],a.q[1]):b.d-a.d);it.forEach(({q,d},i)=>{let x=q[0],y=q[1];const rr=Math.hypot(x,y);if(rr<9){x*=9/rr;y*=9/rr}const w=fw.clone().multiplyScalar(d).addScaledVector(rt2,x).addScaledVector(up2,y),D=w.length();wisp.ip.setXYZW(i,w.x,w.y,w.z,q[3]);const l=br*(q[4]<.45?.20:.50)*(.8+.4*q[4]);wisp.ic.setXYZW(i,l*.96,l*1.0,l*1.06,on*.55*ss(9,34,D)*(1-(X?ss(80,122,Math.abs(d)):ss(150,235,d))))})}wisp.ip.needsUpdate=wisp.ic.needsUpdate=true}
 // 甲板物件
 const low=p.y<BASE+260;W.position.set(-p.x,-p.y,-p.z);sea.position.set(0,-p.y,0);jbd.rotation.x=mix(PI/2-.02,.42,ss(40.5,44,t))*1;jbd.visible=t>40;radar.rotation.y=t*1.3;if(!FM&&t<80)CW.pose(t);
 for(let i=0;i<NS;i++){const q=sP[i],life=3.2,a=((t/life+q.p)%1),near=t>=LA-.2&&t<LA+8;const x=q.x+a*RR(0,0)+(q.r-.5)*2.6*a+Math.sin(i+t*.6)*.2,y=DECK+.1+a*(1.0+1.7*q.r),z=q.z+a*13;const boost=1+1.2*ss(64.6,65.6,t);steam.ip.setXYZW(i,x-p.x,y-p.y,z-p.z,(.7+a*4.2)*(.8+.5*q.r)*boost);steam.ic.setXYZW(i,.60,.64,.68,.20*ss(0,.12,a)*(1-a)*(z>1?0:1)*ss(2,9,Math.hypot(x-p.x,z-p.z))*boost)}steam.ip.needsUpdate=steam.ic.needsUpdate=true;
 {const P=rain.geometry.attributes.position,vz=13+v;rain.visible=!FM&&t<96;rP.forEach((q,i)=>{const y=((q[1]-t*9*q[3]/14)%1+1)%1*14-3.2,zz=((q[2]+26+t*13+(-p.z))%24+24)%24-(X?12:26);P.setXYZ(i*2,q[0],y,zz);const l=.018;P.setXYZ(i*2+1,q[0],y+9*l,zz-vz*l)});P.needsUpdate=true;rain.material.opacity=.26*(1-ss(84,95,t))}
 post.uniforms.fade.value=ss(0,2.5,t)*(1-ss(DUR-6,DUR-.3,t));post.uniforms.ex.value=key(tk,[[0,.98],[110,.98],[128,1.05],[172,1.05],[181,1.05],[184,1.12],[196,.84],[300,.82]]);
 U.cp.value.copy(p);rd.setScissorTest(false);
 const world=(c,target,ctarget,tn)=>{cloudM.uniforms.rot.value.setFromMatrix4(c.matrixWorld);cloudM.uniforms.tn.value.set(...tn);rd.setRenderTarget(target);rd.clear();quad(bgM,target);const before=low&&p.y>600;if(before){rd.setRenderTarget(target);rd.render(A,c)}rd.setRenderTarget(ctarget);rd.clear();quad(cloudM,ctarget);upM.uniforms.m.value=ctarget.texture;upM.uniforms.px.value.set(1/ctarget.width,1/ctarget.height);quad(upM,target);if(low&&!before){rd.setRenderTarget(target);rd.clearDepth();rd.render(A,c)}};
 // 後視鏡
 {mcam.position.set(0,.35,2.2).applyQuaternion(att);mcam.quaternion.copy(att).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.02,PI,0,'YXZ')));mcam.updateMatrixWorld(true);const ty=Math.tan(29*D2);world(mcam,mrt,mcr,[-ty*2,ty*2,-ty,ty]);own.quaternion.copy(att);own.position.set(0,-.95,4.55).applyQuaternion(att);hM.intensity=2.1*br;rd.setRenderTarget(mrt);rd.clearDepth();rd.render(Mir,mcam)}
 if(rio)rio.rotation.set(-.05+.06*Math.sin(t*.23),.55*Math.sin(t*.17)*Math.sin(t*.071+1),0);
 if(pano){pano(att,low&&p.y>600,low);return}
 cam.quaternion.copy(att).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.075,0,0)));const right=V(1,0,0).applyQuaternion(cam.quaternion);
 for(const e of[0,1]){cam.position.copy(right).multiplyScalar((e-.5)*.064);cam.updateMatrixWorld(true);setP(1.2,70000);world(cam,rt,crt,[-TX,TX,-TY,TY]);setP(.12,30000);rd.setRenderTarget(rt);rd.clearDepth();rd.render(B,cam);
  const bl=(src,dst,dx,dy,th)=>{blur.uniforms.t.value=src.texture;blur.uniforms.d.value.set(dx,dy);blur.uniforms.th.value=th;quad(blur,dst)};bl(rt,b2,1/b1.width,0,1.25);bl(b2,b1,0,1/b1.height,0);
  rd.setRenderTarget(null);rd.setViewport(e*EW,0,EW,H2);rd.setScissor(e*EW,0,EW,H2);rd.setScissorTest(true);qm.material=post;rd.render(qs,qc);rd.setScissorTest(false);rd.setViewport(0,0,W2,H2)}}
const view=(d,sw,w)=>{const q=new THREE.Scene();q.background=C('#7fa6cc');const m=f14(sw,false,false,true,true);m.flame.uniforms.a.value=0;q.add(m,new THREE.HemisphereLight(0xcfe2ff,0x7d8a96,2.0));const l=new THREE.DirectionalLight(0xfff0d8,3);l.position.set(-.5,.9,-.35);q.add(l);const c=new THREE.OrthographicCamera(-w/2,w/2,w/2*H2/W2,-w/2*H2/W2,-60,120);c.position.set(...d);c.lookAt(0,0,0);if(d[1]>.99){c.up.set(0,0,-1);c.lookAt(0,0,0)}rd.setRenderTarget(null);rd.setScissorTest(false);rd.setViewport(0,0,W2,H2);rd.outputColorSpace=THREE.SRGBColorSpace;rd.clear();rd.render(q,c)};
// 檢查用: 從甲板座標 e 看向 q
const peek=(t,e,q,fov=30)=>{frame(t);const c=new THREE.PerspectiveCamera(fov,W2/H2,.1,3000),o=W.position;c.position.set(...e).add(o).add(V(0,DECK,0));c.lookAt(V(...q).add(o).add(V(0,DECK,0)));c.updateMatrixWorld(true);A.background=C('#9aa4ac');rd.setRenderTarget(null);rd.setScissorTest(false);rd.setViewport(0,0,W2,H2);rd.outputColorSpace=THREE.SRGBColorSpace;rd.clear();rd.render(A,c);A.background=null};
return{FT7,frame,view,peek,crewAt:CW.at,cv:rd.domElement}}
