// F-14 對 MiG-29 空戰 (scene7). 場景, 座艙, 雲和 360 輸出沿用 scene3.js, 這裡只放: 飛行路徑, 敵機, 飛彈, 熱焰彈, 爆炸, 字幕, 雷達與 HUD 標示
// 每格只由時間 t 決定
const D2=Math.PI/180,PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const key=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0])return mix(k[i-1][1],k[i][1],ss(k[i-1][0],k[i][0],t));return k[k.length-1][1]};
// 平滑通過各點 (位置用), 不在每點停頓
const herm=(t,k)=>{const n=k.length;if(t<=k[0][0])return k[0].slice(1);if(t>=k[n-1][0])return k[n-1].slice(1);let i=1;while(t>k[i][0])i++;const a=k[i-1],b=k[i],p=k[i-2]||a,q=k[i+1]||b,h=b[0]-a[0],u=(t-a[0])/h;
 return a.slice(1).map((_,j)=>{j++;const s=(b[j]-a[j])/h,s0=p==a?s:(a[j]-p[j])/(a[0]-p[0]),s1=q==b?s:(q[j]-b[j])/(q[0]-b[0]),m0=p==a?s:(s0*h+s*(a[0]-p[0]))/(h+a[0]-p[0]),m1=q==b?s:(s*(q[0]-b[0])+s1*h)/(h+q[0]-b[0]);const u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*b[j]+(u3-u2)*h*m1})};
let sd=77;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},RR=(a,b)=>a+(b-a)*R();
// ---- 時間表 (秒) ----
export const DUR=240,T={lock:59,phx:73,miss:84.4,merge:100,turn:104,a1:191.4,a2:194.3,decoy:195.6,hit:199.5};
// ---- 我機: 滾轉正 = 左傾 ----
export const path={
 spd:t=>key(t,[[0,232],[100,236],[112,212],[130,214],[175,222],[203,226],[240,232]]),
 gam:t=>key(t,[[0,0],[104,0],[110,-3],[122,1],[133,2],[140,-1.5],[150,2],[160,-1],[172,1.5],[186,0],[200.5,0],[203,-3],[208,1],[216,2.5],[228,0]])*D2,
 aoa:t=>(2.2+key(t,[[104,0],[108,5],[127,5],[133,2],[180,2],[190,0],[201,0],[202,3],[206,0]]))*D2,
 rol:t=>(key(t,[[0,0],[12,0],[18,2],[26,-1.5],[34,0],[103.6,0],[107,-72],[127,-72],[133,-28],[138,48],[143,50],[148.5,-52],[154,-52],[159.5,44],[164,42],[169.5,-46],[175,-38],[181,14],[187,0],[200.7,0],[202.6,-46],[205,-46],[208.5,-12],[214,0]]))*D2};
// ---- 字幕 ----
export const SUB=[[20.5,25,'雷達接觸! 正前方, 距離 40 浬'],[27,31,'高速接近中, 速度 1.2 馬赫'],[40,44,'IFF 識別詢問... 沒有回應'],[47,52,'影像放大: 雙垂尾, 是 MiG-29!'],[53.5,57.5,'確認敵機, 准許接戰'],[59.5,63.5,'雷達鎖定!'],[72.6,76.5,'Fox 3! 鳳凰飛彈發射'],[79,82.5,'飛彈接近目標...'],[85,89,'脫靶! 沒有命中!'],[93,97.5,'敵機正面接近, 準備錯身!'],[101,105,'錯身! 往右急轉!'],[112,116.5,'抬頭! 他在我們上方'],[128.5,132.5,'咬住他了, 在正前方'],[147,151.5,'他想甩開我們, 跟緊!'],[172,176,'距離拉開, 響尾蛇備便'],[183,187.5,'鎖定音穩定!'],[191.2,193.9,'Fox 2!'],[194.1,195.8,'Fox 2! 第二枚!'],[195.9,198.9,'熱焰彈! 第一枚被騙走了'],[199.9,201.6,'命中!'],[201.7,205,'小心火球, 往右閃!'],[211,215.5,'Splash one! 擊落一架'],[222,227,'空域淨空, 繼續巡航']];

