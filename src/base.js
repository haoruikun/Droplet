(()=>{
'use strict';
const T=THREE,$=id=>document.getElementById(id),pi=Math.PI,tau=2*pi,V=(...p)=>new T.Vector3(...p),C=c=>new T.Color(c),clamp=x=>Math.min(1,Math.max(0,x)),mix=(x,y,a)=>x+(y-x)*a,S=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
let seed=84742;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false});
document.body.prepend(renderer.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.038,3600);
scene.background=C(0x030713);
function resize(){let w=innerWidth,h=innerHeight;cam.aspect=w/h;renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,Math.sqrt(3200000/(w*h))));renderer.setSize(w,h);cam.updateProjectionMatrix()}
resize();window.addEventListener('resize',resize);
function add(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
const group=(parent,...p)=>add(parent,new T.Group(),...p),mesh=(parent,g,m,...p)=>add(parent,new T.Mesh(g,m),...p);
const basic=(color,opts={})=>new T.MeshBasicMaterial({color,...opts}),metal=(color,specular=0x58606a,shininess=34)=>new T.MeshPhongMaterial({color,specular,shininess,flatShading:true});
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,10);
function box(p,m,x,y,z,w,h,d,geo=cube){let o=mesh(p,geo,m,x,y,z);o.scale.set(w,h,d);return o}
function batch(parent){
 parent.updateWorldMatrix(true,true);const inverse=parent.matrixWorld.clone().invert(),sets=new Map(),all=[];
 parent.traverse(o=>{if(!o.isMesh || o.isInstancedMesh)return;let key=o.geometry.uuid+o.material.uuid;if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o);all.push(o)});
 for(const set of sets.values()){
 let a=set[0],ins=new T.InstancedMesh(a.geometry,a.material,set.length);
 set.forEach((o,i)=>ins.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)));parent.add(ins)}
 for(let o of all)o.removeFromParent();
}
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const halo=tex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);for(let [pos,int] of [[0,1],[.06,.74],[.18,.32],[.42,.097],[1,0]])g.addColorStop(pos,'rgba(255,255,255,'+int+')');c.fillStyle=g;c.fillRect(0,0,128,128)});
function glow(p,color,x,y,z,w,h,a){let sp=add(p,new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color,opacity:a})),x,y,z);sp.scale.set(w,h,1);return sp}
const hall=group(scene),body=group(hall),outer=group(scene),steel=metal(0x2c3c4d),alloy=metal(0x627788),black=metal(0x101924,0x29303a),rubber=metal(0x080e17,0x090e12),gold=metal(0xd97622),lit=basic(0xe8f8ff),blue=basic(0x77caff),orange=basic(0xff9b36);
const amb=add(scene,new T.HemisphereLight(0xc9ddff,0x627eae,.69)),key=add(scene,new T.DirectionalLight(0xffebcf,2.4),7,5,-6);
const bayLights=[];
for(const [x,y,z,c,i] of [[0,2.6,1,0xd2efff,15],[-2,-1.2,-2,0x64beff,8],[2,.1,-4.6,0xff944b,7],[0,0,-10,0xdff8ff,35]]){
 let l=add(scene,new T.PointLight(c,i,10,2),x,y,z);bayLights.push([l,i])}
