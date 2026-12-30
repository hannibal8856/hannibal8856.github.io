// 虛構的單座方程式賽車. 單位 1 = 10 公分, 車頭朝 -z, 地面 y=0, 前輪 z=-17, 後輪 z=17
import {THREE,V,C,PI,cl,ss,mix,ns,S,mesh,mat,basic,add,paint,tube,curveTube,box,rbox,tex,mrg} from './lib.js';
// 斷面放樣: [z, 半寬, 半高, 中心 y, 方正度, 中心 x]
const loft=(Q,n=28,sub=4,cap=true)=>{const cu=k=>new THREE.CatmullRomCurve3(Q.map(q=>V(q[k]??0,0,0)),false,'catmullrom',.5),cs=[0,1,2,3,4,5].map(cu),m=(Q.length-1)*sub,P=[],X=[];const g=(k,u)=>cs[k].getPoint(u).x;for(let i=0;i<=m;i++){const u=i/m,z=g(0,u),a=Math.max(.02,g(1,u)),b=Math.max(.02,g(2,u)),y=g(3,u),e=2/Math.max(1.6,g(4,u)),x=g(5,u);for(let j=0;j<=n;j++){const t=j/n*2*PI,c=Math.cos(t),s=Math.sin(t);P.push(x+a*Math.sign(c)*Math.abs(c)**e,y+b*Math.sign(s)*Math.abs(s)**e,z);if(i<m&&j<n){const k=i*(n+1)+j;X.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}}
 if(cap)for(const i of[0,m]){const o=P.length/3;P.push(g(5,i/m),g(3,i/m),g(0,i/m));for(let j=0;j<n;j++){const k=i*(n+1)+j;i?X.push(o,k,k+1):X.push(o,k+1,k)}}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(X);G.computeVertexNormals();return G};
const mir=g=>{const h=g.clone();h.scale(-1,1,1);const x=h.index;if(x){for(let i=0;i<x.count;i+=3){const a=x.getX(i);x.setX(i,x.getX(i+1));x.setX(i+1,a)}}else{for(const k in h.attributes){const a=h.attributes[k],q=a.itemSize;for(let i=0;i<a.count;i+=3)for(let j=0;j<q;j++){const t=a.array[i*q+j];a.array[i*q+j]=a.array[(i+1)*q+j];a.array[(i+1)*q+j]=t}}}h.computeVertexNormals();return h};
// 翼片: 弧形板
const wing=(w,ch,z,y,th,tilt,bow=0,n=16)=>{const P=[],X=[];for(let i=0;i<=n;i++){const u=i/n*2-1,x=u*w/2,c=ch*(1-.18*Math.abs(u)**3),yy=y+bow*(1-u*u);for(const [a,b] of[[0,0],[.3,.5],[.7,.62],[1,.1],[1,0],[.7,-.1],[.3,-.35]]){const zz=(a-.5)*c,h=b*th;P.push(x,yy+h*Math.cos(tilt)+(a-.5)*c*Math.sin(tilt)+.25*c*(a-.4)**2,z+zz*Math.cos(tilt)-h*Math.sin(tilt))}if(i<n)for(let j=0;j<7;j++){const k=i*7+j,l=i*7+(j+1)%7;X.push(k,l,k+7,l,l+7,k+7)}}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(X);G.computeVertexNormals();return G};
const CB='#101214';
const cache={};const shared=()=>{if(cache.d)return cache;
 // 主體 (依隊色上色) 與深色零件
 const nose=loft([[-31,.7,.35,2.5,2.4],[-29.5,.95,.55,2.7,2.4],[-25,1.2,.8,3.2,2.6],[-19,1.6,1.15,4.0,2.8],[-13,2.1,1.6,4.6,3],[-8.6,2.75,1.95,4.75,3.2],[-7.2,2.95,2.0,4.75,3.2]],40,8,false);
 const cover=loft([[3.6,1.15,1.3,8.5,2.3],[5,1.25,1.5,8.3,2.3],[9,1.05,2.0,7.3,2.1],[14,.75,2.2,6.3,2],[19,.45,1.9,5.6,2],[24,.2,1.3,5.2,2]],28,8);
 const low=loft([[2.6,3.0,2.5,4.5,3],[7,2.9,2.5,4.4,2.8],[13,2.2,2.1,4.0,2.5],[19,1.3,1.5,3.5,2.3],[25,.7,.8,3.2,2.2]],32,8);
 const pod=loft([[-4.2,1.7,1.35,4.9,3.4,5.0],[-1.5,2.15,1.65,4.7,3.4,5.1],[3,2.2,1.6,4.3,3,5.0],[9,1.8,1.25,3.6,2.6,4.2],[15,1.1,.8,2.7,2.3,3.0],[20,.5,.45,2.2,2.2,2.0]],28,8);
 // 座艙側壁: 開口的 U 形
 const tub=(()=>{const P=[],X=[],m=26,n=22,W=[],zs=i=>mix(-7.4,3.2,i/m);for(let i=0;i<=m;i++){const z=zs(i),u=i/m,w=mix(2.95,3.05,u)+.12*Math.sin(u*PI),top=mix(6.72,7.55,ss(.35,1,u)),iw=w-.45-.25*ss(.4,.9,u);const ring=[];for(let j=0;j<=n;j++){const t=mix(0,-PI,j/n),c=Math.cos(t),s=Math.sin(t);ring.push([w*Math.sign(c)*Math.abs(c)**.62,(s<0?4.75-2*Math.abs(s)**.62:4.75)])}
   const pts=[[iw,3.4],[iw,top-.35],[iw+.12,top],[w-.10,top-.02],[w,top-.4],...ring,[-w,top-.4],[-w+.10,top-.02],[-iw-.12,top],[-iw,top-.35],[-iw,3.4]];W.push(pts.length);pts.forEach(p=>P.push(p[0],p[1],z))}const q=W[0];for(let i=0;i<m;i++)for(let j=0;j<q-1;j++){const k=i*q+j;X.push(k,k+1,k+q,k+1,k+q+1,k+q)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(X);G.computeVertexNormals();return G})();
 const fw=[0,1,2].map(i=>wing(18.6-i*.5,i?1.5:2.2,-30.2+i*1.45,1.25+i*.5,.22,-.10-i*.20,.18)),fe=[-1,1].map(s=>{const g=rbox(.22,2.3,5.2,.08,s*9.35,1.75,-29);return g});
 const rw=[wing(11.6,2.6,27.6,8.3,.4,-.16),wing(11.6,1.6,29.2,9.15,.25,-.55)],re=[-1,1].map(s=>{const g=rbox(.2,4.4,4.6,.08,s*5.9,7.2,28.2);return g});
 const body=[nose,cover,low,pod,mir(pod),tub,...fw,...fe,...rw,...re].map((g,i)=>{const p=g.index?g.toNonIndexed():g;return{g:p,i}});
 // 深色零件
 const D=[],k=C(CB),q=(g,c=k)=>D.push(paint(g,c));{const s=new THREE.Shape();[[-1.6,-15],[1.6,-15],[2.6,-9],[6.9,-7.4],[7.4,-5],[7.2,12],[4.6,14.5],[4.4,23],[-4.4,23],[-4.6,14.5],[-7.2,12],[-7.4,-5],[-6.9,-7.4],[-2.6,-9]].forEach(([x,z],i)=>i?s.lineTo(x,z):s.moveTo(x,z));const G=new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false});G.rotateX(PI/2);G.translate(0,.95,0);q(G)}
 for(const s of[-1,1]){const A=(a,b,r=.17)=>q(tube(V(a[0]*s,a[1],a[2]),V(b[0]*s,b[1],b[2]),r,r,7));A([1.5,5.0,-19],[6.7,4.6,-17.4]);A([2.0,5.1,-13.5],[6.7,4.6,-16.8]);A([1.4,3.2,-18.8],[6.7,2.3,-17.4]);A([1.9,3.2,-13.4],[6.7,2.3,-16.7]);A([1.8,3.3,-15.6],[6.6,4.5,-17.1],.14);A([1.6,4.7,14],[6.0,4.6,16.8]);A([1.0,4.4,21],[6.0,4.6,17.4]);A([1.6,2.4,14],[6.0,2.2,16.8]);A([.9,2.4,21],[6.0,2.2,17.4]);A([.8,3.3,17],[6.0,3.3,17],.28);
  // 後照鏡架
  A([2.9,6.7,-7.0],[5.1,7.35,-6.9],.09);A([3.4,6.1,-6.6],[5.3,7.0,-6.9],.08);const h=rbox(2.3,1.05,.75,.3,5.75*s,7.35,-6.98);q(h);q(box(.6,2.6,1.4,3.6*s,2.6,-27.5));q(tube(V(5.2*s,8.2,28),V(5.2*s,8.0,28),.1,.1,5))
  // 導流片, 側箱進氣口
  q(new THREE.PlaneGeometry(3.3,2.3).rotateY(PI).translate(5.0*s,4.9,-4.27));q(rbox(.12,2.2,6,.04,7.0*s,2.0,-4.6))}
 for(let i=0;i<7;i++)q(box(.1,1.8,4,(i-3)*1.3,1.7,24.3));q(rbox(1,3.6,1.4,.2,0,6.4,27));q(wing(8,1.6,26.4,3.7,.2,-.1));q(new THREE.CircleGeometry(.98,24).rotateY(PI).translate(0,8.6,3.55),C('#040404'));q(rbox(.5,.5,1.1,.12,0,10.1,5),C('#e9d23a'));q(tube(V(.0,3.2,24),V(0,3.2,26.6),.55,.6,14),C('#3a3632'));
 const dark=mrg(D);
 // 保護環
 const H_=[];H_.push(curveTube([V(3.05,7.7,2.6),V(3.35,8.7,.8),V(3.35,9.35,-1.6),V(2.55,9.6,-4.6),V(1.2,9.66,-6.3),V(0,9.68,-6.75),V(-1.2,9.66,-6.3),V(-2.55,9.6,-4.6),V(-3.35,9.35,-1.6),V(-3.35,8.7,.8),V(-3.05,7.7,2.6)],.27,64,12));const pil=curveTube([V(0,9.6,-6.7),V(0,8.6,-7.15),V(0,7.5,-7.7),V(0,6.4,-8.4)],u=>mix(.24,.30,u),16,12);{const p=pil.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*.42)}pil.computeVertexNormals();H_.push(pil);
 const halo=H_.map(g=>g.toNonIndexed());
 // 輪胎: 胎面, 側壁色環, 輪罩
 const tyre=(w)=>{const h=w/2,g=new THREE.LatheGeometry([[1.0,-h*.86],[2.35,-h*.95],[2.9,-h],[3.35,-h*.93],[3.56,-h*.72],[3.6,0],[3.56,h*.72],[3.35,h*.93],[2.9,h],[2.35,h*.95],[1.0,h*.86]].map(p=>new THREE.Vector2(...p)),56);g.rotateZ(-PI/2);const a=[];a.push(paint(g,(x,y,z)=>{const r=Math.hypot(y,z);return r>3.4?C('#1b1b1d'):r>2.36?C('#121214'):C('#2a2c30')}));for(const s of[-1,1]){const r=new THREE.RingGeometry(2.78,3.02,56);r.rotateY(s*PI/2);r.translate(s*(h+.015),0,0);a.push(paint(r,C('#e8b80c')));const c=new THREE.RingGeometry(.0,2.3,40);c.rotateY(s*PI/2);c.translate(s*(h*.90),0,0);a.push(paint(c,(x,y,z)=>Math.hypot(y,z)>2.05?C('#6b7076'):C('#1c1e22')))}return mrg(a)};
 const WL=[];for(const [x,z,w] of[[8.05,-17,2.9],[-8.05,-17,2.9],[7.6,17,3.8],[-7.6,17,3.8]])WL.push({x,z,w});const tF=tyre(2.9),tR=tyre(3.8);
 // 安全帽 (對手)
 const hm=new THREE.SphereGeometry(1.32,28,20);hm.scale(.92,1.02,1.1);const helm=(c1,c2)=>{const g=hm.clone();paint(g,(x,y,z)=>{const v=z<-.45&&y>-.25&&y<.52;return v?C('#0a0b0e'):Math.abs(x)<.28?c2:(y<-.5?C('#15171a'):c1)});g.translate(0,8.25,-.4);return g};
 return Object.assign(cache,{d:1,body,dark,halo,tF,tR,WL,helm})};