export function makeFight(c){const {THREE,V,C,B,K,X,U,body,foil,mrg,box,cyl,sph,planeMat,pm,puffT,tex,st,quatAt,rd}=c;
const q0=new THREE.Quaternion(),up0=V(0,1,0),own=t=>{const s=st(t);return V(s[0],s[1],s[2])};
// ================= MiG-29: 依公開三視圖, 單位公尺, s = 距機鼻, z = s-9 =================
const mig=new THREE.Group();{const L=[],TP=C('#7f8f99'),BT=C('#93a4ae'),skin=(x,y,z)=>TP.clone().lerp(BT,ss(-.05,-.40,y)),DK='#2b2f32',M=s=>(x,y,z)=>[s*x,y,z];
 const nose=(x,y,z)=>z<-7.35?C('#6d767b'):skin(x,y,z);
 L.push(body([[0,0,-.36,.01,.01],[.5,0,-.33,.20,.20],[1.3,0,-.27,.38,.38],[2.3,0,-.19,.51,.53],[3.3,0,-.10,.59,.64],[4.6,0,-.02,.64,.70],[6,0,.04,.70,.66],[7.5,0,.07,.85,.52],[9.5,0,.09,1.05,.42,2.2],[12,0,.09,1.1,.36,2.5],[14.5,0,.05,.95,.24,3],[16,0,0,.7,.11,3],[16.9,0,-.02,.5,.05,3]],nose));
 L.push(body([[5.5,0,.50,.34,.34],[6.6,0,.52,.40,.34],[8.5,0,.42,.44,.28],[11,0,.32,.42,.20],[13.6,0,.20,.22,.08]],skin));
 L.push(body([[6.2,0,.02,1.2,.12,3],[8,0,.03,2.0,.22,3.2],[11,0,.03,2.2,.25,3.2],[14.4,0,0,2.15,.20,3.2],[15.7,0,-.02,1.7,.12,3]],skin));
 L.push(cyl(V(0,-.36,-9),V(0,-.37,-10.0),.022,.008,'#b9bdbd',8),sph(.10,.14,.47,-6.18,'#1a2226'));
 for(const s of[-1,1]){
  L.push(body([[6.7,s*1.05,-.64,.46,.50,6,s?1.0:1],[7.5,s*1.05,-.63,.51,.56,5,.7],[9,s*1.08,-.60,.55,.60,4,.3],[12,s*1.08,-.50,.57,.57,2.8,0],[14.4,s*1.02,-.38,.56,.55,2.1,0],[16,s,-.32,.53,.53,2,0]],skin,{n:48,a:0,b:0}));
  L.push(body([[6.72,s*1.05,-.64,.43,.47,6,1],[8.6,s*1.05,-.60,.42,.44,4,.3],[9.4,s*1.06,-.58,.40,.42,2,0]],(x,y,z)=>C('#8f979b').lerp(C('#07080a'),ss(-2.2,-.8,z)),{n:40,a:0,b:1}));
  L.push(body([[15.95,s,-.32,.535,.535],[16.4,s,-.32,.53,.53],[17.15,s,-.32,.43,.43]],()=>C('#3a3633'),{n:60,a:0,b:0}),body([[17.14,s,-.32,.425,.425],[16.5,s,-.32,.40,.40],[16.3,s,-.32,.36,.36]],()=>C('#15110f'),{n:40,a:0,b:1}));
  // 前緣延伸面與主翼
  L.push(foil([[.45,3.7,9,.14,.08],[.78,4.7,9,.13,.12],[1.25,6.1,9.4,.10,.18],[1.75,7.3,12,.06,.24],[2.05,8.0,12.75,.04,.27]],skin,M(s)));
  L.push(foil([[1.9,7.85,12.75,.04,.30],[3.5,9.35,12.75,-.03,.20],[5.35,11.05,12.7,-.13,.10],[5.60,11.45,12.6,-.145,.06],[5.68,11.9,12.4,-.15,.03]],skin,M(s)));
  // 尾桁, 垂尾 (外傾 6 度), 水平尾翼
  L.push(body([[11,s*1.80,.02,.12,.12],[13.5,s*1.86,.0,.27,.20],[15.8,s*1.88,-.04,.25,.15],[17,s*1.88,-.06,.10,.05]],skin));
  L.push(foil([[0,10.7,15.6,0,.24],[.30,12.0,15.65,0,.22],[.6,12.65,15.7,0,.19],[1.5,13.6,15.85,0,.13],[2.55,14.72,16.0,0,.07],[2.72,15.05,15.95,0,.04]],(x,y,z)=>y>2.62?C('#5a656b'):TP,(h,t,z)=>[s*(1.76+h*.105)+t,.10+h,z]));
  L.push(foil([[1.95,14.1,16.75,-.05,.16],[2.4,14.6,17.0,-.06,.15],[3.65,16.0,17.35,-.10,.07],[3.89,16.45,17.3,-.11,.03]],skin,M(s)));
  // 掛架與飛彈
  for(const [x,z0,l] of[[3.05,.35,3.6],[4.25,1.6,2.9]]){L.push(box(.07,.24,1.7,s*x,-.22,z0+1.3,'#7d8a92'),cyl(V(s*x,-.42,z0-.5),V(s*x,-.42,z0-.5+l),.095,.095,'#d9dcd8',12),cyl(V(s*x,-.42,z0-.95),V(s*x,-.42,z0-.5),.02,.095,'#c4c8c4',12));for(const a of[.8,2.35,3.93,5.5])L.push(box(.02,.36,.34,s*x+Math.cos(a)*.16,-.42+Math.sin(a)*.16,z0+l-.75,'#c9cdc9',[0,0,a+PI/2]))}
 }
 // 座艙
 L.push(box(.5,.05,1.9,0,.48,-4.4,DK),box(.40,.62,.14,0,.62,-3.75,DK,[-.25,0,0]),sph(.15,0,.86,-4.05,'#dfe1dc'),sph(.125,0,.84,-4.1,'#0f1215',1,.75,1),sph(.24,0,.52,-4.0,'#49503a',1,.75,.7),box(.45,.18,.3,0,.60,-5.1,DK));
 const mm=planeMat(),o=mm.onBeforeCompile;mm.shininess=26;mm.onBeforeCompile=(s,r)=>{o(s,r);s.fragmentShader=s.fragmentShader.replace('{float w=max(max(','{float cn=fb(vec2(vOP.x*.42+3.1,vOP.z*.30))+.35*fb(vec2(vOP.x*.9,vOP.z*.8+vOP.y));float tp=smoothstep(-.42,-.10,vOP.y)*step(-7.3,vOP.z);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.36,.42,.50),vec3(1.02),smoothstep(.62,.66,cn)),tp);}\n{float w=max(max(')};mm.customProgramCacheKey=()=>'mig';
 mig.add(new THREE.Mesh(mrg(L),mm));
 const cn=new THREE.Mesh(body([[2.75,0,.36,.05,.02],[3.2,0,.44,.33,.26],[3.8,0,.50,.43,.48],[4.6,0,.54,.46,.56],[5.4,0,.56,.42,.46],[6.1,0,.60,.34,.28]],()=>C('#26343a'),{n:40}),new THREE.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.45,shininess:190,specular:0xffffff,depthWrite:false}));cn.renderOrder=3;mig.add(cn);
 const fl=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{T:U.T,a:{value:1}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform float T,a;void main(){float z=(p.z-7.6)/5.;float k=pow(max(1.-z,0.),1.8);float d=.6+.4*cos(z*30.);gl_FragColor=vec4(mix(vec3(1.,.55,.2),vec3(.45,.45,1.),clamp(z,0.,1.)*.8)*k*d*2.4*a*(.9+.1*sin(T*57.)),1.);}'});
 for(const s of[-1,1]){const e=new THREE.CircleGeometry(.37,24);e.translate(s,-.32,7.75);mig.add(new THREE.Mesh(e,fl));const k=new THREE.CylinderGeometry(.38,.10,4.8,20,10,true);k.rotateX(-PI/2);k.translate(s,-.32,10.4);const q=new THREE.Mesh(k,fl);q.renderOrder=4;mig.add(q)}mig.flame=fl}
