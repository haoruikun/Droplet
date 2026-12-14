// Exterior of Mantis. The impact plane faces -Z and the fleet is ahead of it.
const breach=(()=>{
 const rig=group(scene,0,0,-15),shells=group(rig),left=group(shells),right=group(shells),hatch=group(shells);
 rig.visible=false;hall.visible=false;
 let n=15743;
 const random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 const white=metal(0xa1b5c9),gray=metal(0x495e70),iron=metal(0x1e2a3e),midnight=metal(0x080d19),
 rust=metal(0xc15821),edge=basic(0xffb660),ice=basic(0xabe4ff);
 const rect=(p,m,x,y,z,w,h,d)=>box(p,m,x,y,z,w,h,d);
 const sign=basic(0xffffff,{map:tex(1024,256,c=>{
  c.fillStyle='#172536';c.fillRect(0,0,1024,256);
  c.fillStyle='#ef8741';c.fillRect(0,0,16,256);c.fillRect(740,24,249,9);
  c.fillStyle='#dee9f5';c.font='bold 139px sans-serif';c.fillText('螳 螂 号',61,155);
  c.font='bold 45px monospace';c.fillText('M A N T I S     /    0 7',66,219);
  for(let i=0;i<26;i++)c.fillRect(747+i*9,99,i%3?3:6,109);
 })});
 for(const s of [-1,1]){
  const part=s<0?left:right;
  // Box keel, recessed observation deck and overlapping armour courses.
  rect(part,midnight,s*7.36,0,2.74,14.65,5.25,4.96);
  rect(part,iron,s*7.75,0,2.73,13.32,6.27,3.72);
  rect(part,gray,s*7.77,.29,2.81,14,6.04,3.34);
  for(let row of [-1,1]){
   let panel=group(part,s*7.69,row*2.64,1.4);
   panel.rotation.x=-row*.56;
   rect(panel,gray,0,0,0,14.43,1.52,2.08);
   for(let j=-5;j<=5;j++){
    rect(panel,j%4?white:gray,1.28*j,0,-1.095,1.245,1.38,.178);
    rect(panel,iron,1.28*j,.41*row,-1.2,1.04,.18,.065);
    if(j%4===2||j===-2)rect(panel,rust,1.28*j+.2,0,-1.204,.31,1.39,.048)
   }
   rect(part,iron,s*7.88,row*1.77,.024,14.09,.54,.67);
   rect(part,gray,s*7.88,row*2.02,-.29,14.08,.081,.15);
   for(let j=0;j<58;j++)rect(part,j%3===0?edge:j%7===2?gray:ice,s*(1.47+.231*j),row*1.78,-.32,.163,.074,.035);
  }
  for(let j=0;j<7;j++){
   let x=s*(1.874+1.932*j);
   rect(part,gray,x,0,0,1.88,2.99,.682);
   for(let row of [-1,1]){
    rect(part,(j+row)%3?white:gray,x,row*.756,-.37,1.814,1.407,.128);
    for(let k=0;k<4;k++)rect(part,iron,x+.31+k*.108,row*1.23,-.442,.065,.254,.026);
    rect(part,iron,x-.47,row*.93,-.46,.595,.181,.051);
    rect(part,row===1?ice:edge,x-.47,row*.93,-.497,.285,.035,.035);
   }
   if(j===0||j===4||j===6){
    rect(part,iron,x,0,-.476,.617,3.13,.303);
    rect(part,rust,x,0,-.63,.283,3.146,.089);
    for(let k=-3;k<=3;k++)rect(part,gray,x,k*.39,-.723,.541,.097,.167)
   }
  }
  const tip=group(part,s*14.4,.038,2.21);
  for(let j=0;j<3;j++){
   rect(tip,j===1?gray:iron,s*j*.71,0,0,1.22,5.28-j*.94,4.65-j*.8);
   rect(tip,white,s*j*.71,0,-2.28+j*.414,.553,4.45-j*.94,.29)
  }
  if(s===1){
   rect(part,iron,5.587,.05,-.565,6.427,1.714,.36);
   plate(part,sign,5.587,.05,-.757,6.15,1.536).rotation.y=pi;
   for(let j=0;j<2;j++){
    rect(part,iron,8.12,3.43+j*.915,2.85,6.15-j*2.1,1.53,2.93-j*.85);
    rect(part,gray,8.12,4.015+j*.916,2.79,6.29-j*2.08,.426,3-j*.89);
    for(let h=-6;h<=6;h++)rect(part,ice,8.12+h*(.411-.13*j),3.716+j*.94,1.365+j*.427,.212,.098,.103)
   }
   for(let i=0;i<7;i++)rect(part,white,7+i*.46,5,.73+random()*2,.078,1+random()*2.38,.089);
  }else{
   for(let i=0;i<2;i++){
    rect(part,iron,-5,-.61+i*1.24,-.51,4.27,.935,.24);
    for(let j=0;j<17;j++)rect(part,gray,-7+j*.245,-.61+i*1.24,-.668,.129,.847,.176)
   }
  }
  batch(part)
 }
 for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
  rect(hatch,(j+k)%2===0?gray:iron,j*.392,k*.62,-.153,.376,.589,.505);
  rect(hatch,(j+k)%3===0?white:gray,j*.392,k*.62,-.439,.35,.538,.079);
 }
 batch(hatch);
 const fire=group(rig);
 const hot=add(rig,new T.PointLight(0xff8a32,0,32,2),0,0,-2.19);
 const radiant=glow(fire,0xff991e,0,0,-1.61,30,30,1);
 const center=glow(fire,0xffeed5,0,0,-2.4,13,13,2);
 const flare=glow(fire,0xffcb80,0,0,-2.27,42,1.14,1);
 const shine=glow(fire,0xff7335,0,0,-1.32,36,3,1);
 const impactMat=basic(0xffcd7b,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
 const wave=mesh(fire,new T.RingGeometry(.982,1,92),impactMat,0,0,-1.21);
 // A tiled noise field drives the rolling edges of the individual fireballs.
 const size=128,field=new Uint8Array(size*size*4);
 for(let i=0;i<field.length;i++)field[i]=random()*256;
 const noise=new T.DataTexture(field,size,size);noise.wrapS=noise.wrapT=T.RepeatWrapping;
 noise.magFilter=noise.minFilter=T.LinearFilter;noise.needsUpdate=true;
 const plumes=[];
 const plasma=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{texel:{value:noise},age:{value:0},seed:{value:0}},
  vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 uv0;uniform float seed,age;uniform sampler2D texel;
  void main(){
   vec2 p=uv0*2.-1.;float d=length(p);if(d>1.)discard;
   vec2 q=p*(.035-.012*age)+vec2(seed,.033*age);
   vec4 a=texture2D(texel,q);q+=.007*(a.xy-.5);
   float f=.43*a.x+.29*texture2D(texel,q*2.37).y+.17*texture2D(texel,q*5.8).z+.11*texture2D(texel,q*13.).w;
   float h=1.04-d*.76+1.28*(f-.55)-.54*age;
   float density=smoothstep(.05,.23,1.-d+(f-.52)*.66)*(1.-smoothstep(.77,1.,d));
   vec3 c=mix(vec3(.043,.018,.016),vec3(.72,.057,.004),smoothstep(.12,.43,h));
   c=mix(c,vec3(1.65,.48,.031),smoothstep(.42,.61,h));
   c=mix(c,vec3(2.1,1.42,.67),smoothstep(.58,.82,h));
   gl_FragColor=vec4(c,density*(1.-smoothstep(.74,1.51,age)));
   #include <colorspace_fragment>
  }`});
 for(let i=0;i<22;i++){
  const mat=plasma.clone();mat.uniforms.texel.value=noise;mat.uniforms.seed.value=random();
  const p=mesh(fire,flat,mat),a=i*2.399;
  const x=i<3?0:Math.cos(a)*(2.1+random()*7.8);
  plumes.push({p,x:x>0?x*.51:x,y:Math.sin(a)*(1+random()*3.8),z:-.78-random()*2.35,
   delay:i<3?0:Math.abs(x)*.046+random()*.093,r:i<3?7.8:3.1+random()*5.24})
 }
 const chips=new T.InstancedMesh(cube,metal(0xb2bac2),153);
 chips.frustumCulled=false;fire.add(chips);
 const sparks=new T.InstancedMesh(cube,basic(0xffeb9e),325);
 sparks.frustumCulled=false;fire.add(sparks);
 const plans=[];
 for(const layer of [chips,sparks]){
  const shrapnel=layer===chips;
  for(let i=0;i<layer.count;i++){
   let a=random()*tau,v=shrapnel?3+random()*14:9+random()*23;
   const direction=V(Math.cos(a),Math.sin(a)*.85,-.12-random()*.67).normalize();
   const w=shrapnel?.035+.39*random()**3:.014+random()*.021;
   const scale=shrapnel?V(w,w*(.66+2.2*random()),w*.245):V(w,w,.147+random()*.88);
   plans.push({layer,i,direction,v,scale,delay:random()*.163,spin:4+random()*14,shrapnel});
   layer.setColorAt(i,C(shrapnel?[0x929faf,0x57617b,0xff6c28,0xcab3a9][i%4]:[0xff6311,0xff9e36,0xffefb9][i%3]))
  }
 }
 const piece=new T.Object3D(),toward=V(0,0,1),target=V();
 const sun=add(rig,new T.DirectionalLight(0xd6ecff,2.43),4,9,-6);
 const impact=.295;
 function clear(){
  rig.visible=false;hot.intensity=0;
  streaks.visible=false;probe.visible=true;fleet.visible=true
 }
 function update(t){
  tracer.show(false);rig.visible=true;outer.visible=true;hall.visible=false;
  bayLights.forEach(([l])=>l.intensity=0);key.intensity=2.84;
  const age=t-impact,u=Math.max(0,age),hit=age>=0;
  const fireLight=Math.exp(-u*2.26),pulse=S(.09,.29,t);
  const z=-15-u*(10.24+2.70*u);
  const rotate=S(.49,1.59,t),chase=S(.23,1.19,t),arrival=S(1.04,bayExit,t);
  const theta=.52+rotate*(pi-.52),dist=mix(18.2,.58,1-(1-chase)**1.52);
  const shake=hit?.093*Math.exp(-u*4.45):0;
  const x=dist*Math.sin(theta),y=mix(3.49,.115,1-(1-chase)**1.52);
  probe.visible=hit;probe.position.set(0,0,z);
  probe.rotation.set(0,-.45*arrival,0);
  cam.position.set(x+shake*Math.sin(86*t),y+shake*Math.cos(107*t),z-dist*Math.cos(theta));
  target.set(1.25*(1-chase)**2,.1135*arrival,z+.45*(1-chase));
  cam.lookAt(target);cam.rotateZ(-.098+.08*arrival+.015*shake*Math.sin(63*t));
  cam.fov=42+9*S(.2,.74,t)+31*S(.84,1.62,t);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  dome.position.copy(cam.position);stars.position.copy(cam.position);
  fleet.visible=t>.51;
  engines.material.opacity=.88;
  // The central plate ruptures first. Both ends buckle and drift apart.
  shells.rotation.z=-.09;hatch.visible=!hit;
  for(const part of [left,right]){
   const s=part===left?-1:1;
   part.position.x=s*(u*1.6+u*u*2.7);
   part.position.y=s*.8*u*u;part.rotation.z=s*(.12*u+.28*u*u);
   part.rotation.y=-s*.49*u*u
  }
  hot.intensity=hit?690*fireLight+85:13*pulse*pulse;
  fire.visible=hit;
  if(hit){
   const expand=1-Math.exp(-u*6.1);
   for(const e of plumes){
    const a=u-e.delay;e.p.visible=a>0;
    if(a<=0)continue;
    const r=1-Math.exp(-a*5.1);
    e.p.position.set(e.x*expand,e.y*expand,e.z*r-.77);
    e.p.quaternion.copy(cam.quaternion);
    e.p.scale.setScalar((.043+r)*e.r*(1-.19*S(.34,.78,u)));e.p.material.uniforms.age.value=a
   }
   for(const v of plans){
    const a=Math.max(0,u-v.delay);
    piece.position.copy(v.direction).multiplyScalar(.29+a*v.v);piece.position.z-=.9;
    piece.scale.copy(v.scale).multiplyScalar(a<=0?0:v.shrapnel?1:1-S(.29,.98,a));
    if(v.shrapnel)piece.rotation.set(v.i+a*v.spin,v.i*1.3+a*9,a*4);
    else piece.quaternion.setFromUnitVectors(toward,v.direction);
    piece.updateMatrix();v.layer.setMatrixAt(v.i,piece.matrix)
   }
   chips.instanceMatrix.needsUpdate=sparks.instanceMatrix.needsUpdate=true;
   wave.scale.setScalar(.28+u*29);impactMat.opacity=.68*(1-S(0,.41,u));
   radiant.material.opacity=1.82*fireLight;center.material.opacity=2.28*fireLight;
   flare.material.opacity=1.54*fireLight;shine.material.opacity=1.29*fireLight
  }
  streaks.visible=t>1.22;streaks.position.z=z;streaks.material.opacity=.32*S(1.22,1.44,t)*(1-S(1.44,1.62,t));
  const flash=hit?.64*Math.exp(-u*16):0;
  $('flare').style.background='#ffedce';
  $('flare').style.opacity=String(Math.max(flash,1-S(0,.17,t)));
  const reflection=t<.55?0:t<1.13?1:2;
  if(lastReflection!==reflection){
   const burning=rig.visible;probe.visible=false;streaks.visible=false;
   if(reflection===2)rig.visible=false;
   mirror.position.copy(probe.position);mirror.update(renderer,scene);
   probe.visible=hit;rig.visible=burning;lastReflection=reflection
  }
  if(hit)tracer.update(Math.min(-15-z,dist*mix(1.65,.32,S(.86,1.46,t))),1.15);
 }
 // Prepare GPU programs before the poster is painted. No pre-roll is presented.
 let prepared=false;
 function prepare(){
  if(prepared)return;
  prepared=true;
  update(.84);damage.warm();
  renderer.setScissor(0,0,2,2);renderer.setScissorTest(true);
  renderer.render(scene,cam);
  renderer.setScissorTest(false);damage.reset();
  clear();tracer.show(false);lastReflection=-1;
  $('flare').style.opacity=0;
 }
 return {update,clear,prepare,plasma}
})();
