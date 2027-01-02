// 餐廳: 黃牆, 木樓梯, 紅磚牆, 木地板, 吧檯, 書架, 後方沙發座. 單位 1 = 10 公分. 觀眾在 (0, 11.5, 0), 正前方是 -z
import {THREE,V,C,PI,R,RR,pick,reseed,mix,ns,fbm,mat,basic,tex,tube,curveTube,box,rbox,mrg,paint,add,T} from './lib.js';
export const H=33,X0=-25,X1=32,Z0=-37,Z1=34,ST={x0:-24.6,x1:-9.5,z:-17,tr:2.9,ri:1.6,n:6};
const hex=(r,g,b)=>`rgb(${r|0},${g|0},${b|0})`;
// 木紋: n 片木板
const wood=(w,h,n,base,va,rep,gap=1)=>tex(w,h,(x)=>{const pw=w/n;for(let i=0;i<n;i++){let y=-R()*h;while(y<h){const L=h*RR(.35,.7),k=1+va*(R()-.5)*2,ox=R()*500,oy=R()*500;for(let a=0;a<pw;a+=2)for(let b=Math.max(0,y|0);b<Math.min(h,y+L);b+=4){const g=.82+.36*fbm((a+ox)*.10,(b+oy)*.006,3)+.16*(ns((a+ox)*.9,(b+oy)*.02)-.5);x.fillStyle=hex(base[0]*g*k,base[1]*g*k,base[2]*g*k);x.fillRect(i*pw+a,b,2,4)}x.fillStyle=`rgba(20,10,4,.55)`;if(gap)x.fillRect(i*pw,y+L-1.5,pw,2);y+=L}if(gap){x.fillStyle='rgba(20,10,4,.6)';x.fillRect(i*pw,0,1.6,h)}}},rep);
const brick=()=>{const f=(bump)=>tex(512,512,(x,w,h)=>{x.fillStyle=bump?'#555':'#d9d2c8';x.fillRect(0,0,w,h);const r=12,bh=h/r,bw=w/4;reseed(5);for(let j=0;j<r;j++)for(let i=-1;i<5;i++){const q=R(),c=q<.22?[88,58,52]:q<.5?[150,62,46]:q<.8?[172,76,54]:[196,98,70],ox=j%2?bw/2:0;const X=i*bw+ox+4,Y=j*bh+4,W=bw-8,L=bh-8;for(let a=0;a<W;a+=4)for(let b=0;b<L;b+=4){const e=Math.min(a,b,W-a,L-b)<4&&R()<.35,g=.75+.5*fbm((X+a)*.05+j*7,(Y+b)*.07,3);if(e)continue;x.fillStyle=bump?hex(150+90*(g-.75),150+90*(g-.75),150+90*(g-.75)):hex(c[0]*g,c[1]*g,c[2]*g);x.fillRect(X+a,Y+b,4,4)}}});return[f(0),f(1)]};
const tm=(map,o={})=>mat({vertexColors:false,map,...o});
const pl=(w,h,x,y,z,ry=0,rx=0,uv)=>{const g=new THREE.PlaneGeometry(w,h);if(uv){const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*w/uv,a.getY(i)*h/uv)}g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);return g};
const rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
// 依世界座標重新貼圖的方塊, 木紋沿長邊
const wbox=(w,h,d,x,y,z,s=9)=>{const g=new THREE.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,ox=R(),oy=R();for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],D=[w,h,d];const k=Math.abs(n.getX(i))>.5?0:Math.abs(n.getY(i))>.5?1:2,q=[0,1,2].filter(m=>m!=k).sort((m,l)=>D[l]-D[m]);u.setXY(i,a[q[1]]/s+ox,a[q[0]]/s/2+oy)}g.translate(x,y,z);return g};
const jn=L=>{const a=L.map(g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g});return merge(a)};
import {mergeGeometries as merge} from './lib.js';
export function restaurant(){reseed(11);const g=new THREE.Group(),big=new THREE.Group();g.add(big);
 const WF=rep(wood(768,1024,5,[150,108,74],.13)),WD=rep(wood(512,1024,2,[92,64,46],.10,null,0)),WR=rep(wood(256,1024,1,[140,78,38],.05,null,0)),[BK,BB]=brick();rep(BK);rep(BB);
 const mF=tm(WF,{roughness:.36}),mD=tm(WD,{roughness:.5}),mR=tm(WR,{roughness:.32}),mI=mat({roughness:.45,metalness:.4}),wall=c=>mat({roughness:.9,grain:[.35,.05]}),P=(g,c)=>paint(g,C(c));
 const a=(q,m,c=true)=>add(big,q,m,c);
 // 地板, 天花板, 牆
 a(pl(X1-X0,Z1-Z0,(X0+X1)/2,0,(Z0+Z1)/2,0,-PI/2,13),mF,false);
 const YL='#e0a52a',CR='#f1e9da';a(P(pl(X1-X0,Z1-Z0,(X0+X1)/2,H,(Z0+Z1)/2,0,PI/2),'#efe9df'),wall(),false);
 a(P(pl(Z1-Z0,H,X0,H/2,(Z0+Z1)/2,PI/2),YL),wall(),false);a(P(pl(Z1-Z0,H,X1,H/2,(Z0+Z1)/2,-PI/2),CR),wall(),false);
 // 後牆: 樓梯上方 (黃, 拱窗), 紅磚, 大門, 白牆
 const DX=[8,17],DH=23;
 a(P(pl(ST.x1-X0,H,(X0+ST.x1)/2,H/2,Z0),YL),wall(),false);
 a(pl(DX[0]-ST.x1,H,(ST.x1+DX[0])/2,H/2,Z0+.02,0,0,16),tm(BK,{roughness:.9,bumpMap:BB,bumpScale:3}),false);
 a(P(pl(DX[1]-DX[0],H-DH,(DX[0]+DX[1])/2,(H+DH)/2,Z0),CR),wall(),false);a(P(pl(X1-DX[1],H,(DX[1]+X1)/2,H/2,Z0),CR),wall(),false);
 // 夜晚街景 (散景光點, 下雪)
 const night=tex(1024,512,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#101a3c');q.addColorStop(.6,'#2a3566');q.addColorStop(1,'#3b3550');x.fillStyle=q;x.fillRect(0,0,w,h);for(let i=0;i<14;i++){const X=R()*w,W=RR(50,120),T_=RR(.15,.5)*h;x.fillStyle=pick(['#141a33','#1b2140','#181430']);x.fillRect(X,T_,W,h);for(let k=0;k<12;k++){x.fillStyle=pick(['#ffcf80aa','#ffe6b0aa','#1b2140']);x.fillRect(X+8+R()*(W-20),T_+10+R()*(h-T_-20),9,12)}}x.globalCompositeOperation='lighter';for(let i=0;i<70;i++){const X=R()*w,Y=h*RR(.45,.95),r=RR(6,20),c=pick(['255,170,70','255,90,60','120,200,255','255,220,150','90,220,130']);x.fillStyle=`rgba(${c},.28)`;x.beginPath();x.arc(X,Y,r,0,7);x.fill()}for(let i=0;i<350;i++){x.fillStyle=`rgba(255,255,255,${RR(.2,.8)})`;x.beginPath();x.arc(R()*w,R()*h,RR(.6,2.4),0,7);x.fill()}});
 const mN=basic({map:night,color:new THREE.Color(.8,.8,.85)});
 // 大門: 木框玻璃門, 開一扇
 const dm=(DX[0]+DX[1])/2,dw=DX[1]-DX[0];a(pl(dw+16,DH+8,dm+2,DH/2,Z0-9),mN,false);
 const fr=(x,y,z,w,h,d)=>wbox(w,h,d,x,y,z);a(jn([fr(DX[0]-.1,DH/2,Z0+.2,.9,DH,1.4),fr(DX[1]+.1,DH/2,Z0+.2,.9,DH,1.4),fr(dm,DH+.35,Z0+.2,dw+1.6,.9,1.4)]),mR);
 a(P(pl(dw+16,10,dm,-.02,Z0-5,0,-PI/2),'#cfd6e6'),wall(),false);
 const door=new THREE.Group();door.position.set(DX[1]-.5,0,Z0+.1);const W=dw-.9;add(door,jn([fr(-.5,DH/2,0,1,DH-.3,.45),fr(-W+.5,DH/2,0,1,DH-.3,.45),fr(-W/2,1.2,0,W-2,2.2,.45),fr(-W/2,DH-.8,0,W-2,1.3,.45),fr(-W/2,10.5,0,W-2,.7,.4)]),mR);
 const gl=add(door,pl(W-2,DH-4,-W/2,DH/2,0),new THREE.MeshStandardMaterial({color:'#dfeaf2',transparent:true,opacity:.10,roughness:.05,side:2,depthWrite:false}),false);gl.renderOrder=3;add(door,P(new THREE.SphereGeometry(.42,16,12).translate(-W+.9,10.6,.55),'#d8b060'),mat({metalness:.9,roughness:.25}));g.add(door);
 // 花環掛在門的右邊白牆
 // 樓梯: 往後上, 平台, 拱窗
 {const {x0,x1,z,tr,ri,n}=ST,w=x1-x0,mx=(x0+x1)/2,L=[],N=[];for(let i=0;i<n;i++){const h=ri*(i+1),zf=z-i*tr;const last=i==n-1,d=last?zf-Z0:tr+.25;L.push(wbox(w,ri,d,mx,h-ri/2,zf-d/2));L.push(wbox(w+.02,.22,.5,mx,h-.10,zf+.10));N.push(box(w,.05,.16,mx,h+.02,zf-.15,C('#d8d4cc')))}a(jn(L),mD);a(mrg(N),mat({metalness:.6,roughness:.35}));
  // 側面擋板與踢腳
  const side=[];for(let i=0;i<n;i++)side.push(wbox(.3,ri*(i+1),tr+.02,x1+.1,ri*(i+1)/2,z-(i+.5)*tr));side.push(wbox(.3,ri*n,-(Z0-(z-n*tr)),x1+.1,ri*n/2,(Z0+z-n*tr)/2));a(jn(side),mD);
  const sk=[];for(let i=0;i<n;i++)sk.push(wbox(.25,1.3,tr+.2,x0-.2,ri*(i+1)+.65,z-(i+.5)*tr));a(jn(sk),mD);
  // 欄杆: 黑鐵柱加木扶手
  const ps=[0,2,4].map(i=>[z-(i+.5)*tr,ri*(i+1)]),I=[];for(const [pz,y] of ps)I.push(box(.55,8.2,.55,x1-.5,y+4.1,pz),box(1.3,.12,1.3,x1-.5,y+.06,pz));const ry=i=>ps[i][1]+8.3;for(const o of[0,-3.6])for(let i=0;i<2;i++)I.push(o?tube(V(x1-.5,ry(i)+o,ps[i][0]),V(x1-.5,ry(i+1)+o,ps[i+1][0]),.26,.26,4):box(.01,.01,.01,x1,1,ps[0][0]));a(mrg(I.map(q=>P(q,'#1a1a1d'))),mI);
  const a0=V(x1-.5,ry(0)-.9,ps[0][0]+1.7),b0=V(x1-.5,ry(2)+.9,ps[2][0]-1.7),d=b0.clone().sub(a0),rl=new THREE.BoxGeometry(1.15,1.0,d.length(),1,1,20);const uv=rl.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.3,uv.getY(i));rl.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,0,1),d.clone().normalize()));rl.translate((a0.x+b0.x)/2,(a0.y+b0.y)/2,(a0.z+b0.z)/2);a(rl,mR);
  // 牆上扶手
  const c=[V(x0+1.2,ri+8.6,z+.5),V(x0+1.2,ri*n+8.6,z-n*tr+1)];a(tube(c[0],c[1],.36,.36,12),mR);a(mrg([.15,.5,.85].map(k=>{const q=c[0].clone().lerp(c[1],k);return P(tube(q.clone().add(V(0,-.3,0)),V(x0-.2,q.y-.9,q.z),.12,.16,8),'#b89a58')})),mat({metalness:.8,roughness:.3}));
  // 拱窗
  const sh=new THREE.Shape();const ww=4.2,hh=7;sh.moveTo(-ww,0);sh.lineTo(-ww,hh);sh.absarc(0,hh,ww,PI,0,true);sh.lineTo(ww,0);sh.closePath();const wg=new THREE.ShapeGeometry(sh,24),u=wg.attributes.uv,p=wg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,.1+(p.getX(i)+ww)/30,.25+p.getY(i)/18);wg.translate(mx,ri*n+5,Z0+.05);a(wg,mN,false);
  const arc=[];for(let i=0;i<=16;i++)arc.push(V(mx+ww*Math.cos(i/16*PI),ri*n+5+hh+ww*Math.sin(i/16*PI),Z0+.1));const wy=ri*n+5;a(mrg([curveTube(arc,.34,32,8),tube(V(mx-ww,wy,Z0+.1),V(mx-ww,wy+hh,Z0+.1),.34,.34),tube(V(mx+ww,wy,Z0+.1),V(mx+ww,wy+hh,Z0+.1),.34,.34),tube(V(mx,wy,Z0+.1),V(mx,wy+hh+ww,Z0+.1),.16,.16),tube(V(mx-ww,wy+hh,Z0+.1),V(mx+ww,wy+hh,Z0+.1),.16,.16),tube(V(mx-ww,wy+hh/2,Z0+.1),V(mx+ww,wy+hh/2,Z0+.1),.16,.16),box(ww*2+1.6,.5,1.3,mx,wy-.2,Z0+.5)].map(q=>P(q,'#f4ecdc'))),mat({roughness:.5}))}
 // 右側吧檯
 {const bx=21.5,z0=-27,z1=2,L=z1-z0,zc=(z0+z1)/2;a(jn([wbox(5.4,.75,L+1,bx+1.2,11.2,zc)]),tm(WD,{roughness:.25}));a(jn([wbox(3.6,10.8,L,bx+1.8,5.4,zc)]),mR);const pn=[];for(let i=0;i<7;i++)pn.push(rbox(.3,8,3.1,.12,bx-.1,5.6,z0+2.2+i*4.1,C('#7c4523')));a(mrg(pn),mat({roughness:.4}));
  a(mrg([tube(V(bx-.9,2,z0),V(bx-.9,2,z1),.2,.2,10)].map(q=>P(q,'#c79a4a'))),mat({metalness:.9,roughness:.25}));
  // 高腳椅
  const st=[];const seat=[];for(const z of[-21.5,-15.5,-5]){const x=17.2,y=7.6;seat.push(P(rbox(3.6,.8,3.6,.35,x,y,z),'#22304a'));const q=(a,b,c,d,e,f,r=.2)=>st.push(P(tube(V(x+a,b,z+c),V(x+d,e,z+f),r,r,6),'#4a2617'));for(const i of[-1,1])for(const j of[-1,1])q(i*1.45,7.3,j*1.45,i*1.75,0,j*1.75,.24);for(const i of[-1,1]){q(-1.65,2.6,i*1.65,1.65,2.6,i*1.65,.15);q(i*1.6,3.4,-1.6,i*1.6,3.4,1.6,.15)}q(-1.5,7.4,-1.5,-1.9,12.6,-1.5,.22);q(-1.5,7.4,1.5,-1.9,12.6,1.5,.22);seat.push(P(rbox(.5,2.4,3.5,.2,x-1.9,11.8,z),'#4a2617'))}a(mrg(st),mat({roughness:.4}));a(mrg(seat),mat({roughness:.5}));
  // 杯瓶與檯燈
  const gls=[],cu=(x,y,z,r,h,c)=>gls.push(P(new THREE.CylinderGeometry(r,r*.8,h,18).translate(x,y+h/2,z),c));for(let i=0;i<9;i++)cu(bx+2.4+RR(-.5,.5),11.6,RR(z0+2,z1-2),.38,RR(.8,1.1),pick(['#f6f0e4','#d9e6ec','#c8553f','#f0c060']));a(mrg(gls),mat({roughness:.2}));}
 // 書架
 {const sx=X1-1.6,z0=-31,z1=-5,ys=[14,18.6,23.2,27.6],W_=[];for(const y of ys)W_.push(wbox(3.2,.45,z1-z0,sx,y,(z0+z1)/2));for(let i=0;i<5;i++)W_.push(wbox(3.2,14,.45,sx,20.8,mix(z0,z1,i/4)));a(jn(W_),mR);a(P(pl(z1-z0,14,X1-.05,20.8,(z0+z1)/2,-PI/2),'#8a5a34'),wall(),false);
  const bk=[];for(let s=0;s<3;s++)for(let k=0;k<4;k++){let z=mix(z0,z1,k/4)+.5;const e=mix(z0,z1,(k+1)/4)-.5,stop=z+(e-z)*RR(.45,.95);while(z<stop){const t=RR(.22,.5),h=RR(2.4,3.6);bk.push(box(2.1,h,t*.92,sx-.1,ys[s]+.25+h/2,z+t/2,C(pick(['#7a2f2a','#d9c9a4','#2f4a5e','#3e5a3c','#b98a3e','#e8e0d0','#5b3a55','#1f2a38','#c26b3a']))));z+=t}if(R()<.6&&e-z>1.6)bk.push(P(new THREE.SphereGeometry(.75,16,12).translate(sx-.3,ys[s]+1,z+1.1),pick(['#d7a23a','#b8c4cc','#a83a30'])))}a(mrg(bk),mat({roughness:.6}));
  a(mrg(ys.slice(1).map(y=>box(.25,.12,z1-z0-.6,sx-1.1,y-.3,(z0+z1)/2))),basic({color:new THREE.Color(3,2.1,1.1)}),false)}
 // 天花板: 冷氣出風口, 嵌燈, 軌道燈
 {const q=[box(16,.25,2.6,3,H-.12,-19,C('#f6f4ef'))];for(let i=0;i<34;i++)q.push(box(.08,.3,2.0,-4.6+i*.46,H-.22,-19,C('#55534f')));a(mrg(q),mat({roughness:.6}),false);const em=basic({color:new THREE.Color(4.2,3.4,2.4)}),L=[],F=[];for(const [x,z] of[[-16,-6],[-16,10],[2,-9],[10,-27],[11,6],[0,20],[22,18],[-16,24]]){L.push(new THREE.CircleGeometry(.75,20).rotateX(PI/2).translate(x,H-.06,z));F.push(P(new THREE.TorusGeometry(.9,.16,8,24).rotateX(PI/2).translate(x,H-.05,z),'#ffffff'))}a(mrg(L),em,false);a(mrg(F),mat({}),false)}
 // 彩色玻璃吊燈
 const lamps=[[19.8,20.5,-21],[19.8,20.5,-12],[19.8,20.5,-3],[-15,21,17],[-15,21,27],[15,21,17],[15,21,27]];{const sh=tex(512,128,(x,w,h)=>{x.fillStyle='#3a2410';x.fillRect(0,0,w,h);for(let j=0;j<5;j++)for(let i=0;i<24;i++){x.fillStyle=j==4?pick(['#c8442c','#2f8a5a','#e0a030']):j==3&&i%3==0?'#d0583a':pick(['#f8dca0','#f4cf86','#fbe6b8','#eec070']);x.fillRect(i*w/24+1.5,j*h/5+1.5,w/24-3,h/5-3)}});const m=basic({map:sh,color:new THREE.Color(1.7,1.45,1.1),side:2});for(const [x,y,z] of lamps){const p=[];for(let i=0;i<=8;i++){const k=i/8;p.push(new THREE.Vector2(mix(2.1,.3,k**1.6),k*1.5))}a(new THREE.LatheGeometry(p,28).translate(x,y,z),m,false);a(mrg([P(tube(V(x,y+1.5,z),V(x,H,z),.06,.06,5),'#2a1c12'),P(new THREE.SphereGeometry(.34,12,8).translate(x,y+1.6,z),'#8a6a30')]),mI,false);a(P(new THREE.SphereGeometry(.55,14,10).translate(x,y+.5,z),'#fff'),basic({color:new THREE.Color(5,3.8,2.2)}),false)}}
 // 後方: 沙發座與餐桌
 {const S=[],Tt=[],Lg=[],D=[];for(const [x,ry] of[[-15,0],[15,0]])for(const z of[17,27]){for(const s of[-1,1]){S.push(P(rbox(11,2,4,.5,x,4,z+s*4.1),'#7d4a2c'),P(rbox(11,8,1.3,.5,x,7.6,z+s*5.9),'#86502f'));for(let i=0;i<5;i++)S.push(P(rbox(2,6,.5,.24,x-4.3+i*2.15,8,z+s*5.15),'#8f5836'))}Tt.push(wbox(10.5,.6,4.6,x,7.3,z));Lg.push(P(box(.9,7,.9,x,3.5,z),'#1c1a1a'),P(box(5,.3,3,x,.15,z),'#1c1a1a'));for(const q of[-2.6,2.6])D.push(P(new THREE.CylinderGeometry(1.15,.8,.16,28).translate(x+q,7.72,z),'#f4f0e8'),P(new THREE.CylinderGeometry(.36,.3,1.1,16).translate(x+q+1.6,8.15,z-.8),'#dfe9ee'));D.push(P(new THREE.CylinderGeometry(.35,.35,.8,16).translate(x,8,z),'#c23a2c'))}a(mrg(S),mat({roughness:.45}));a(jn(Tt),tm(WD,{roughness:.3}));a(mrg(Lg),mI);a(mrg(D),mat({roughness:.3}));
  // 後牆大窗
  a(P(pl(X1-X0,H,(X0+X1)/2,H/2,Z1,PI),CR),wall(),false);for(const x of[-15,3.5,21]){a(pl(13,15,x,18,Z1-.1,PI),mN,false);a(mrg([box(14,.6,.5,x,10.3,Z1-.2),box(14,.6,.5,x,25.7,Z1-.2),box(.6,15.4,.5,x-6.8,18,Z1-.2),box(.6,15.4,.5,x+6.8,18,Z1-.2),box(.35,15,.4,x,18,Z1-.2),box(13,.35,.4,x,19.5,Z1-.2)].map(q=>P(q,'#6a3c20'))),mat({roughness:.4}))}
  const sk=[];sk.push(box(X1-X0,1.4,.3,(X0+X1)/2,.7,Z1-.15),box(.3,1.4,Z1-ST.z,X0+.15,.7,(Z1+ST.z)/2),box(.3,1.4,Z1-Z0,X1-.15,.7,(Z1+Z0)/2),box(X1-DX[1],1.4,.3,(X1+DX[1])/2+.4,.7,Z0+.15),box(DX[0]-ST.x1-.6,1.4,.3,(DX[0]+ST.x1)/2,.7,Z0+.15));a(mrg(sk.map(q=>P(q,'#4b3222'))),mat({roughness:.5}),false)}
 // 牆上的畫 (抽象, 無文字) 與踢燈
 {const pic=s=>tex(256,192,(x,w,h)=>{reseed(s);x.fillStyle=pick(['#f2e6cc','#e6dcc8']);x.fillRect(0,0,w,h);for(let i=0;i<7;i++){x.fillStyle=pick(['#c8553faa','#2f5a5eaa','#e0a030aa','#3e5a3caa','#7a3a2aaa']);x.beginPath();x.ellipse(R()*w,h*RR(.3,.9),RR(20,80),RR(12,50),R()*3,0,7);x.fill()}});let s=40;for(const [x,y,z,ry,w] of[[X0+.15,17,-4,PI/2,8],[X0+.15,18,6,PI/2,6],[X1-.15,18,10,-PI/2,8],[X1-.15,18,22,-PI/2,7],[24,19,Z0+.15,0,7]]){const q=pl(w,w*.75,0,0,.12);const o=new THREE.Group();o.position.set(x,y,z);o.rotation.y=ry;add(o,q,tm(pic(s++),{roughness:.7}),false);add(o,mrg([[0,w*.39,w+.7,.35],[0,-w*.39,w+.7,.35],[w/2+.15,0,.35,w*.78],[-w/2-.15,0,.35,w*.78]].map(([a,b,c,d])=>box(c,d,.35,a,b,.1,C('#5a3219')))),mat({roughness:.4}));big.add(o)}}
 // 窗與扶手上的小燈串
 const bulbs=[];{const col=['#ffd9a0','#ffcf88'];const gar=(a,b,sag,n)=>{for(let i=0;i<=n;i++){const k=i/n,q=a.clone().lerp(b,k);q.y-=sag*4*k*(1-k);bulbs.push(q)}};for(let i=0;i<5;i++)gar(V(DX[0]-1+i*0-15+i*0,H-3,Z0+.5),V(DX[0]-1,H-3,Z0+.5),2,18);gar(V(DX[1]+1,H-3,Z0+.5),V(X1-1,H-3,Z0+.5),2,18);for(let i=0;i<4;i++)gar(V(X0+.5,H-3,-10+i*11),V(X0+.5,H-3,1+i*11),2.2,13);}
 const bi=new THREE.InstancedMesh(new THREE.SphereGeometry(.16,8,6),basic({color:new THREE.Color(5,3.6,1.9)}),bulbs.length);bulbs.forEach((q,i)=>bi.setMatrixAt(i,new THREE.Matrix4().setPosition(q)));bi.frustumCulled=false;g.add(bi);
 return{g,big,door,lamps}}