const faceMap=tex(1024,512,c=>{
 c.fillStyle='#172433';c.fillRect(0,0,1024,512);c.fillStyle='#b5c9d3';c.font='bold 140px sans-serif';c.fillText('螳 螂 号',60,204);c.font='500 66px monospace';c.fillText('M A N T I S   /   0 7',65,315);
 c.fillStyle='#ec9d51';for(let i=0;i<26;i++)c.fillRect(66+i*34,403,i%5?3:6,i%5?19:39);c.fillRect(65,54,883,6)
});
const panel=basic(0xffffff,{map:faceMap}),flat=new T.PlaneGeometry();
function plate(p,m,x,y,z,w,h){let ob=mesh(p,flat,m,x,y,z);ob.scale.set(w,h,1);return ob}
const arch=(p,z,r,w,d,m)=>{for(let i=0;i<8;i++){let g=group(p,0,0,z);g.rotation.z=i*pi/4;box(g,m,0,r,0,2*r*.418,w,d)}};
for(let i=0;i<8;i++){
 const p=group(body);p.rotation.z=i*pi/4;
 box(p,rubber,0,3.64,-1,3.09,.3,14);
 for(let j=0;j<7;j++){
 let z=4.75-1.7*j;
 box(p,i%2?steel:alloy,0,3.49,z,2.54,.15,1.64);
 box(p,black,0,3.385,z,1.46,.085,1.52);
 box(p,steel,0,3.32,z,1.29,.065,1.35);
 for(let k=0;k<5;k++)box(p,black,-.11,3.274,z-.46+.086*k,.72,.05,.038);
 for(let s of [-1,1]){
 box(p,black,s*1.17,3.34,z,.34,.25,1.73);
 box(p,alloy,s*1.38,3.32,z,.052,.1,1.73);
 box(p,i%2?lit:blue,s*1.17,3.2,z,.092,.025,j%3===2?.33:1.36);
 box(p,steel,s*.86,3.22,z,.075,.18,1.61);
 box(p,gold,s*.85,3.11,z+.56,.105,.06,.18);
 }
 }
}
for(let z of [-5.55,-3.1,2.6,4.6]){arch(body,z,3.17,.32,.33,black);arch(body,z+.16,3.15,.16,.08,alloy);arch(body,z+.22,3.07,.035,.03,blue)}
for(let s of [-1,1]){
 for(let h of [-1,1]){
 let arm=group(body,s*2.42,h*1.36,.15);arm.rotation.z=s*h*.51;
 box(arm,black,0,0,0,1.73,.46,.67);box(arm,alloy,0,.07,0,1.42,.45,.71);
 for(let z of [-.24,.24])box(arm,black,-s*.7,-.02,z,1.3,.22,.18);
 box(arm,alloy,-s*1.13,0,0,.35,.42,.85);box(arm,gold,-s*1.23,0,0,.095,.44,.86);
 let joint=box(arm,black,-s*.48,.04,0,.69,.9,.69,cylinder);joint.rotation.x=pi/2;
 box(arm,alloy,-s*.48,.04,.445,.5,.06,.5,cylinder).rotation.x=pi/2;
 box(arm,blue,-s*.48,.04,.48,.18,.03,.18,cylinder).rotation.x=pi/2;
 }
 for(let h of [-1,1])glow(body,0x79c9ff,s*2.23,h*2.28,-2.6,3,2,.32)
}
const doors=[];
for(let s of [-1,1]){
 const p=group(hall);doors.push([p,s]);
 box(p,black,s*1.8,0,-5.97,3.596,7.2,.34);
 for(let j=0;j<3;j++){
 const y=(j-1)*2.12;box(p,steel,s*1.64,y,-5.75,3.1,2.05,.13);
 for(let k=0;k<4;k++)box(p,black,s*(2.32+k*.12),y,-5.67,.07,1.34,.04)
 }
 box(p,rubber,s*.21,0,-5.51,.4,6.6,.37);
 box(p,orange,s*.045,0,-5.309,.026,5.3,.02);
 for(let j=-5;j<=5;j++)box(p,gold,s*.245,.55*j,-5.31,.21,.24,.033).rotation.z=-.39;
 box(p,black,s*1.25,0,-5.58,1.6,1.1,.2);if(s>0)plate(p,panel,s*1.25,0,-5.47,1.48,.74);
 if(s<0)for(let k=0;k<8;k++)box(p,k===2||k===3?blue:steel,-.65-.17*k,.19,-5.46,.1,.21,.02);for(let y of [-1.48,1.48]){box(p,black,s*1.46,y,-5.54,2.17,.35,.17);box(p,orange,s*1.46,y,-5.429,1.56,.07,.02);glow(p,0xff8f3a,s*1.45,y,-5.32,3,.61,.52)}
 batch(p);
}
for(let i=0;i<8;i++){let p=group(body);p.rotation.z=i*pi/4;box(p,steel,0,3.13,-17,2.61,.4,22);
for(let s of [-1,1]){box(p,black,s*.87,2.89,-17,.33,.18,22);box(p,lit,s*.87,2.78,-17,.11,.05,22)}}
for(let j=0;j<9;j++){let z=-6.8-2.52*j;arch(body,z,2.83,.34,.44,black);arch(body,z+.23,2.75,.1,.03,j%3?alloy:orange)}
for(let i=0;i<8;i++){
 let g=group(body);g.rotation.z=pi*i/4;
 for(let s of [-1,1]){for(let j=0;j<4;j++){
 let z=1.35-1.7*j;
 glow(g,0x70caff,s*1.17,3.14,z,1.25,1.25,.32);
 box(g,lit,s*1.17,3.187,z,.054,.012,j===0||j===3?.31:1.3)
 }}
}
batch(body);
const gateMat=basic(0xebf8ff,{transparent:true,depthWrite:false});
const veil=plate(hall,gateMat,0,0,-28.28,7.4,7.4);
const glare=glow(hall,0xa1dfff,0,0,-26.5,25,25,1.5);
const flash=glow(hall,0xdbf5ff,0,0,-22,15,15,1.55);
