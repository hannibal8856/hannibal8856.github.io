// 道具: 草莓蛋糕, 切片, 盤子, 手機, 叉子
import {THREE,V,C,PI,RR,reseed,mat,basic,paint,mrg,mesh,S,tube,rbox,curveTube,add} from './lib.js';
const P=(g,c)=>paint(g,C(c)),CR='#fff6ea',SP='#eec27a',BR='#d8202c';
const berry=(x,y,z,s=1,rx=0)=>{const g=new THREE.SphereGeometry(.30*s,14,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=p.getY(i)/(.3*s);p.setXYZ(i,p.getX(i)*(1-.35*k),p.getY(i)*1.25,p.getZ(i)*(1-.35*k))}g.computeVertexNormals();g.rotateX(rx);g.translate(x,y,z);return P(g,BR)};
const blob=(x,y,z,s)=>{const L=[];for(let i=0;i<3;i++)L.push(new THREE.SphereGeometry(s*(1-i*.28),12,10).scale(1,.62,1).translate(x,y+i*s*.55,z));return P(mrg(L),CR)};
export const plate=(r=1.7)=>{const g=new THREE.Group();add(g,P(new THREE.LatheGeometry([[.01,0],[r*.55,0],[r*.62,.05],[r,.24],[r,.30],[r*.6,.12],[.01,.09]].map(a=>new THREE.Vector2(...a)),40),'#f6f4ee'),mat({roughness:.2,side:THREE.DoubleSide}));add(g,P(new THREE.TorusGeometry(r*.97,.03,6,48).rotateX(PI/2).translate(0,.285,0),'#b03028'),mat({roughness:.3}));return g};
// a: 蛋糕剩多少角度
export const cake=(r=1.8,a=PI*2,a0=0)=>{reseed(3);const g=new THREE.Group(),L=[],full=a>6.2,cy=(y,h,rr,c)=>{L.push(P(new THREE.CylinderGeometry(rr,rr,h,56,1,false,a0,a).translate(0,y+h/2,0),c));if(!full)for(const q of[a0,a0+a])L.push(P(new THREE.PlaneGeometry(rr,h).translate(rr/2,y+h/2,0).rotateY(q-PI/2),c))};
 cy(.0,.50,r*.985,SP);cy(.50,.16,r*.99,CR);cy(.66,.50,r*.985,SP);cy(1.16,.18,r*1.0,CR);const sh=new THREE.CylinderGeometry(r*1.015,r*1.015,1.33,56,4,true,a0,a).translate(0,.67,0);L.push(P(sh,CR));
 const n=Math.max(1,Math.round(a/(PI*2)*9));for(let i=0;i<n;i++){const q=a0+(i+.5)/n*a,x=Math.sin(q)*r*.74,z=Math.cos(q)*r*.74;L.push(blob(x,1.40,z,.30*Math.min(1,r/1.5)));L.push(berry(x,1.95,z,.85*Math.min(1,r/1.5)))}if(full){for(let i=0;i<5;i++){const q=i/5*2*PI;L.push(berry(Math.sin(q)*.42,1.62,Math.cos(q)*.42,1,.3))}for(let i=0;i<20;i++){const q=i/20*2*PI;L.push(blob(Math.sin(q)*r*1.02,.08,Math.cos(q)*r*1.02,.17))}}
 if(!full)for(const q of[a0,a0+a])for(let i=0;i<3;i++)L.push(berry(Math.sin(q)*r*(.3+.25*i),.58,Math.cos(q)*r*(.3+.25*i),.42));
 add(g,mrg(L.map(q=>q.index?q.toNonIndexed():q)),mat({roughness:.45,side:THREE.DoubleSide,rim:.15}));return g};
export const phone=()=>{const g=new THREE.Group();add(g,rbox(.78,1.6,.10,.05,0,0,0,C('#15161a')),mat({roughness:.25}));add(g,P(new THREE.PlaneGeometry(.70,1.48).translate(0,0,.056),'#fff'),basic({color:new THREE.Color(1.5,1.8,2.3)}),false);return g};
export const fork=()=>{const g=new THREE.Group();add(g,mrg([tube(V(0,-1,0),V(0,.3,0),.06,.045,6),rbox(.3,.22,.05,.02,0,.38,0),...[-.11,0,.11].map(x=>tube(V(x,.45,0),V(x,.85,.04),.03,.02,5))].map(q=>P(q,'#dfe2e6'))),mat({metalness:.9,roughness:.25}));return g};
