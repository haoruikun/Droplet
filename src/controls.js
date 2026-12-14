// Screen-space selection and the projected next row.
let screenW=0,screenH=0,ratio=0,distance=0;
const point=V(),near=V(),far=V(),targetColor='#95edff',rareColor='#ffcd80';
for(let u of units){u.bow=V(0,0,8.3*u.lengthScale).applyQuaternion(u.inv.clone().invert());u.tip=u.pos.clone().add(u.bow);u.base=u.pos.clone().sub(u.bow)}
function project(v,o){o.copy(v).project(cam);o.x=(o.x+1)*innerWidth*.5;o.y=(1-o.y)*innerHeight*.5;return o}
function pick(){
 let w=innerWidth,h=innerHeight,best=Infinity;chosen=null;highlight.length=0;seen.length=0;
 for(let u of units){
 if(!u.alive)continue;
 let depth=scratch.subVectors(u.pos,cam.position).dot(ahead);if(depth<1.2)continue;
 project(u.pos,point);
 if(point.x<0||point.x>w||point.y<0||point.y>h)continue;
 u.sx=point.x;u.sy=point.y;
 project(u.tip,near);project(u.base,far);
 if(near.z>1)near.copy(point);
 if(far.z>1)far.copy(point);
 let xx=far.x-near.x,yy=far.y-near.y;
 let f=clamp(((pointer.x-near.x)*xx+(pointer.y-near.y)*yy)/Math.max(.001,xx*xx+yy*yy));
 let dist=Math.hypot(pointer.x-near.x-xx*f,pointer.y-near.y-yy*f);
 u.ext=Math.min(115,Math.hypot(xx,yy)*.55+5);
 u.depth=depth;seen.push(u);
 if(u.bonus&&depth<205&&highlight.length<14)highlight.push(u);
 let projectedRadius=.55*u.size*h*cam.projectionMatrix.elements[5]/depth;
 let value=Math.max(0,dist-projectedRadius)+Math.min(47,depth*.123);
 if(dist<Math.max(58,projectedRadius,Math.min(w,h)*.16)&&value<best){best=value;chosen=u;distance=dist}
 }
 path=chosen?lane(chosen):[];
}
function ring(x,y,r,c,l=1.6){
 pen.strokeStyle=c;pen.lineWidth=l;
 for(let i=0;i<4;i++){let a=i*pi/2;pen.beginPath();pen.arc(x,y,r,a+.24,a+pi/2-.24);pen.stroke()}
}
function marker(u,color,r){
 let x=u.sx,y=u.sy;pen.beginPath();pen.moveTo(x,y-r);pen.lineTo(x+r,y);pen.lineTo(x,y+r);pen.lineTo(x-r,y);pen.closePath();pen.lineWidth=1.35;pen.strokeStyle=color;pen.stroke()
}
function renderHud(){
 const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2);
 if(screenW!==w||screenH!==h||ratio!==d){
 sight.width=w*d;sight.height=h*d;sight.style.width=w+'px';sight.style.height=h+'px';pen.setTransform(d,0,0,d,0,0);screenW=w;screenH=h;ratio=d
 }
 pen.clearRect(0,0,w,h);drawBoost(w,h);pen.save();pen.shadowColor='#010613';pen.shadowBlur=5;
 if(slow>.05){pen.fillStyle='rgba(25,102,161,'+slow*.082+')';pen.fillRect(0,0,w,h)}
 for(let u of highlight)if(u!==chosen&&u.sy>90&&u.sy<h-100)marker(u,rareColor,6);
 let px=pointer.x,py=pointer.y,color=chosen?.bonus?rareColor:targetColor;
 const selected=flight?[flight.goal,...(press?flight.rest:[])]:path;
 if(selected.length){
 let first=selected[0],coords=selected.map(u=>project(u.pos,V())).filter(p=>p.z<1&&p.z>0);
 if(coords.length){
 pen.beginPath();pen.lineWidth=1;pen.setLineDash([5,5]);
 if(!flight)pen.moveTo(px,py);else{let p=project(shipPos,V());pen.moveTo(p.x,p.y)}
 for(let p of coords)pen.lineTo(p.x,p.y);pen.strokeStyle=first.bonus?'#ffda89ab':'#9feaffbb';pen.stroke();pen.setLineDash([]);
 for(let i=1;i<coords.length;i++){let p=coords[i];pen.beginPath();pen.arc(p.x,p.y,3,0,tau);pen.fillStyle='#b3f3ff';pen.fill()}
 const q=coords[0],r=Math.min(53,Math.max(17,first.ext||17)),c=first.bonus?rareColor:targetColor;
 ring(q.x,q.y,r,c);
 if(!flight){
 let label=(first.bonus?'双倍   ·   ':'')+(selected.length>1?'连穿 × '+selected.length:'单舰');
 let x=Math.min(w-62,Math.max(62,q.x)),y=Math.min(h-65,Math.max(84,q.y-r-17));
 pen.font='500 12px -apple-system, sans-serif';pen.textAlign='center';pen.textBaseline='middle';
 let m=pen.measureText(label).width;pen.fillStyle='#061525d9';pen.fillRect(x-m/2-7,y-11,m+14,22);pen.fillStyle=c;pen.fillText(label,x,y);
 }
 }
 }
 pen.fillStyle='#fff';pen.beginPath();pen.arc(px,py,2,0,tau);pen.fill();ring(px,py,8,color,1.4);
 if(hitFx>.08){
 let p=project(shipPos,V());pen.globalAlpha=hitFx;ring(p.x,p.y,23+(1-hitFx)*21,'#ffdab0',1.7)
 }
 pen.restore();
 let sec=Math.max(0,Math.ceil(clock)),time=free?'∞':String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
 const set=(id,s)=>{let o=$(id);if(o.textContent!==s)o.textContent=s};
 set('formation',!running?'':departing?'舰队撤离中 · 持续反击':'舰队反击中');
 $('formation').classList.toggle('escaping',departing);
 set('timeleft',time);$('timeleft').style.color=!free&&sec<=10?rareColor:'';
 set('status',slow>.45?'慢动作':!running?'等待出击':combo>0?chain+' 连击　×'+Math.min(5,1+Math.floor((chain-1)/4)):free?'自由飞行':kills>=goal?'目标达成':'计时挑战');
 $('comboMeter').style.visibility=combo>0?'visible':'hidden';
 $('comboFill').style.width=100*clamp(combo/2.6)+'%';$('comboFill').style.background=combo<.8?rareColor:targetColor;
 set('objectiveText',free?'自由飞行':kills>=goal?'目标达成':'贯穿目标');
 let progress=kills+'<small> / '+(free?'2,000':goal)+'</small>';
 if($('progress').innerHTML!==progress)$('progress').innerHTML=progress;
 $('bar').style.width=100*clamp(kills/(free?units.length:goal))+'%';set('points',format(points));$('energy').style.width=charge*100+'%';
 $('recap').style.opacity=clamp(feedback*3);$('recap').style.transform='translateY('+(-14+feedback*14)+'px)';
 let message='';
 if(alertTime>0)message=hint;
 else if(exitBlend<1||hasMoved&&!running)message='';
 else if(boosting())message='';
 else if(!running)message=free?'自由飞行　·　<b>WASD</b> 移动，<b>左键</b> 贯穿':'瞄准战舰，<b>按住左键</b> 连续贯穿<br>首次出击开始计时　·　60 秒内贯穿 60 艘';
 else if(!flight&&!seen.length)message='按 <b>C</b> 转回舰队';
 else if(!flight&&!chosen&&cool<=0)message='移动鼠标选择战舰　·　<b>C</b> 转回舰队';
 if(message!==prompt){prompt=message;$('tip').innerHTML=message?'<span>'+message+'</span>':''}
}
function step(dt){
 readyTime+=dt;
 if(focus&&charge>0){charge=Math.max(0,charge-dt*.235);if(charge<=0){focus=false;signal('时间减速正在恢复')}}
 else charge=Math.min(1,charge+dt*.135);
 slow=mix(slow,focus?1:0,1-Math.exp(-14*dt));
 let scaled=dt*(1-slow*.78);
 if(running){elapsed+=scaled;if(!free)clock=Math.max(0,clock-scaled)}
 feedback=Math.max(0,feedback-dt);alertTime-=dt;cool-=dt;
 combo=Math.max(0,combo-scaled);hitFx=Math.max(0,hitFx-dt*4.2);
 updateRetreatNotice(dt);moveFleet();direction();move(scaled);camera(dt);advanceFx(scaled);pick();drawVolley(scaled);
 if(exitFlash>0){
  exitFlash=1-S(0,.235,readyTime);
  $('flare').style.background=exitFlash>0?'#e3f4ff':'#ffc483';
 }
 $('flare').style.opacity=Math.max(exitFlash*.97,hitFx*hitFx*.072);
 $('hud').style.opacity=String(S(0,.24,readyTime));
 sight.style.opacity=String(S(0,.15,readyTime));
 syncHulls(cam.position);renderer.render(scene,cam);renderHud();
 if((!free&&clock<=0)||kills===units.length)outro.start()
}
function cursor(e){pointer.x=e.clientX;pointer.y=e.clientY}
addEventListener('pointermove',e=>{
 cursor(e);if(!active||paused)return;
 if(focus){aimYaw+=e.movementX*.0043;aimPitch=Math.max(-1.33,Math.min(1.33,aimPitch-e.movementY*.0043))}
});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!active){
  if(startTime!==null){
   if(e.button===2)focus=true;
   if(e.button===0&&performance.now()-startTime>=bayExit*1000-235)
    queuedPress={x:e.clientX,y:e.clientY,at:performance.now(),held:true}
  }
  return
 }
 if(paused)return;
 e.preventDefault();cursor(e);
 if(e.button===2){
 if(charge>.035){focus=true;beep(530,180,.24,.065)}
 return
 }
 if(e.button!==0)return;
 pick();
 if(chosen){press=true;launchAt(path);alertTime=0}
 else signal('将光标移到战舰上　·　按 C 转回舰队',1.3)
});
addEventListener('pointerup',e=>{if(e.button===0){press=false;if(queuedPress)queuedPress.held=false}if(e.button===2)focus=false});
addEventListener('pointercancel',resetKeys);
addEventListener('keydown',e=>{
 let key=e.key.toLowerCase();
 if(outro.playing){
  if(key==='escape'||key===' ')e.preventDefault();
  if(!e.repeat){
   if(key==='escape')outro.finish();
   else if(key===' '||key==='p')outro.toggle();
   else if(key==='r'){outro.finish();launch(free)}
  }
  return
 }
 if(!active){
  if(film.playing)return;
  if(flightKeys.has(key)&&!e.repeat){
   if(key===' '&&startTime!==null)e.preventDefault();
   held.add(key)
  }
  return
 }
 if(key===' '||key==='escape')e.preventDefault();
 if(e.repeat)return;
 if(key==='escape'||key==='p'){if(paused){if(!finished)resume()}else menu();return}
 if(key==='r'){launch(free);return}
 if(paused)return;
 if(key==='c'){faceFleet();return}
 if(key===' '){
  if(!boosting()){boostTime=0;beep(110,510,.34,.16,'triangle')}
  held.add(' ');return
 }
 if(flightKeys.has(key))held.add(key)
});
addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
addEventListener('blur',()=>{resetKeys();if(active&&!paused&&running)menu()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){resetKeys();if(active&&!paused&&running)menu()}});
if(location.hash==='#test')window.debugView=()=>({outro:outro.playing,endTime:outro.clock,report:outro.result&&[outro.result.loss,outro.result.score,outro.result.streak],wrecks:damage.count,movie:film.playing,filmTime:film.time,active,paused,running,free,finished,kills,chain,points,clock,charge,flight:!!flight,units:units.filter(u=>u.alive).length,seen:seen.length,chosen:chosen?.id,route:path.map(o=>o.id),pos:shipPos.toArray(),sinceLaunch:startTime===null?0:(performance.now()-startTime)/1000,exitBlend,departing,escapeAge,fired,deflected,beamCount:vertices/6,pulses:glints,calls:renderer.info.render.calls,worldLength:probeLength,minShip:Math.min(...units.map(u=>u.lengthScale*17)),maxShip:Math.max(...units.map(u=>u.lengthScale*17)),probeScale:probe.scale.x,tiers:layers.map(l=>l.count),firstShip:units[0].pos.toArray(),boost:boosting(),boostFX,readyTime,fov:cam.fov,bestChain,choices:seen.filter(u=>u.depth<190).map(u=>[Math.round(u.sx),Math.round(u.sy),u.id,u.depth])});
requestAnimationFrame(tick);
})();
