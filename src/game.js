// Flight state. Ship positions are in world space; the fleet stays on its tilted lattice.
const shipPos=V(),axisZ=V(0,0,1),dir=V(),side=V(),up=V(),ahead=V(),upAxis=V(0,1,0),scratch=V(),delta=V(),local=V(),end=V(),prev=V(),turnQ=new T.Quaternion();
const center=V(0,-7,-410),held=new Set(),goal=60,roundSeconds=60;
let active=false,paused=false,finished=false,free=false,running=false,press=false,focus=false,hasMoved=false;
let yaw=0,pitch=0,aimYaw=0,aimPitch=0,flight=null,speed=0,slow=0,charge=1,points=0,kills=0,chain=0,bestChain=0,combo=0,clock=roundSeconds,elapsed=0,feedback=0,alertTime=0,hint='',oldBest=0,readyTime=0;
let pointer={x:innerWidth*.5,y:innerHeight*.48},chosen=null,path=[],highlight=[],seen=[],timerText='',prompt='',cool=0;
const sight=$('sight'),pen=sight.getContext('2d');
const cruiseSpeed=42,boostFactor=10;
let queuedPress=null,exitBlend=1,exitDrift=0,exitFlash=0;
const flightKeys=new Set(['w','a','s','d','q','e','shift',' ']);
let boostFX=0,boostTime=0;
const boosting=()=>held.has(' ');
function resetKeys(){
 press=false;focus=false;queuedPress=null;held.clear();boostFX=boostTime=0;
 $('boostReadout').hidden=true;$('boostKey').classList.remove('on');
}
const format=n=>String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');
function lookToward(v){
 let a=Math.atan2(v.x,-v.z);aimYaw=yaw+Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));
 aimPitch=Math.max(-1.33,Math.min(1.33,Math.atan2(v.y,Math.hypot(v.x,v.z))));
}
function faceFleet(){
 exitDrift=0;
 let best=null,dBest=Infinity;
 for(let u of units)if(u.alive){
 let d=u.pos.distanceToSquared(center);if(d<dBest&&u.pos.distanceToSquared(shipPos)>2500){best=u;dBest=d}}
 lookToward(scratch.copy(best?best.pos:center).sub(shipPos));flight=null;press=false;beep(235,430,.23,.09)
}
// Reset before the exterior shot, so it always shows an intact fleet.
function prepareRound(isFree){
 active=paused=finished=running=false;free=isFree;
 resetKeys();resetFleet();damage.reset();effects.visible=false;
 flight=null;chosen=null;path=[];seen=[];
 speed=slow=points=kills=chain=bestChain=combo=elapsed=hitFx=feedback=alertTime=readyTime=cool=0;
 charge=1;clock=roundSeconds;prompt='';hasMoved=false;
 pointer.x=innerWidth*.5;pointer.y=innerHeight*.48;
 $('tip').innerHTML='';$('recap').textContent='';
 try{oldBest=+localStorage.getItem('droplet-score-60s')||0}catch(e){}
}
// Keep inputs received during the breach and take over at its last camera pose.
function enterFlight(){
 active=true;document.body.className='run battle';
 prepareLaserAudio();effects.visible=true;
 yaw=aimYaw=pitch=aimPitch=0;
 shipPos.copy(probe.position);exitBlend=exitFlash=0;
 exitDrift=Math.max(0,53+shipPos.z);
 cam.updateMatrixWorld();direction();tail(true);
 $('flare').style.opacity='0';$('flare').style.background='#ffc483'
}
function menu(over=false){
 if(!active||outro.playing)return;quietImpacts();quietLasers();if(!over)theme.pause();paused=true;finished=over;resetKeys();document.body.className='run battle menu';$('flare').style.opacity=0;
 if(over){
 document.body.classList.add("results");
 if(!free&&points>oldBest){try{localStorage.setItem('droplet-score-60s',String(points))}catch(e){}}
 fadeTheme('results',2);
 }
 $('headline').textContent=over?(points>oldBest?'个人新纪录':'最高分　'+format(oldBest)):(free?'自由飞行':'60 秒　/　贯穿 60 艘');
 $('title').textContent=over?(kills>=goal?'突破舰阵':'挑战结束'):'已暂停';
 $('report').innerHTML=[['贯穿舰数',kills],['最高连击',bestChain],['得分',points]].map(([label,n])=>'<div><span class="cap">'+label+'</span><strong>'+format(n)+'</strong></div>').join('');
 $('newRound').hidden=over;$('resume').textContent=over?'再战一局':'继续飞行';$('changeMode').textContent=free?'计时挑战':'自由飞行'
}
function resume(){if(finished){launch(free);return}playTheme();paused=false;document.body.className='run battle';last=performance.now()}
$('pauseButton').onclick=()=>menu();$('resume').onclick=resume;$('changeMode').onclick=()=>launch(!free);$('newRound').onclick=()=>launch(free);
$('mAudio').onclick=mute;$('mFull').onclick=fullscreen;
$('intro').onclick=()=>{active=paused=finished=false;damage.reset();effects.visible=false;resetKeys();resetFleet();$('flare').style.background='#e3f4ff';restart()};
function signal(msg,t=1.65){hint=msg;alertTime=t}
function direction(){
 ahead.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
 side.crossVectors(ahead,upAxis).normalize();up.crossVectors(side,ahead).normalize()
}
function destroy(u){
 if(!u.alive)return;running=true;mark(u,false);blast(u,true);kills++;chain=combo>0?chain+1:1;combo=2.6;bestChain=Math.max(chain,bestChain);
 let value=(u.bonus?200:100)*Math.min(5,1+Math.floor((chain-1)/4));points+=value;
 charge=Math.min(1,charge+.06);impactSound(false,(u.pos.dot(side)-shipPos.dot(side))*.145);feedback=1.05;
 $('recap').textContent=(chain>1?chain+' 连击　':'')+(u.bonus?'双倍　':'')+'+'+value;
 if(kills===goal&&!free){signal('目标达成　·　继续刷新得分',2.5);beep(420,860,.58,.18)}
}
// Swept collision in model space. Do not count the plume as part of the probe.
const hullSections=[
 [0,.14,-5.6,.81,.64,3.02],[0,0,-.26,.99,.75,6.94],
 [0,.01,4.72,1.45,1.02,2.93],[0,.68,1.14,.68,.59,2.71],
 [0,1.57,2.48,.5,.61,.87],[0,-.94,3.95,.86,.38,1.65],
 [-1.67,0,3.48,.47,.46,3.64],[1.67,0,3.48,.47,.46,3.64],
 [-1.72,0,6.85,.623,.64,1.58],[1.72,0,6.85,.623,.64,1.58]
];
function intersectsShip(u,p,v){
 const a=u.size,l=u.lengthScale;
 const px=p.x/a,py=p.y/a,pz=p.z/l,dx=v.x/a,dy=v.y/a,dz=v.z/l;
 const r=probeRadius/a,tip=probeLength*.5/l;
 for(const h of hullSections){
  const rx=h[3]+r,ry=h[4]+r,rz=h[5]+tip;
  // Slab clipping covers the entire flight between updates, including 10x speed.
  const x=px-h[0],y=py-h[1],z=pz-h[2];
  let lo=0,hi=1;
  if(Math.abs(dx)<1e-8){if(Math.abs(x)>rx)continue}
  else {const t=-x/dx,k=rx/Math.abs(dx);lo=Math.max(lo,t-k);hi=Math.min(hi,t+k);if(hi<lo)continue}
  if(Math.abs(dy)<1e-8){if(Math.abs(y)>ry)continue}
  else {const t=-y/dy,k=ry/Math.abs(dy);lo=Math.max(lo,t-k);hi=Math.min(hi,t+k);if(hi<lo)continue}
  if(Math.abs(dz)<1e-8){if(Math.abs(z)>rz)continue}
  else {const t=-z/dz,k=rz/Math.abs(dz);lo=Math.max(lo,t-k);hi=Math.min(hi,t+k);if(hi<lo)continue}
  return true
 }
 return false
}
function collide(a,b){
 delta.subVectors(b,a);let len=delta.length();if(len<.00001)return;
 for(let u of units){
 if(!u.alive||a.distanceToSquared(u.pos)>(len+17)**2)continue;

 const was=departing&&a===prev&&firstSweep?u.previous:u.pos;
 local.subVectors(a,was).applyQuaternion(u.inv);
 end.copy(delta);if(was!==u.pos)end.add(was).sub(u.pos);
 end.applyQuaternion(u.inv);
 if(intersectsShip(u,local,end))destroy(u)
 }
 firstSweep=false;
}
function lane(u){
 let best=[u],score=-1;
 const forward=V().subVectors(u.pos,shipPos).normalize();
 for(let [x,y,z] of [[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]]){
 let next=[u];
 for(let n=1;n<5;n++){
 let v=grid.get([u.i+n*x,u.j+n*y,u.k+n*z].join(','));
 if(!v||!v.alive)break;next.push(v)}
 if(next.length<2)continue;
 const d=scratch.subVectors(next[1].pos,u.pos).normalize(),dot=d.dot(forward);
 if(dot<.12||Math.abs(d.y)>.97)continue;
 const val=dot+.135*next.length;
 if(val>score){best=next;score=val}
 }
 return best
}
function launchAt(route){
 if(!route.length)return;exitDrift=0;running=true;let goalUnit=route[0];
 let d=V().subVectors(goalUnit.pos,shipPos),length=Math.max(.01,d.length());d.normalize();
 flight={goal:goalUnit,rest:route.slice(1),d,speed:Math.max(103,length/.68),left:length,extra:7.5};
 lookToward(d);beep(80,425,.23,.17,'triangle');cool=.06
}
let firstSweep=true;
function move(dt){
 firstSweep=true;
 let k=s=>Number(held.has(s)),targetSpeed=0;
 const fast=boosting();
 const factor=fast?boostFactor:1;
 prev.copy(shipPos);
 if(flight){
 targetSpeed=1;
 // Carry time left at each corner into the next leg, including at low frame rates.
 let leftTime=dt*factor;
 while(flight&&leftTime>0){
  const l=flight;
  // Keep each committed segment attached to the moving hull until contact.
  if(departing&&l.goal.alive&&l.left>0){
   l.d.subVectors(l.goal.pos,shipPos);l.left=l.d.length();l.d.normalize();lookToward(l.d)
  }
  const link=press&&l.rest.length&&l.rest[0].alive;
  const advance=Math.min(l.speed*leftTime,Math.max(0,l.left+(link?0:l.extra)));
  shipPos.addScaledVector(l.d,advance);l.left-=advance;leftTime-=advance/l.speed;
  if(advance>0)collide(prev,shipPos);
  prev.copy(shipPos);
  if(l.left>1e-6)break;
  if(l.goal.alive)destroy(l.goal);
  if(link){
   shipPos.copy(l.goal.pos);prev.copy(shipPos);launchAt(l.rest)
  }else{
   if(l.left<=-l.extra+.00001)flight=null;
   break
  }
 }
 }else{
 let vx=k('d')-k('a'),vy=k('e')-k('q'),vz=k('w')-k('s');
 if(fast&&!vx&&!vy&&!vz)vz=1;
 if(vx||vy||vz){
 exitDrift=0;
 if(free)running=true;targetSpeed=.54;hasMoved=true;dir.copy(side).multiplyScalar(vx).addScaledVector(upAxis,vy).addScaledVector(ahead,vz).normalize();
 shipPos.addScaledVector(dir,dt*(fast?cruiseSpeed*factor:held.has('shift')?88:cruiseSpeed))
 }else if(exitDrift>0){
  const dz=exitDrift*(1-Math.exp(-dt*2.65));
  shipPos.z-=dz;exitDrift-=dz;
  if(exitDrift<.001)exitDrift=0;
 }
 }
 if(shipPos.distanceToSquared(prev)>.000001)collide(prev,shipPos);
 else if(departing&&firstSweep){
  for(const u of units)if(u.alive&&u.pos.distanceToSquared(shipPos)<289){
   local.subVectors(shipPos,u.pos).applyQuaternion(u.inv);
   if(intersectsShip(u,local,end.set(0,0,0)))destroy(u)
  }
 }
 let x=shipPos.x,y=shipPos.y,z=shipPos.z;
 // Keep the fleeing ships within the playable volume.
 shipPos.clamp(V(-520,-235,-955),V(520,235,20));
 if(shipPos.x!==x||shipPos.y!==y||shipPos.z!==z){signal('已到达边界　·　按 C 转回舰队');flight=null}
 speed=mix(speed,targetSpeed,1-Math.exp(-dt*10));
}
function camera(dt){
 exitBlend=Math.min(1,exitBlend+dt*(hasMoved||flight||running||focus?3.6:.83));
 const reveal=S(0,1,exitBlend);
 boostFX=mix(boostFX,boosting()?1:0,1-Math.exp(-dt*(boosting()?16:10)));
 boostTime+=dt*(1-slow*.78);
 let a=1-Math.exp(-dt*(flight?10+boostFX*5:7));yaw=mix(yaw,aimYaw,a);pitch=mix(pitch,aimPitch,a);direction();
 probe.position.copy(shipPos);probe.position.y+=.0028*Math.sin(idle*1.7)*(1-speed);
 let ang=flight?flight.d:ahead;
 turnQ.setFromUnitVectors(axisZ,scratch.copy(ang).multiplyScalar(-1).addScaledVector(side,-.49*(1-speed)).normalize());
 probe.quaternion.slerp(turnQ,1-Math.exp(-dt*17));
 let chase=mix(.58,.79,reveal)-speed*.098-boostFX*.059,raise=mix(.115,.15,reveal)+.014*speed;
 cam.position.copy(shipPos).addScaledVector(ahead,-chase).addScaledVector(up,raise).addScaledVector(side,.07*reveal);
 cam.lookAt(scratch.copy(shipPos).addScaledVector(ahead,40).addScaledVector(up,.1));
 cam.rotateZ(-.018-.034*Math.max(-1,Math.min(1,aimYaw-yaw)));
 cam.fov=mix(82,62,reveal)+speed*12*reveal-slow*9+boostFX*9;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 contactFX.update(dt);
 dome.position.copy(cam.position);stars.position.copy(cam.position);
 engines.material.opacity=.86+Math.sin(idle*2.4)*.09;
 tail(false);wake.visible=false;tracer.update(.15+.18*speed+.05*boostFX,.76+.44*speed+.21*boostFX);
 boostFlare.visible=boostFX>.015;
 boostFlare.position.set(0,0,1.48*probeScale).applyQuaternion(probe.quaternion).add(probe.position);
 boostFlare.material.opacity=boostFX*.84;
}