// 塗裝: 主色, 副色, 點綴
// 塗裝在 shader 裡照位置上色 (顏色的 r 存零件編號). 原因: 照頂點上色邊緣會成鋸齒
const LV=`{int id=int(vColor.r*32.+.5);vec3 q=vOP;float ax=abs(q.x);vec3 k=vec3(.0085,.0095,.011),c=cA;float w=fwidth(q.z)+fwidth(q.y)+1e-4;
#define ST(a,b,v) (smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v)))
if(id==0){c=mix(cD,cA,smoothstep(-w,w,q.y-3.2-.06*(q.z+31.)));c=mix(c,cB,ST(-9.,(.35+.5*(q.z+31.)/24.)*.55,ax)*step(q.z,-9.6));c=mix(c,cB,step(q.z,-29.));}
else if(id==1){c=mix(cA,cB,max(max(smoothstep(8.9-w,8.9+w,q.y),step(19.,q.z)),ST(7.,9.2,q.z-(9.-q.y)*2.1)));}
else if(id==2)c=mix(cD,cA,smoothstep(3.4-w,3.4+w,q.y));
else if(id==3||id==4){c=mix(cD,cA,smoothstep(3.3-w,3.3+w,q.y));c=mix(c,cB,ST(2.2,4.4,q.z-(q.y-4.)*2.4));}
else if(id==5){c=mix(cA,cB,ST(-2.2,-.2,q.z+(6.5-q.y)*1.6));c=mix(c,cD,step(6.45,q.y));if(ax<2.82&&q.y>3.3)c=k;}
else if(id==6||id==11)c=cD;else if(id==8||id==12)c=cB;else if(id==13||id==14)c=mix(cA,cB,smoothstep(8.4-w,8.4+w,q.y));
else if(id==20)c=mix(k,cB,step(q.z,-5.4)*step(9.,q.y));
diffuseColor.rgb=c;}`;
export const PAINT=()=>mat({phys:1,roughness:.34,metalness:.15,clearcoat:.9,clearcoatRoughness:.08,side:THREE.DoubleSide,nrm:''});let DM,TM_;
export function car(col,{helmet=true,cs=true}={}){const Z=shared(),g=new THREE.Group(),c=col.map(q=>C(q));const PM=mat({roughness:.30,metalness:.25,side:THREE.DoubleSide,rim:.35,pars:'uniform vec3 cA,cB,cD;',col:LV,un:{cA:{value:c[0]},cB:{value:c[1]},cD:{value:c[2]}}}),PH=cache.PH??=mat({roughness:.25,metalness:.2});cache.bg??=mrg([...Z.body.map(b=>paint(b.g.clone(),{r:b.i/32,g:0,b:0})),...Z.halo.map(h=>paint(h.clone(),{r:20/32,g:0,b:0}))]);DM??=mat({roughness:.5,metalness:.2,side:THREE.DoubleSide});TM_??=mat({roughness:.82});
 const body=add(g,cache.bg,PM);add(g,Z.dark,DM);if(helmet)add(g,Z.helm(c[1],c[2]),PH);
 const W=[];for(const w of Z.WL){const h=new THREE.Group();h.position.set(w.x,3.6,w.z);g.add(h);const o=add(h,w.z<0?Z.tF:Z.tR,TM_);W.push(h)}
 // 尾燈
 const rl=new THREE.Mesh(new THREE.BoxGeometry(.7,1.5,.2),basic({color:0x300404}));rl.position.set(0,4.4,27.4);g.add(rl);
 // 地面接觸陰影
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(26,68),new THREE.MeshBasicMaterial({map:cache.sh??=tex(128,256,(x,w,h)=>{x.clearRect(0,0,w,h);const im=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=Math.abs(i/w*2-1),v=Math.abs(j/h*2-1),a=(1-ss(.45,1,u))*(1-ss(.72,1,v));im.data[(j*w+i)*4+3]=a*190}x.putImageData(im,0,0)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));sh.rotation.x=-PI/2;sh.position.y=.12;g.add(sh);
 return{g,W,rl,steer:a=>{W[0].rotation.y=W[1].rotation.y=a}}}
// ---- 車手座艙 ----
export function cockpit(){const g=new THREE.Group(),WH=new THREE.Group(),PIV=new THREE.Group();PIV.position.set(0,6.05,-4.7);PIV.rotation.x=-.42;g.add(PIV);PIV.add(WH);
 // 方向盤 (面朝 +z)
 const L=[],k=C('#15171a');L.push(rbox(2.5,1.62,.30,.13,0,0,0,k,5),rbox(.42,1.35,.52,.2,-1.42,-.02,.04,C('#1f2226'),4),rbox(.42,1.35,.52,.2,1.42,-.02,.04,C('#1f2226'),4),rbox(2.6,.26,.32,.12,0,.80,0,k),paint(tube(V(0,0,-.1),V(0,0,-2.2),.35,.35,14),C('#2a2d31')));const bt=(x,y,c,r=.095)=>{L.push(paint(new THREE.CylinderGeometry(r,r*1.1,.16,16).rotateX(PI/2).translate(x,y,.2),C(c)),paint(new THREE.TorusGeometry(r*1.35,.022,6,18).translate(x,y,.16),C('#8b9096')))};[['#e23a2e',-1.02,.42],['#2f7fe0',-1.02,.10],['#f2c21c',-1.02,-.22],['#36a852',1.02,.42],['#e8722a',1.02,.10],['#e9e9ea',1.02,-.22],['#c13ac8',-.78,-.55],['#e9e9ea',.78,-.55]].forEach(([c,x,y])=>bt(x,y,c));for(const x of[-.38,0,.38]){L.push(paint(new THREE.CylinderGeometry(.14,.16,.2,14).rotateX(PI/2).translate(x,-.58,.2),C('#3a3e44')),box(.03,.12,.03,x,-.53,.31,C('#ffffff')))}for(const s of[-1,1])L.push(rbox(.7,.42,.06,.03,s*1.25,.25,-.32,C('#b9bec4')));
 add(WH,mrg(L),mat({roughness:.5,metalness:.1}));
 const cv=document.createElement('canvas');cv.width=640;cv.height=400;const cx=cv.getContext('2d'),dt=new THREE.CanvasTexture(cv);dt.colorSpace=THREE.SRGBColorSpace;dt.anisotropy=8;const dm=new THREE.Mesh(new THREE.PlaneGeometry(1.52,.90),basic({map:dt}));dm.position.set(0,.08,.165);WH.add(dm);
 const LED=[];for(let i=0;i<15;i++){const m=basic({color:0x101010}),o=new THREE.Mesh(new THREE.CircleGeometry(.047,14),m);o.position.set((i-7)*.125,.80,.17);WH.add(o);LED.push(m)}
 // 手套與手臂
 const hand=(()=>{const f=(x,y,z)=>{let d=S.ell(x,y,z,1.72,-.02,.18,.34,.52,.40);for(let i=0;i<4;i++){const yy=.42-i*.27;d=S.u(d,S.cap(x,y,z,[1.78,yy,-.06],[1.40,yy-.02,-.40],.165,.15),.09);d=S.u(d,S.cap(x,y,z,[1.40,yy-.02,-.40],[1.12,yy-.02,-.27],.15,.125),.05)}d=S.u(d,S.cap(x,y,z,[1.66,.28,.36],[1.28,.44,.40],.18,.15),.10);d=S.u(d,S.cap(x,y,z,[1.28,.44,.40],[1.02,.40,.33],.145,.12),.05);d=S.u(d,S.cap(x,y,z,[1.76,-.30,.32],[1.86,-.72,.80],.33,.36),.16);return d};return mesh(f,[.8,-1.3,-.75],[2.4,.9,1.4],.05,(x,y,z)=>{if(z>.72-(y+.3)*.2)return C('#e2701c');const k=(z>.15&&x>1.55&&y>-.35&&y<.3);return k?C('#e2701c'):C('#1b2a4e')})})();
 // 前臂: 手腕跟著方向盤, 手肘固定在座艙裡. 原因: 整隻手臂跟著轉會翻到車外
 const AL=3.1,sleeve=(()=>{const f=(x,y,z)=>S.cap(x,y,z,[0,0,0],[0,AL,0],.40,.62)-.035*Math.sin(y*7+x*3+Math.sin(z*3))*ss(0,.5,y);return mesh(f,[-.9,-.6,-.9],[.9,AL+.8,.9],.08,()=>C('#16264a'))})();
 const gm=mat({roughness:.85,grain:[14,.10],rim:.15,col:'{float ax=abs(vOP.x),y=vOP.y;float fy=(.42-y)/.27;float sm=smoothstep(.10,.0,abs(fract(fy)-.5))*step(-.2,fy)*step(fy,3.4)*step(vOP.z,.12);diffuseColor.rgb*=1.-.55*sm;float kn=smoothstep(.16,.10,length(vec2(fract(fy+.5)-.5,(vOP.z+.16)*2.6)))*step(1.5,ax)*step(-.4,fy)*step(fy,3.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.74,.78),kn);float cu=smoothstep(.05,.02,abs(vOP.z-.86-(y+.3)*-.2));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),cu*.8);}'}),sm=mat({roughness:.9,grain:[9,.10],rim:.2});const ARM=[];for(const s of[1,-1]){add(WH,s>0?hand:mir(hand),gm);ARM.push([s,add(PIV,sleeve,mat({roughness:.9,rim:.2,col:'{float w=fwidth(vOP.x)+1e-4;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.16,.012),step(0.,vOP.z)*(1.-smoothstep(.15-w,.15+w,abs(vOP.x))));diffuseColor.rgb*=1.+.2*(n3(vOP*9.)-.5);}'}))])}
 // 座艙內: 深色底, 護墊, 儀表罩, 安全帶
 {const Q=[box(5.2,.2,10,0,3.6,-2.2,C('#0c0d0f'))];for(const s of[-1,1])Q.push(rbox(.55,1.3,4.6,.25,s*2.55,7.0,1.2,C('#23262b')));Q.push(rbox(5.4,3.0,1.0,.4,0,6.3,3.0,C('#1c1e22')));const sc=new THREE.CylinderGeometry(2.4,2.6,.75,28,1,true,PI-1.0,2.0);sc.scale(1,1,.5);sc.translate(0,6.72,-6.3);Q.push(paint(sc,C('#191b1f')));Q.push(rbox(4.6,.25,1.5,.1,0,6.62,-7.3,C('#17191d')));add(g,mrg(Q),mat({roughness:.85,side:THREE.DoubleSide}));
  const L2=[];for(const s of[-1,1])L2.push(tube(V(s*2.9,3.3,0),V(s*1.3,4.8,-6.4),1.0,.75,14));add(g,paint(mrg(L2),C('#16264a')),sm)}
 // 後照鏡鏡面: 共用一張往後看的畫面
 const rt=new THREE.WebGLRenderTarget(640,256,{type:THREE.HalfFloatType,samples:4}),mm=[];for(const s of[-1,1]){const p=new THREE.PlaneGeometry(2.05,.80,6,2),u=p.attributes.uv;for(let i=0;i<u.count;i++){const q=u.getX(i);u.setX(i,s<0?mix(.98,.56,q):mix(.44,.02,q))}const o=new THREE.Mesh(p,basic({map:rt.texture}));o.position.set(s*5.75,7.35,-6.56);o.rotation.y=-s*.10;g.add(o);mm.push(o)}
 // 顯示器
 const draw=({gear,kmh,rpm,pos,lap,delta,dc,mode})=>{const w=640,h=400;cx.fillStyle='#050608';cx.fillRect(0,0,w,h);cx.textAlign='center';cx.textBaseline='middle';const f=(t,x,y,s,c,b=800)=>{cx.fillStyle=c;cx.font=`${b} ${s}px "DejaVu Sans",sans-serif`;cx.fillText(t,x,y)};cx.fillStyle='#10161e';cx.fillRect(6,6,196,120);cx.fillRect(438,6,196,120);cx.fillRect(6,270,628,124);f('POS',104,30,24,'#8fa3b8',600);f('P'+pos,104,84,72,'#ffd23a');f('km/h',536,30,24,'#8fa3b8',600);f(String(Math.round(kmh)),536,84,68,'#ffffff');f(gear,320,140,220,'#ffffff');f(mode||'',104,200,34,'#49e07a',700);f('LAP',60,300,22,'#8fa3b8',600);f(lap,196,346,58,'#ffffff',700);f('GAP',420,300,22,'#8fa3b8',600);f(delta,510,346,58,dc||'#49e07a',700);dt.needsUpdate=true;
  LED.forEach((m,i)=>{const on=rpm>.60+i*.026;m.color.set(on?(i<5?'#1fff4a':i<10?'#ff2a1c':'#4a5cff'):'#101214');if(on)m.color.multiplyScalar(1.8)})};
 const turn=a=>{WH.rotation.z=a;for(const [s,m] of ARM){const c=Math.cos(a),n=Math.sin(a),x=1.86*s,y=-.72,w=V(x*c-y*n,x*n+y*c,.82),e=V(2.35*s,-1.95+.35*n*s,3.7),d=e.clone().sub(w);m.position.copy(w);m.scale.set(1,d.length()/AL,1);d.normalize();const X=V().crossVectors(d,V(0,0,1)).normalize(),up=V(0,1,0).addScaledVector(d,-d.y).normalize();m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(d,up),d,up))}};turn(0);
 return{g,WH,turn,draw,rt,mirrors:mm}}
