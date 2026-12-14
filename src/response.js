// Keep the original instance transforms as the reset state.
// Hulls, marker points, engine lights and hit tests share the same moving pose.
const exitAxis=V(0,0,-1),localQ=new T.Quaternion(),poseMatrix=new T.Matrix4(),lightPos=V(),localOrigin=V();
const currentDir=V(),worldQ=new T.Quaternion(),frameQ=fleet.quaternion.clone();
let departing=false,escapeAge=0;
for(const u of units){
 const origin=V(),rotation=new T.Quaternion(),size=V();
 u.initial.decompose(origin,rotation,size);
 const sign=Math.sign(u.i),height=u.j*.5;
 // Adjacent rows fan out at different speeds. Their first few seconds are staggered.
 const vx=sign*(2.03+.68*rand()),vy=height*1.49+(rand()-.5)*.54;
 const vz=-.55-u.k*.084-rand()*.55;
 const motion=V(vx,vy,vz),heading=new T.Quaternion().setFromUnitVectors(exitAxis,motion.clone().normalize());
 const bank=new T.Quaternion().setFromAxisAngle(axisZ,(rand()-.5)*.29);heading.multiply(bank);
 u.home=u.pos.clone();u.previous=u.pos.clone();
 u.evade={origin,rotation,size,heading,motion,delay:rand()*.58,duration:1.05+rand()*1.7,drive:1.7+rand()*.8};
}

engines.frustumCulled=false;tg.attributes.position.setUsage(T.DynamicDrawUsage);
function setPose(u,mat,rotation){
 const e=mat.elements;
 u.pos.set(e[12],e[13],e[14]).applyQuaternion(frameQ).add(fleet.position);
 worldQ.multiplyQuaternions(frameQ,rotation);
 u.inv.copy(worldQ).invert();
 u.bow.set(0,0,8.3*u.lengthScale).applyQuaternion(worldQ);
 u.tip.copy(u.pos).add(u.bow);u.base.copy(u.pos).sub(u.bow);
 u.pose.copy(mat);
 for(let n=0;n<3;n++){
  lightPos.fromArray(engineOffsets[n]).applyMatrix4(mat);
  tg.attributes.position.setXYZ(u.eng+n,lightPos.x,lightPos.y,lightPos.z)
 }
}
function uploadFleet(){
 dirtyHulls=true;
 tg.attributes.position.needsUpdate=true
}
function resetFleet(){
 noticeLeft=0;retreatBanner.hidden=true;
 if(departing){
  for(const u of units){
   setPose(u,u.initial,u.evade.rotation);u.previous.copy(u.pos);u.alive=true;
  }
  uploadFleet()
 }else for(const u of units)if(!u.alive)mark(u,true);
 departing=false;escapeAge=0;engines.material.size=7.5;syncHulls(V(0,0,-53),true);
 resetBeams();
 $('formation').textContent='';$('formation').classList.remove('escaping')
}
const retreatAfter=10,retreatBanner=$('retreatBanner');
let noticeLeft=0;
function showRetreat(){
 noticeLeft=4;
 retreatBanner.style.opacity='1';
 retreatBanner.hidden=false;
}
function updateRetreatNotice(dt){
 if(noticeLeft<=0)return;
 noticeLeft=Math.max(0,noticeLeft-dt);
 if(noticeLeft<.65)retreatBanner.style.opacity=String(S(0,.65,noticeLeft));
 if(noticeLeft===0)retreatBanner.hidden=true;
}
function moveFleet(){
 if(!running||free||elapsed<retreatAfter)return;
 if(!departing){
  departing=true;showRetreat();
  beep(255,188,.34,.14);beep(335,250,.42,.11,'sine',.24)
 }
 escapeAge=Math.min(roundSeconds-retreatAfter,elapsed-retreatAfter);
 engines.material.size=7.5+S(0,1.5,escapeAge)*4;
 for(const u of units){
  if(!u.alive)continue;
  u.previous.copy(u.pos);
  const a=u.evade,t=Math.max(0,escapeAge-a.delay);
  if(!t)continue;
  const turn=S(0,a.duration,t);
  const distance=t<1.4?t*t/2.8:t-.7;
  const push=distance+a.drive*(1-Math.exp(-distance*.6));
  localOrigin.copy(a.origin).addScaledVector(a.motion,push);
  if(turn<1)localQ.slerpQuaternions(a.rotation,a.heading,turn);else localQ.copy(a.heading);
  poseMatrix.compose(localOrigin,localQ,a.size);
  setPose(u,poseMatrix,localQ)
 }
 uploadFleet()
}

