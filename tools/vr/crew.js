// 甲板地勤: 有關節的人物 (走路, 蹲跪, 手勢), 每格只由時間 t 決定. 人物面向 -z
export function makeCrew({THREE,paint,mrg,mat,parent,deck,blob}){
const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>h instanceof THREE.Color?h:new THREE.Color(h),PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const L1=.44,L2=.42,FT=.085,U1=.285,U2=.255,SH=V(.205,.50,0);     // 大腿, 小腿, 腳踝高, 上臂, 前臂, 肩 (相對骨盆)
const lim=(a,b,r0,r1,c,n=12)=>{const d=b.clone().sub(a),l=d.length(),P=[];for(const [u,r] of[[-r0*.9,.4*r0],[-r0*.5,.85*r0],[0,r0],[l*.35,mix(r0,r1,.25)],[l*.7,mix(r0,r1,.72)],[l,r1],[l+r1*.5,.85*r1],[l+r1*.9,.4*r1]])P.push(new THREE.Vector2(Math.max(r,.001),u));const g=new THREE.LatheGeometry(P,n);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(a.x,a.y,a.z);return paint(g,C(c))};
const el=(x,y,z,a,b,c,col,r)=>{const g=new THREE.SphereGeometry(1,16,12);g.scale(a,b,c);if(r)g.rotateX(r);g.translate(x,y,z);return paint(g,C(col))};
const bx=(w,h,d,x,y,z,c,rx=0)=>{const g=new THREE.BoxGeometry(w,h,d);g.rotateX(rx);g.translate(x,y,z);return paint(g,C(c))};
// 軀幹: 橢圓截面 [y, 半寬, 半厚, 前後位移]
const trunk=(K,c,n=22)=>{const P=[],I=[];K.forEach(([y,a,b,z=0])=>{for(let i=0;i<=n;i++){const q=i/n*2*PI,s=Math.sin(q),k=Math.cos(q),e=.86;P.push(a*Math.sign(s)*Math.abs(s)**e,y,z+b*Math.sign(k)*Math.abs(k)**e)}});for(let j=0;j<K.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return paint(g,C(c))};
const SKIN='#b98562',BOOT='#15140f',GLV='#2c2b25',PT='#2b3646',REF='#e6e9dc';
const add=(p,L)=>{const m=new THREE.Mesh(mrg(L),mat);p.add(m);return m},grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const person=({jersey,vest,helmet,pants=PT})=>{const root=new THREE.Group(),pel=grp(root,0,L1+L2+FT,0),dk=C(vest).clone().multiplyScalar(.80);
 add(pel,[trunk([[-.11,.02,.02],[-.10,.10,.08],[-.03,.155,.112],[.06,.150,.108],[.09,.146,.106]],pants),trunk([[.055,.157,.115],[.085,.157,.115]],'#1a1a18')]);
 const ch=grp(pel,0,.06,0);
 add(ch,[trunk([[-.02,.146,.104],[.10,.155,.110],[.24,.178,.120],[.34,.190,.118],[.41,.172,.100],[.455,.110,.078],[.48,.062,.060],[.50,.055,.055]],jersey),
  // 救生背心: 前後片, 反光條, 氣囊邊
  trunk([[.02,.166,.128],[.03,.172,.134],[.20,.190,.146],[.34,.196,.142],[.40,.168,.122],[.44,.10,.10]],vest),trunk([[.145,.187,.1445],[.185,.192,.1475]],REF),...[-1,1].flatMap(s=>[bx(.075,.27,.03,s*.085,.24,-.142,dk,-.05),bx(.05,.05,.02,s*.09,.10,-.150,'#23231f')]),bx(.20,.13,.012,0,.29,.142,dk),
  lim(V(0,.46,0),V(0,.54,-.01),.052,.050,SKIN)]);
 const hd=grp(ch,0,.555,-.005);
 add(hd,[el(0,.085,-.012,.076,.104,.090,SKIN),el(0,.012,-.050,.046,.034,.040,SKIN),el(0,.068,-.104,.013,.022,.018,SKIN),   // 臉, 下巴, 鼻
  el(0,.125,.012,.100,.098,.112,helmet),bx(.165,.022,.05,0,.128,-.088,helmet,.2),el(0,.102,-.088,.070,.034,.030,'#11161a'),bx(.17,.014,.12,0,.10,-.03,'#1c1c1a'),     // 頭盔, 護目鏡, 束帶
  ...[-1,1].flatMap(s=>[el(s*.092,.075,.012,.028,.050,.042,'#20201d'),lim(V(s*.082,.05,-.01),V(s*.03,-.018,-.045),.007,.007,'#1c1c1a',6)]),bx(.03,.012,.04,.05,.012,-.095,'#161616')]);
 const leg=[-1,1].map(s=>{const h=grp(pel,s*.085,0,0);add(h,[lim(V(0,-.01,0),V(0,-L1,0),.092,.066,pants),bx(.03,.13,.10,s*.080,-.24,0,C(pants).clone().multiplyScalar(.85))]);const k=grp(h,0,-L1,0);add(k,[lim(V(0,0,0),V(0,-L2+.03,0),.068,.060,pants),lim(V(0,-L2+.13,0),V(0,-L2+.01,0),.056,.050,BOOT)]);const f=grp(k,0,-L2,0);add(f,[el(0,-.045,-.055,.050,.040,.135,BOOT),bx(.090,.028,.25,0,-.071,-.045,'#0c0c0a'),el(0,-.02,.03,.048,.055,.055,BOOT)]);return{h,k,f}});
 const arm=[-1,1].map(s=>{const a=grp(ch,s*SH.x,SH.y-.12,0);add(a,[el(0,0,0,.064,.062,.062,jersey),lim(V(0,-.01,0),V(0,-U1,0),.057,.047,jersey)]);const e=grp(a,0,-U1,0);add(e,[lim(V(0,0,0),V(0,-U2+.02,0),.047,.036,jersey)]);const h=grp(e,0,-U2,0);
  const F=(cur,only)=>{const L=[el(0,-.045,0,.041,.052,.021,GLV)];for(let i=0;i<4;i++){const x=(-.030+i*.020),c=only&&only.includes(i)?.06:cur,l=[.036,.042,.040,.032][i],a=V(x,-.085,0),b=V(x*1.08,-.085-Math.cos(c)*l,-Math.sin(c)*l),d=V(x*1.1,b.y-Math.cos(c*1.9)*l*.8,b.z-Math.sin(c*1.9)*l*.8);L.push(lim(a,b,.0105,.010,GLV,7),lim(b,d,.010,.009,GLV,7))}L.push(lim(V(-s*.034,-.03,-.008),V(-s*.062,-.072,-.022),.012,.010,GLV,7),lim(V(-s*.062,-.072,-.022),V(-s*.060,-.104,-.030),.010,.009,GLV,7));return L};
  const H={rest:add(h,F(.55)),open:add(h,F(.10)),fist:add(h,F(1.5)),two:add(h,F(1.5,s>0?[0,1]:[2,3])),point:add(h,F(1.5,s>0?[0]:[3]))};{const L=F(1.5);L.push(lim(V(-s*.034,-.03,-.012),V(-s*.040,-.045,-.085),.013,.011,GLV,7));H.thumb=add(h,L)}return{s,a,e,h,H}});
 const X=V(1,0,0),dn=V(0,-1,0);
 // 手臂: 手腕目標 w 與手肘方向 p, 皆為胸部座標 (y 由骨盆起算 +.06). 手掌朝向由前臂決定, tw 為前臂旋轉
 const reach=(i,w,p,pose='rest',tw=0,bend=0)=>{const A=arm[i],o=A.a.position,d=w.clone().sub(o);let l=d.length();const u=d.normalize();l=cl(l,.12,(U1+U2)*.998);const c=cl((U1*U1+l*l-U2*U2)/(2*U1*l),-1,1),q=p.clone().addScaledVector(u,-p.dot(u)).normalize(),el=u.clone().multiplyScalar(U1*c).addScaledVector(q,U1*Math.sqrt(1-c*c)),fo=u.clone().multiplyScalar(l).sub(el).normalize();
  const bas=(y,f)=>{const Y=y.clone().normalize().negate(),Z=f.clone().addScaledVector(Y,-f.dot(Y)).normalize(),Xx=V().crossVectors(Y,Z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xx,Y,Z))};
  const back=q.clone().multiplyScalar(1).addScaledVector(u,.001),qa=bas(el,back.dot(back)>1e-6?back:V(0,0,1));A.a.quaternion.copy(qa);const qe=bas(fo,back);A.e.quaternion.copy(qa.clone().invert().multiply(qe));A.h.rotation.set(bend,tw,0);for(const k in A.H)A.H[k].visible=k==pose};
 const legs=(L,R)=>{let y=0;[L,R].forEach(([h,k,o=0,ft],i)=>{const g=leg[i];g.h.rotation.set(h,0,(i?1:-1)*o,'ZXY');g.k.rotation.x=-k;g.f.rotation.x=ft??(k-h);const kn=L1*Math.cos(h),fy=kn+L2*Math.cos(h-k)+(ft==null?FT:0);y=Math.max(y,fy,kn+.062)});pel.position.y=y};
 return{root,pel,ch,hd,arm,leg,reach,legs}};
// 路徑: K=[[t,x,z],...], face(t,x,z) 停下時的朝向. 走路時腳步依實際距離擺動, 不會滑步
const walker=(K,face)=>{const S=[];let D=0;for(let i=0;i<K.length-1;i++){const [a,x,z]=K[i],[b,u,w]=K[i+1],l=Math.hypot(u-x,w-z);S.push({a,b,x,z,u,w,l,D,dir:Math.atan2(-(u-x),-(w-z))});D+=l}
 const pr=(q,d)=>{const e=.10;return q<e?q*q/(2*e)/(1-e):q>1-e?1-(1-q)**2/(2*e)/(1-e):(q-e/2)/(1-e)},lerpA=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
 return t=>{let s=S.find(s=>t<s.b)||S[S.length-1],q=s?cl((t-s.a)/(s.b-s.a)):0;if(!s)return{x:K[0][1],z:K[0][2],yaw:face(t,K[0][1],K[0][2]),sp:0,d:0};const k=pr(q),x=mix(s.x,s.u,k),z=mix(s.z,s.w,k),mv=s.l>.05,sp=mv&&q>0&&q<1?s.l/(s.b-s.a)*Math.min(1,q/.1,(1-q)/.1):0;
  let yaw=face(t,x,z);for(const c of S)if(c.l>.05)yaw=lerpA(yaw,c.dir,ss(c.a-.5,c.a+.3,t)*(1-ss(c.b-.3,c.b+.5,t)));return{x,z,yaw,sp,d:s.D+s.l*k}}};
const list=[];
// kn: 0 站, 1 跪 (左腳在前)
const put=(c,o)=>{const p=person(c);parent.add(p.root);if(o.prop)p.ch.add(o.prop);list.push({p,w:walker(o.path,o.face),act:o.act,ph:list.length*1.7,b:blob(0,0,1.3,1.3,0,.6)})};
const pose=t=>{for(const {p,w,act,ph,b} of list){const q=w(t),A=act(t,ph)||{},go=cl(q.sp/1.3),kn=A.kn||0,cr=A.crouch||0,a=q.d/.70*PI,sw=.46*go,br=Math.sin(t*1.5+ph);
  p.root.position.set(q.x,deck,q.z);p.root.rotation.y=q.yaw+(A.turn||0);b.position.x=q.x;b.position.z=q.z;
  // 走路, 站姿 (重心左右換), 半蹲, 跪姿
  const wk=s=>{const f=a+(s>0?PI:0),h=sw*Math.sin(f),k=go*(.12+.95*Math.max(0,Math.cos(f))**1.3);return[h+.05,k+.10]};const sh=.05*Math.sin(t*.43+ph)*(1-go);let L=wk(-1),R=wk(1);L=[L[0]+.02+Math.max(0,sh)*1.6,L[1]+.03+Math.max(0,sh)*3,.10*(1-go)];R=[R[0]+.02+Math.max(0,-sh)*1.6,R[1]+.03+Math.max(0,-sh)*3,.10*(1-go)];
  const m=(u,v,k)=>u.map((x,i)=>mix(x,v[i],k));L=m(L,[.62,1.15,.22],cr);R=m(R,[.50,1.0,.22],cr);
  if(kn>0){L=m(L,[1.52,1.50,.12],kn);R=m(R,[-.05,1.62,.05],kn);const f0=R[1]-R[0];R[3]=mix(f0,-.75,ss(.5,1,kn))}
  p.legs(L,R);p.pel.position.x=sh*.5*(1-kn);p.pel.rotation.set(0,go*.10*Math.sin(a),0);const lean=(A.lean||0)+.06*go+.30*cr;p.ch.rotation.set(-lean,-go*.16*Math.sin(a)+(A.tw||0),.012*br-sh*.6);p.ch.scale.setScalar(1);
  p.hd.rotation.set(-(A.nod||0)+lean*.7,(A.look||0)+(A.look==null?.35*Math.sin(t*.37+ph)*Math.sin(t*.21+ph*2)*(1-go):0),0);
  for(const i of[0,1]){const s=i?1:-1,d=(i?A.R:A.L);const f=a+(s>0?0:PI),bw=V(s*(.27+.02*(1-go)),-.10+.05*go+.008*br,-.05-.26*go*Math.sin(f)-.03),bp=V(s*.35,-.1,1);
   if(d){const k=d.k??1,wv=V(...d.w);wv.x*=s;const pp=V(...(d.p||[.5,-1,.3]));pp.x*=s;p.reach(i,bw.lerp(wv,k),bp.lerp(pp,k),k>.5?d.h||'rest':'rest',(d.tw||0)*s*k,(d.bend||0)*k)}else p.reach(i,bw,bp,'rest',s*.5)}}};
return{put,pose,at:t=>list.map(l=>{const q=l.w(t);return[q.x,q.z,q.sp]})}}