B.add(mig);
// ================= 飛彈 =================
const msl=(len,r,col,wings)=>{const L=[cyl(V(0,0,-len/2+r*4),V(0,0,len/2),r,r,col,20),cyl(V(0,0,-len/2),V(0,0,-len/2+r*4),r*.12,r,wings.nose,20),cyl(V(0,0,len/2),V(0,0,len/2+.01),r*.8,r*.8,'#111',16)];
 // 彈翼繞彈體四片
 for(const [z,sp,ch,cc] of wings.f)for(let i=0;i<4;i++){const g=box(sp,.018,ch,r+sp/2,0,z,cc);g.applyMatrix4(new THREE.Matrix4().makeRotationZ(PI/4+i*PI/2));L.push(g)}const m=new THREE.Mesh(mrg(L),pm);B.add(m);return m};
const phx=msl(4.0,.19,'#e8e8e2',{nose:'#d8d4c4',f:[[.35,.27,1.5,'#dcdcd6'],[1.75,.27,.40,'#dcdcd6']]}),aim=[0,1].map(()=>msl(2.9,.064,'#e4e5e0',{nose:'#5d6468',f:[[-1.0,.13,.22,'#c9ccc8'],[1.2,.24,.50,'#d5d7d3']]}));
// ================= 柔邊粒子: 每格依遠近排序 =================
const glowT=tex(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.75)');g.addColorStop(.35,'rgba(255,255,255,.20)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const bill=(n,map)=>{const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1),at=k=>new THREE.InstancedBufferAttribute(new Float32Array(n*k),k);g.index=q.index;g.attributes.position=q.attributes.position;g.attributes.uv=q.attributes.uv;g.setAttribute('ip',at(4));g.setAttribute('ic',at(4));g.setAttribute('ir',at(1));g.instanceCount=n;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:map}},vertexShader:'attribute vec4 ip,ic;attribute float ir;varying vec2 u;varying vec4 c;void main(){u=uv;c=ic;vec4 p=viewMatrix*vec4(ip.xyz,1.);float a=ir;p.xy+=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*ip.w;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform sampler2D m;varying vec2 u;varying vec4 c;void main(){gl_FragColor=vec4(c.rgb,texture2D(m,u).a*c.a);}'}));m.frustumCulled=false;m.renderOrder=5;B.add(m);return{ip:g.attributes.ip,ic:g.attributes.ic,ir:g.attributes.ir}};
const NF=3600,fx=bill(NF,puffT),NG=160,gl=bill(NG,glowT);let FL=[],GLW=[],PC=0;const puff=(p,s,r,g,b,a)=>{const rr=(PC++*2.399)%6.283,d=p.length();a*=ss(s*.3+1,s*.9+4,d);if(a>.004)FL.push([d,p.x,p.y,p.z,s,r,g,b,a,rr])},glow=(p,s,r,g,b,a)=>GLW.push([p.length(),p.x,p.y,p.z,s,r,g,b,a]);
const flush=(L,m,N)=>{L.sort((a,b)=>b[0]-a[0]);if(L.length>N)L=L.slice(L.length-N);m.ip.array.fill(0);m.ic.array.fill(0);L.forEach((q,i)=>{m.ip.setXYZW(i,q[1],q[2],q[3],q[4]);m.ic.setXYZW(i,q[5],q[6],q[7],q[8]);m.ir.setX(i,q[9]||0)});m.ir.needsUpdate=true;m.ip.needsUpdate=m.ic.needsUpdate=true};
// ================= 敵機路徑: 相對我機座艙 (右, 上, 前) =================
const OFF=[[0,-16,3,42000],[80,-16,3,8400],[82,10,10,7560],[84.4,120,30,6552],[87,60,10,5460],[91,-14,3,3000],[95,-14,3,1250],[98,-14,2.5,420],[99,-14,2.2,205],[100,-14,2.2,0],[101,-15,4,-205],[102.4,-14,24,-500],[104.8,40,100,-690],[108,34,160,-460],[111.5,12,135,-140],[115,-2,102,30],[119,-8,82,72],[123,-7,64,92],[127,0,42,130],[131,3,12,112],[134,-12,5,98],[137,-19,8,88],[141,0,9,84],[144.5,16,7,82],[148,18,8,78],[153,0,8,74],[157,-16,6,74],[160,-14,7,76],[164,1,8,80],[167.5,15,6,86],[171,10,6,98],[176,0,4,106],[184,-3,3,122],[190,0,3,128],[194,-4,5,132],[197,-7,8,132],[199.5,-13,11,130],[203,-26,16,122]];
const mpos=t=>{const o=herm(t,OFF);return V(o[0],o[1],-o[2]).applyQuaternion(quatAt(t)).add(own(t))};
const fwdM=V(0,0,-1).applyAxisAngle(V(0,1,0),st(100)[3]);
const mvel=(t,h=.12)=>mpos(t+h).sub(mpos(t-h)).multiplyScalar(.5/h);
// 錯身時放慢相對速度, 讓觀眾看得清楚; 機頭方向另外修正, 維持迎面而來
const mst=t=>{const v=mvel(t,.45).addScaledVector(fwdM,-230*ss(86,91,t)*(1-ss(101.4,102.6,t))),a=mvel(t+.5).sub(mvel(t-.5)),f=v.clone().normalize();a.addScaledVector(f,-a.dot(f)).multiplyScalar(.9);const u=a.add(V(0,9.81,0)).normalize(),z=f.clone().negate(),x=V().crossVectors(u,z).normalize(),y=V().crossVectors(z,x);const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));q.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),cl(a.length()*.002+.05,0,.14)));return{p:mpos(t),v,q}};
// ---- 鳳凰飛彈: 從機腹落下, 點火, 超前後微微爬升 ----
const P0=own(T.phx),Q0=quatAt(T.phx),fd=V(0,0,-1).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(up0,st(T.phx)[3])),rt=V(1,0,0).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(up0,st(T.phx)[3])),v0=path.spd(T.phx);
const ppos=t=>{const a=t-T.phx,b=Math.max(0,a-.55),k=Math.min(b,2),j=cl(b-2,0,3),h=Math.max(0,b-5),ad=55*k*k+220*j+100*j*j+820*h;return P0.clone().addScaledVector(fd,v0*a+ad-1.5).addScaledVector(rt,-.0-22*ss(3,10,a)).addScaledVector(up0,-2.6-3.4*ss(0,.7,a)*Math.min(a/.7,1)+13*ss(.75,2.5,a)+40*ss(2.5,7,a)-20*ss(8,11,a))};
// ---- 熱焰彈 ----
const FN=14,FR=[...Array(FN)].map((_,i)=>({t:194.0+i*.30,s:i%2?1:-1,a:RR(.7,1.2),b:RR(-.1,.35)}));
const FC=FR.map(f=>{const m=mst(f.t),x=V(1,0,0).applyQuaternion(m.q),y=V(0,1,0).applyQuaternion(m.q);return{p:m.p.clone().addScaledVector(V(0,0,1).applyQuaternion(m.q),6),v:m.v.clone().addScaledVector(x,f.s*24*f.a).addScaledVector(y,-14*f.a+20*f.b)}});
const fpos=(i,t)=>{const f=FC[i],a=t-FR[i].t,k=1.35;return f.p.clone().addScaledVector(f.v,k*(1-Math.exp(-a/k))).addScaledVector(up0,-3.2*a*a*.6)};
// ---- 響尾蛇: 0 被熱焰彈騙走, 1 命中 ----
const DF=4,rail=[V(-2.95,-1.55,1.0),V(2.95,-1.55,1.0)],apos=(k,t)=>{const tl=k?T.a2:T.a1,te=k?T.hit:T.decoy,u=cl((t-tl)/(te-tl)),o0=rail[k].clone().add(V(0,0,-1.5*Math.min((t-tl)*3,1))).applyQuaternion(quatAt(t)).add(own(t));let g=mpos(t);if(!k)g.lerp(fpos(DF,Math.max(t,FR[DF].t)),ss(.76,.97,u));const e=.50*u+.50*u*u,r=o0.lerp(g,e),w=Math.sin(u*PI);return r.addScaledVector(V(0,1,0).applyQuaternion(quatAt(t)),(k?3:2.5)*w*w+1.2*Math.sin(t*9+k)*w).addScaledVector(V(1,0,0).applyQuaternion(quatAt(t)),(k?3:-3)*w*w)};
const aimAt=(m,f,t,p)=>{const d=f(t+.04).sub(f(t-.04)).normalize();m.position.copy(f(t)).sub(p);m.quaternion.setFromUnitVectors(V(0,0,-1),d)};
// 飛彈煙跡: 粒子位置固定在空中
// dr: 煙跡跟著空氣往前飄的比例. 原因: 追擊時我機很快就飛過煙跡, 完全不飄的話從座艙幾乎看不到飛彈拖煙
const TR=[];const trail=(f,t0,t1,n,pw,w0,w1,den,dr=0)=>{for(let i=0;i<n;i++){const te=mix(t0,t1,Math.pow((i+.5)/n,pw)),r=[RR(-1,1),RR(-1,1),RR(-1,1),RR(.75,1.25)];TR.push({aim:dr>0,i:TR.length*7+13,p:f(te),te,r,w0,w1,den,dv:dr?own(te+.05).sub(own(te-.05)).multiplyScalar(10*dr):null})}};
trail(ppos,T.phx+.58,T.miss,1000,2.1,.9,7,.50);trail(t=>apos(0,t),T.a1+.10,T.decoy,460,1.3,.34,2.2,.46,.95);trail(t=>apos(1,t),T.a2+.10,T.hit,500,1.3,.34,2.2,.46,.95);
// ---- 爆炸 ----
const HP=mpos(T.hit),HV=mvel(T.hit),HT=3.5,hpos=t=>{const a=Math.max(0,t-T.hit);return HP.clone().addScaledVector(HV,HT*(1-Math.exp(-a/HT))).addScaledVector(up0,9*a)};
const rnd=()=>{const a=R()*2*PI,z=RR(-1,1),s=Math.sqrt(1-z*z);return V(Math.cos(a)*s,z,Math.sin(a)*s)};
const EX=[...Array(320)].map((_,i)=>({d:rnd(),r:Math.pow(R(),.5),s:RR(.7,1.4),l:RR(.7,1.6),b:R(),g:RR(0,1)})),SM=[...Array(150)].map((_,i)=>({te:i/150*7,d:rnd(),s:RR(.7,1.4)}));
const DB=[...Array(26)].map((_,i)=>{const s=i<3?RR(1.2,2.6):RR(.15,.8),m=new THREE.Mesh(mrg([box(s,s*RR(.08,.3),s*RR(.5,1.4),0,0,0,i%3?'#3a4146':'#7d8a92')]),pm);m.visible=false;B.add(m);return{m,d:rnd(),v:RR(16,46),a:rnd(),w:RR(3,11)}});
const fxL=new THREE.DirectionalLight(0xff9a48,0);B.add(fxL,fxL.target);
// ================= 字幕 =================
const SW=2048,SH=224,sbT=tex(SW,SH,()=>{}),sbM=new THREE.Mesh(new THREE.PlaneGeometry(.76,.76*SH/SW,X?16:1,X?2:1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{m:{value:sbT},a:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D m;uniform float a;void main(){vec4 c=texture2D(m,v);gl_FragColor=vec4(c.rgb*.85,c.a*a);}'}));sbM.position.set(0,-.262,-.84);sbM.rotation.x=-.28;sbM.renderOrder=12;K.add(sbM);let last=null;
const subt=t=>{const q=SUB.find(s=>t>=s[0]&&t<s[1]);sbM.material.uniforms.a.value=q?ss(q[0],q[0]+.25,t)*(1-ss(q[1]-.3,q[1],t)):0;sbM.visible=!!q;if(q&&q!==last){last=q;const x=sbT.ctx;x.clearRect(0,0,SW,SH);x.font='bold 104px "WenQuanYi Zen Hei","Noto Sans CJK TC",sans-serif';const w=x.measureText(q[2]).width+110;x.fillStyle='rgba(4,8,6,.72)';x.beginPath();x.roundRect((SW-w)/2,18,w,SH-36,40);x.fill();x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffe9a8';x.fillText(q[2],SW/2,SH/2+4);sbT.needsUpdate=true}};
// ================= 每格更新 =================
let cur={};
const update=(t,p,att)=>{FL=[];GLW=[];PC=0;const m=mst(t),rel=m.p.clone().sub(p),dist=rel.length(),alive=t<T.hit+.12;mig.visible=alive&&dist<9000;mig.position.copy(rel);mig.quaternion.copy(m.q);mig.flame.uniforms.a.value=.35+.65*ss(100,103,t);
 const loc=rel.clone().applyQuaternion(att.clone().invert());cur={t,loc,dist,alive};
 // 遠方反光點. 原因: 幾公里外的飛機小於一個像素, 只能靠反光看到
 if(alive&&dist>700&&t>86)glow(rel,dist*.0032,1.6,1.55,1.4,.8*ss(700,1500,dist));
 // 大 G 迴旋的翼面水氣 (我機與敵機)
 const g=1/Math.cos(path.rol(t)),va=ss(1.7,3,g),nq=att;if(va>.01)for(let i=0;i<150;i++){const s=i%2?1:-1,u=((i*.618)%1),x=mix(1.2,6.2,u),z=mix(4.6,8.2,((i*.377)%1))+u*1.6,fl=.55+.45*Math.sin(t*31+i*2.1)*Math.sin(t*17.3+i);puff(V(s*x,-.72+.5*((i*.271)%1),z).applyQuaternion(nq),mix(.9,1.7,(i*.13)%1),1.15,1.18,1.25,.13*va*fl)}
 if(va>.01)for(let i=0;i<170;i++){const s=i%2?1:-1,a=Math.floor(i/2)/85*.42,tt=t-a,w=V(s*9.7,-.62,7.6).applyQuaternion(quatAt(tt)).add(own(tt)).sub(p);puff(w,.22+a*1.3,1.2,1.22,1.28,.34*va*(1-a/.42))}
 {const a=mvel(t+.5).sub(mvel(t-.5)).length()/9.81,mv=ss(3,7,a)*(dist<900?1:0)*(alive?1:0);if(mv>.01)for(let i=0;i<130;i++){const s=i%2?1:-1,e=Math.floor(i/2)/65,q=e<.4?V(s*mix(.7,4.6,(i*.618)%1),.35,mix(-.5,3.6,(i*.377)%1)).applyQuaternion(m.q).add(m.p).sub(p):(()=>{const n=mst(t-(e-.4)*.6);return V(s*5.6,-.1,3).applyQuaternion(n.q).add(n.p).sub(p)})();puff(q,e<.4?1.3:.35+(e-.4)*1.4,1.15,1.18,1.25,(e<.4?.13:.24*(1-e))*mv)}}
 // 鳳凰飛彈
 phx.visible=t>=T.phx&&t<T.miss;if(phx.visible){aimAt(phx,ppos,t,p);const a=t-T.phx;if(a<.7)phx.quaternion.copy(Q0);if(a>.55){const z=V(0,0,2.3).applyQuaternion(phx.quaternion).add(phx.position),d=z.length();for(let i=0;i<7;i++)glow(V(0,0,2.2+i*.55).applyQuaternion(phx.quaternion).add(phx.position),1.5-i*.13,9,5.2,2.2,.75*(1-i/8));glow(z,Math.max(3.2,d*.011),7,4.6,2.4,.9)}}
 {const a=t-T.miss;if(a>0&&a<6){const q=ppos(T.miss).addScaledVector(rt,60).sub(p),d=q.length();if(a<.6)glow(q,d*.030*(1-a*.8),12,8,4,1-a/.6);puff(q,60+a*22,.75,.74,.74,.8*(1-ss(2,6,a)))}}
 // 響尾蛇
 aim.forEach((q,k)=>{const tl=k?T.a2:T.a1,te=k?T.hit:T.decoy;q.visible=t>=tl&&t<te;if(q.visible){aimAt(q,s=>apos(k,s),t,p);for(let i=0;i<6;i++)glow(V(0,0,1.6+i*.35).applyQuaternion(q.quaternion).add(q.position),.8-i*.08,9,5.6,2.8,.8*(1-i/7));glow(V(0,0,1.7).applyQuaternion(q.quaternion).add(q.position),Math.max(1.5,q.position.length()*.012),8,5,2.6,.9)}});
 for(const q of TR){const a=t-q.te;PC=q.i;if(a<0)continue;const w=(q.w0+(q.w1-q.w0)*(1-Math.exp(-a/3.2)))*q.r[3],k=q.p.clone().sub(p);if(q.dv)k.addScaledVector(q.dv,6*(1-Math.exp(-a/6)));k.x+=q.r[0]*w*.35;k.y+=q.r[1]*w*.35;k.z+=q.r[2]*w*.35;const d=k.length();if(d>9000)continue;const s=Math.max(w,d*.0011);{const g=.86+.42*(.5+.5*q.r[1]);k.g=g}puff(k,s*1.5,k.g,k.g,k.g*1.01,q.den*(q.aim&&t>T.hit?Math.exp(-(t-T.hit)*3.5):1)*Math.exp(-a/16)*(.25+.75*ss(0,.12,a))*Math.min(1,w/s*1.3))}
 // 熱焰彈: 亮點加白煙
 FR.forEach((f,i)=>{const a=t-f.t;if(a<0||t>T.hit+4)return;const br=ss(0,.08,a)*(1-ss(2.6,3.6,a)),gone=!0&&i==DF&&t>T.decoy;if(br>.01&&!gone){const q=fpos(i,t).sub(p),d=q.length(),fk=.85+.15*Math.sin(t*70+i*3);glow(q,Math.max(5.5,d*.018)*fk,14,9.5,5.5,br*(.25+.75*ss(10,70,d)));glow(q,Math.max(1.4,d*.005),30,26,20,br)}for(let j=0;j<60;j++){const te=f.t+(j+.5)*.045;if(te>t||te>f.t+2.7)break;const b=t-te;puff(fpos(i,te).sub(p),1.2+b*2.6,1.02,1.01,1.0,.24*Math.exp(-b/1.8))}});
 {const a=t-T.decoy;if(a>0&&a<5){const q=fpos(DF,T.decoy).sub(p);if(a<.35){glow(q,16*(1-a),14,8,3.5,1-a/.35)}for(let i=0;i<12;i++)puff(q.clone().addScaledVector(EX[i].d,4*(1-Math.exp(-a*3))),3+a*2.2,.5,.48,.47,.5*Math.exp(-a/1.8))}}
 // 命中後的火球與黑煙
 const e=t-T.hit;let li=0;if(e>0&&e<14){const c0=hpos(t).sub(p),gr=1-Math.exp(-e*2.6),heat=Math.exp(-Math.max(0,e-.5)/1.7);if(e<.5)glow(c0,90*(1-e*.9),9,6,3.2,.9*(1-e/.5));glow(c0,46,3.2,1.5,.45,.55*heat*(1-ss(4,7,e)));
  for(const q of EX){const rr=(5+15*gr+1.6*e)*q.r,k=c0.clone().addScaledVector(q.d,rr);k.y+=q.g*e*1.4;const h=cl((1.2-q.r*.75+.45*q.b)-e/(2.6*q.l)),s=(5+8.5*gr+1.0*e)*q.s*(1.25-.5*q.r);const f=h*h*(3-2*h);puff(k,s,mix(.045,5.2*(.35+q.b),f*f),mix(.045,2.0*(.25+q.b),f*f*f),mix(.05,.75,Math.pow(f,5)),mix(.42,.50,f)*(1-ss(7,13,e)))}
  for(const q of SM){if(q.te>e)continue;const b=e-q.te,w=2.6+b*2.2;const k=hpos(T.hit+q.te).sub(p).addScaledVector(q.d,w*.6);k.y-=2;puff(k,w*2.1*q.s,.075,.075,.08,.42*Math.exp(-b/6)*(q.te<2.6?1:.5))}
  li=5.5*heat*cl(1.5-c0.length()/330,.15,1.4);fxL.position.copy(c0).normalize().multiplyScalar(5);fxL.target.position.set(0,0,0)}
 fxL.intensity=li;for(const q of DB){q.m.visible=e>0&&e<9;if(!q.m.visible)continue;const k=1.7*(1-Math.exp(-e/1.7));q.m.position.copy(hpos(t)).addScaledVector(q.d,q.v*k).addScaledVector(up0,-1.6*e*e).sub(p);q.m.quaternion.setFromAxisAngle(q.a,q.w*e);if(e<3.2)for(let j=0;j<5;j++){const te=Math.max(0,e-j*.09),kk=1.7*(1-Math.exp(-te/1.7));puff(hpos(T.hit+te).addScaledVector(q.d,q.v*kk).addScaledVector(up0,-1.6*te*te).sub(p),.9+j*.35,mix(.1,4,Math.exp(-e*1.3)/(1+j)),mix(.1,1.7,Math.exp(-e*1.3)/(1+j)),.1,.5*(1-j/6))}}
 flush(FL,fx,NF);flush(GLW,gl,NG);subt(t)};
// 座艙震動: 公尺
const shake=t=>.0011*ss(105,108,t)*(1-ss(126,132,t))+.0006*ss(136,139,t)*(1-ss(172,178,t))+.0012*Math.exp(-Math.abs(t-T.phx-.6)*3)+.0010*(Math.exp(-Math.abs(t-T.a1-.1)*5)+Math.exp(-Math.abs(t-T.a2-.1)*5))+.0032*Math.exp(-Math.abs(t-T.hit-3)*1.3)+.0016*Math.exp(-Math.max(0,t-T.merge)*3)*(t>=T.merge?1:0);
// 雷達顯示用的距離 (浬), 與畫面距離分開: 前段距離遠, 用表列
const nm=t=>t<100?key(t,[[0,60],[20,42],[45,26],[59,19],[73,12],[84.4,5.2],[92,2],[100,0]]):cur.dist/1852;
// ---- HUD 標示 ----
const hud=(x,HUDT)=>{const t=cur.t,l=cur.loc;if(!cur.alive||t<30)return;const sx=512+l.x/-l.z/HUDT*512,sy=512-(l.y/-l.z+.02)/HUDT*512,inF=l.z<0&&Math.hypot(sx-512,sy-512)<430;x.save();x.strokeStyle=x.fillStyle='#fff';x.lineWidth=7;x.textAlign='center';x.textBaseline='middle';const Fo=s=>x.font=`700 ${s}px "Arial Narrow",Arial,sans-serif`;
 const lk=t>=T.lock&&t<T.merge-1,cl2=t>129,bl=Math.floor(t*4)%2;
 if(inF){const s=cl2?cl(6.5/cur.dist/HUDT*512,34,150):34;if(!lk&&!cl2)x.setLineDash([14,12]);x.strokeRect(sx-s,sy-s,s*2,s*2);x.setLineDash([]);if(lk){x.beginPath();x.moveTo(sx,sy-s-24);x.lineTo(sx+s+24,sy);x.lineTo(sx,sy+s+24);x.lineTo(sx-s-24,sy);x.closePath();x.stroke()}}
 Fo(50);if(lk&&(t>62||bl))x.fillText('LOCK',512,300);if(t>30)x.fillText(nm(t)>=1?nm(t).toFixed(nm(t)>10?0:1)+' NM':Math.round(nm(t)*6076/50)*50+' FT',824,430);
 if(t>T.lock+4&&t<T.phx){x.fillText('AIM-54',197,430);if(t>68&&bl)x.fillText('SHOOT',512,356)}if(t>T.phx&&t<T.miss){x.fillText('AIM-54',197,430);x.fillText('TTI '+Math.ceil(T.miss-t),512,356)}if(t>T.miss&&t<T.miss+4&&bl)x.fillText('MISS',512,356);
 if(t>174){x.fillText('AIM-9  '+(t<T.a1?4:t<T.a2?3:2),197,430);const k=ss(177,183,t),cx=mix(512,sx,k),cy=mix(560,sy,k);if(inF){x.lineWidth=6;x.beginPath();x.arc(cx,cy,mix(120,74,k),0,7);x.stroke()}if(t>183&&t<T.a2&&bl)x.fillText('SHOOT',512,356)}x.restore()};
// ---- 儀表板中央: 雷達 / 機鼻攝影機影像 ----
let tcs=null;const mkTcs=()=>{const n=320,q=new THREE.Scene(),rt=new THREE.WebGLRenderTarget(n,n),old=mig.parent,vs=mig.visible,ps=mig.position.clone(),qs=mig.quaternion.clone();q.background=C('#9fb0a4');q.add(mig,new THREE.HemisphereLight(0xffffff,0x556,2.2));const l=new THREE.DirectionalLight(0xffffff,2);l.position.set(.5,1,.6);q.add(l);mig.visible=true;mig.position.set(0,0,0);mig.quaternion.setFromEuler(new THREE.Euler(.10,PI+.30,.10));const f=mig.flame.uniforms.a.value;mig.flame.uniforms.a.value=0;const cm=new THREE.PerspectiveCamera(20,1,1,200);cm.position.set(0,0,42);cm.updateMatrixWorld();rd.setRenderTarget(rt);rd.setScissorTest(false);rd.clear();rd.render(q,cm);const px=new Uint8Array(n*n*4);rd.readRenderTargetPixels(rt,0,0,n,n,px);rd.setRenderTarget(null);const cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d'),im=x.createImageData(n,n);for(let y=0;y<n;y++)for(let i=0;i<n;i++){const a=((n-1-y)*n+i)*4,b=(y*n+i)*4,v=Math.pow((px[a]*.3+px[a+1]*.6+px[a+2]*.1)/255,.55)*255;im.data[b]=v*.45;im.data[b+1]=v;im.data[b+2]=v*.62;im.data[b+3]=255}x.putImageData(im,0,0);mig.flame.uniforms.a.value=f;mig.position.copy(ps);mig.quaternion.copy(qs);mig.visible=vs;old.add(mig);rt.dispose();tcs=cv};
const panel=x=>{const t=cur.t;if(t<18||t>101)return;x.save();x.beginPath();x.rect(556,218,424,328);x.clip();const G='#62ff9a',Fo=s=>x.font=`700 ${s}px "Arial Narrow",Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';
 const cam=t>45.5&&t<72;if(cam){if(!tcs)mkTcs();const z=mix(.55,1.25,ss(45.5,51,t)),w=424*z,jx=4*Math.sin(t*2.1),jy=3*Math.sin(t*2.9);x.fillStyle='#4a7a5c';x.fillRect(556,218,424,328);x.drawImage(tcs,768-w/2+jx,382-w/2+jy,w,w);x.fillStyle='rgba(0,0,0,.16)';for(let y=218;y<546;y+=6)x.fillRect(556,y,424,2);x.strokeStyle=x.fillStyle='#eafff0';x.lineWidth=4;for(const [a,b] of[[-1,-1],[1,-1],[1,1],[-1,1]]){x.beginPath();x.moveTo(768+a*150,382+b*70);x.lineTo(768+a*150,382+b*105);x.lineTo(768+a*115,382+b*105);x.stroke()}Fo(26);x.fillText('TCS',596,240);if(t>49.5)x.fillText('MIG-29',900,240);if(t>T.lock)x.fillText('LOCK',768,524)}
 else{x.fillStyle='#04140c';x.fillRect(556,218,424,328);x.strokeStyle='rgba(98,255,154,.35)';x.lineWidth=2;for(let i=1;i<4;i++){x.beginPath();x.moveTo(556+i*106,218);x.lineTo(556+i*106,546);x.moveTo(556,218+i*82);x.lineTo(980,218+i*82);x.stroke()}const sw=768+200*Math.sin(t*1.7);x.fillStyle='rgba(98,255,154,.30)';x.fillRect(sw-3,218,6,328);const y=540-cl(nm(t)/50)*310;if(t>20.2){x.fillStyle=G;x.fillRect(768-17,y-6,34,12);x.strokeStyle=G;x.lineWidth=3;if(t>24)x.strokeRect(768-30,y-20,60,40);if(t>40&&t<45.5){Fo(26);x.fillText(Math.floor(t*3)%2?'IFF':'NO REPLY',768,y+44)}}Fo(26);x.fillStyle=G;x.fillText(Math.round(nm(t))+' NM',920,240);x.fillText(t>T.lock?'STT':'TWS',596,240)}x.restore()};
const diag=(a,b,d=1)=>{const o=[];for(let t=a;t<=b;t+=d){const m=mst(t),l=m.p.clone().sub(own(t)).applyQuaternion(quatAt(t).invert()),y=V(0,1,0).applyQuaternion(m.q);const h=hpos(t).sub(own(t)).applyQuaternion(quatAt(t).invert());o.push(`${t.toFixed(1)} 敵機 速 ${m.v.length().toFixed(0)} 相對 ${l.toArray().map(v=>v.toFixed(0))} 傾 ${(Math.acos(cl(y.y,-1,1))/D2).toFixed(0)}`+(t>=T.hit?` 火球 ${h.toArray().map(v=>v.toFixed(0))}`:''))}return o.join('\n')};
// 檢查用: 近看敵機
const view=(d,w)=>{const q=new THREE.Scene(),old=mig.parent,cv=rd.domElement,k=cv.height/cv.width;q.background=C('#6f96bd');mig.visible=true;mig.position.set(0,0,0);mig.quaternion.identity();mig.flame.uniforms.a.value=.3;const l=new THREE.DirectionalLight(0xfff0d8,3);l.position.set(-.5,.9,-.35);q.add(mig,l,new THREE.HemisphereLight(0xcfe2ff,0x7d8a96,1.6));const c=new THREE.OrthographicCamera(-w/2,w/2,w/2*k,-w/2*k,-60,120);c.position.set(...d);if(d[1]>30)c.up.set(1,0,0);c.lookAt(0,.4,0);rd.setRenderTarget(null);rd.setScissorTest(false);rd.setViewport(0,0,cv.width,cv.height);rd.outputColorSpace=THREE.SRGBColorSpace;rd.clear();rd.render(q,c);old.add(mig)};
return{view,update,hud,panel,shake,diag,mig,phx,aim}}