// A fixed pool of three brief effects. These paths have no connection to player physics.
const rays=Array.from({length:3},()=>({unit:null,age:0,turn:1,sounded:false,life:0}));
let shotIn=.22,fired=0,deflected=0;
const beamGeo=new T.BufferGeometry(),beamVerts=new Float32Array(9*6*3),beamParams=new Float32Array(9*6*3);
beamGeo.setAttribute('position',new T.BufferAttribute(beamVerts,3).setUsage(T.DynamicDrawUsage));
beamGeo.setAttribute('aData',new T.BufferAttribute(beamParams,3).setUsage(T.DynamicDrawUsage));
const beamMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:`attribute vec3 aData;varying vec3 vData;
 void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 vData=vec3(aData.x*gl_Position.w,aData.yz);}`,
 fragmentShader:`varying vec3 vData;
 void main(){
  float u=abs(vData.x*gl_FragCoord.w);
  vec3 hue=mix(vec3(1.,.074,.018),vec3(.036,.61,1.),vData.y);
  float core=1.-smoothstep(.056,.157,u);
  float rim=exp(-u*u*17.);
  float spill=exp(-u*u*3.9)*(1.-smoothstep(.75,1.,u));
  vec3 col=hue*(.98*rim+.42*spill)+vec3(1.,.95,.87)*core*1.12;
  gl_FragColor=vec4(col,vData.z);
 }`
});
beamMat.forceSinglePass=true;
const beams=mesh(effects,beamGeo,beamMat);
beams.frustumCulled=false;beams.visible=false;beams.renderOrder=8;
const pulseGeo=new T.BufferGeometry(),pulseXYZ=new Float32Array(6*3),pulseParams=new Float32Array(6*3);
pulseGeo.setAttribute('position',new T.BufferAttribute(pulseXYZ,3).setUsage(T.DynamicDrawUsage));
pulseGeo.setAttribute('aData',new T.BufferAttribute(pulseParams,3).setUsage(T.DynamicDrawUsage));
const pulses=add(effects,new T.Points(pulseGeo,new T.ShaderMaterial({
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,
 vertexShader:`attribute vec3 aData;varying vec2 vPulse;void main(){
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 gl_PointSize=aData.x;vPulse=aData.yz;}`,
 fragmentShader:`varying vec2 vPulse;void main(){
 vec2 d=gl_PointCoord*2.-1.;float r=length(d);
 vec3 tint=mix(vec3(1.,.22,.045),vec3(.23,.84,1.),vPulse.x);
 float halo=max(0.,exp(-r*4.9)-.008)+.62*exp(-abs(d.y)*48.)*(1.-smoothstep(.04,1.,r));
 gl_FragColor=vec4(halo*tint*1.4+vec3(1.)*exp(-r*r*280.),vPulse.y);
 }`
})));
pulses.frustumCulled=false;pulses.visible=false;pulses.renderOrder=9;
let vertices=0,glints=0;
const source=V(),contact=V(),outlet=V(),plane=V(),cross=V(),viewDir=V(),rightDir=V(),vertDir=V();
const normal=V(),axis=V(),az=V(),rayDir=V(),startPoint=V(),stopPoint=V(),rimVector=V();
function resetBeams(){
 quietLasers();
 for(const r of rays)r.unit=null;
 shotIn=.22;vertices=glints=fired=deflected=0;beams.visible=pulses.visible=false;
}
function startPulse(){
 const slot=rays.find(r=>!r.unit);if(!slot)return;
 let sourceUnit=null,weight=Infinity;
 // Only sample the list already projected for mouse selection.
 const count=seen.length,offset=Math.floor(rand()*count),sideSign=fired%2?1:-1;
 for(let i=0;i<Math.min(count,96);i++){
  const u=seen[(offset+i*29)%count];
  if(u.depth<17||u.sy<innerHeight*.08||u.sy>innerHeight*.9||rays.some(s=>s.unit===u))continue;
  const dx=u.sx/innerWidth-.5,dy=u.sy/innerHeight-.65;
  const d=dx*dx+dy*dy;
  if(d<.026)continue;
  const v=u.depth*(.48+.52*rand())+(dx*sideSign<0?95:0)+Math.abs(.15-d)*130;
  if(v<weight){sourceUnit=u;weight=v}
 }
 if(!sourceUnit){
  for(const u of seen)if(u.depth>16&&u.alive&&u.depth<weight){weight=u.depth;sourceUnit=u}
 }
 if(!sourceUnit)return;
 slot.unit=sourceUnit;slot.turn=rand()>.5?1:-1;slot.age=0;slot.sounded=false;slot.emitted=false;
 slot.life=.69+.16*rand();fired++;
}
function pulsePoint(v,size,c,a){
 const i=glints++*3;pulseXYZ[i]=v.x;pulseXYZ[i+1]=v.y;pulseXYZ[i+2]=v.z;
 pulseParams[i]=size*renderer.getPixelRatio();pulseParams[i+1]=c;pulseParams[i+2]=a
}
const ends=[0,0,1,1,0,1],edges=[-1,1,-1,-1,1,1];
function ribbon(a,b,width,c,power){
 if(power<.003)return;
 const da=plane.subVectors(a,cam.position).dot(viewDir);
 const db=plane.subVectors(b,cam.position).dot(viewDir);
 if(da<.2||db<.2)return;
 // Widen in camera space, keeping a constant perceived thickness at both ends.
 plane.subVectors(a,cam.position);cross.subVectors(b,cam.position);
 const dx=cross.dot(rightDir)/db-plane.dot(rightDir)/da;
 const dy=cross.dot(vertDir)/db-plane.dot(vertDir)/da;
 const l=Math.hypot(dx,dy);if(l<.00001)return;
 normal.copy(rightDir).multiplyScalar(-dy/l).addScaledVector(vertDir,dx/l)
  .multiplyScalar(width*2/(cam.projectionMatrix.elements[5]*innerHeight));
 for(let i=0;i<6;i++){
  const v=ends[i]?b:a,s=edges[i]*(ends[i]?db:da),j=vertices++*3;
  beamVerts[j]=v.x+normal.x*s;beamVerts[j+1]=v.y+normal.y*s;beamVerts[j+2]=v.z+normal.z*s;
  beamParams[j]=edges[i];beamParams[j+1]=c;beamParams[j+2]=power
 }
}
function drawVolley(dt){
 vertices=glints=0;
 if(running){
  shotIn-=dt;
  if(shotIn<=0){startPulse();shotIn=fired%3===1?.22:(departing?.41:.62)+rand()*.24}
  viewDir.setFromMatrixColumn(cam.matrixWorld,2).negate();
  rightDir.setFromMatrixColumn(cam.matrixWorld,0);vertDir.setFromMatrixColumn(cam.matrixWorld,1);
  axis.copy(axisZ).applyQuaternion(probe.quaternion);
  for(const r of rays){
   const u=r.unit;if(!u)continue;
   r.age+=dt;
   if(!u.alive||r.age>r.life){r.unit=null;continue}
   source.copy(u.pos).addScaledVector(u.bow,-.23);source.y+=u.size*.72;
   plane.subVectors(source,cam.position);
   const dz=plane.dot(viewDir);
   if(dz<=2){r.unit=null;continue}
   const x=plane.dot(rightDir)/dz,y=plane.dot(vertDir)/dz;
   plane.subVectors(probe.position,cam.position);
   const z=plane.dot(viewDir);
   const theta=Math.atan2(y-plane.dot(vertDir)/z,x-plane.dot(rightDir)/z);
   az.copy(rightDir).multiplyScalar(Math.cos(theta)).addScaledVector(vertDir,Math.sin(theta));
   rimVector.copy(az).addScaledVector(axis,-az.dot(axis)).normalize();
   contact.copy(probe.position).addScaledVector(axis,.13*probeScale).addScaledVector(rimVector,.375*probeScale);
   const fade=1-S(r.life-.22,r.life,r.age);
   const lineScale=Math.min(1.28,Math.max(.84,innerHeight/890));
   const surge=1+.14*Math.exp(-Math.abs(r.age-.235)*26)+.025*Math.sin(72*r.age);
   pulsePoint(source,82*lineScale,0,S(0,.14,r.age)*fade*surge);
   if(r.age<.12)continue;
   if(!r.emitted){
    r.emitted=true;
    playLaserCue(false,x*cam.projectionMatrix.elements[0],u.id)
   }
   const reach=clamp((r.age-.12)/.115);
   stopPoint.lerpVectors(source,contact,reach);
   ribbon(source,stopPoint,12.2*lineScale*surge,0,fade);
   if(reach<1)continue;
   if(!r.sounded){
    r.sounded=true;deflected++;playLaserCue(true,Math.cos(theta+r.turn*1.19)*.52,u.id+2)
   }
   const progress=clamp((r.age-.235)/.13);
   pulsePoint(contact,(85-19*progress)*lineScale,1,fade*(1.36-progress*.61));
   // A bright cyan fan skims the mirror. Keep the cursor and center clear.
   for(let j=0;j<2;j++){
    const angle=theta+r.turn*(1.19+j*.32);
    rayDir.copy(rightDir).multiplyScalar(Math.cos(angle)).addScaledVector(vertDir,Math.sin(angle)).addScaledVector(viewDir,.25);
    outlet.copy(contact).addScaledVector(rayDir,progress*(j?.84:2.12));
    ribbon(contact,outlet,(j?5.1:9.3)*lineScale*surge,1,fade*(j?.55:.98))
   }
  }
 }
 beams.visible=vertices>0;pulses.visible=glints>0;
 if(vertices){beamGeo.setDrawRange(0,vertices);beamGeo.attributes.position.needsUpdate=beamGeo.attributes.aData.needsUpdate=true}
 if(glints){pulseGeo.setDrawRange(0,glints);pulseGeo.attributes.position.needsUpdate=pulseGeo.attributes.aData.needsUpdate=true}
}
