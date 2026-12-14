// Containment ring. The probe wakes up and the magnetic locks separate.
const film=(()=>{
 const snd=$('cabinAudio'),skip=$('skipFilm'),sub=$('dialogue'),hold=$('filmHold');
 const first=0,release=10.92;
 let playing=false,pausedFilm=false,fallback=false,clock=0,stage=null,stamp=0;
 function createStage(){
  const pod=new T.Scene(),eye=new T.PerspectiveCamera(43,1,.03,100);
  pod.background=C(0x030811);pod.fog=new T.FogExp2(0x081933,.043);
  const shellMat=metal(0x43556b),trim=metal(0x8799ab),dark=metal(0x101b29),
        cyan=basic(0x8deeff),amber=basic(0xff8c43),white=basic(0xfff2d9);
  const world=group(pod),lights=group(pod),gates=[];
  add(pod,new T.HemisphereLight(0xcceaff,0x465277,.61));
  add(pod,new T.DirectionalLight(0x68ceff,3.2),3,2,-5);
  const lamp=add(pod,new T.PointLight(0x55ddff,25,13),1,2,1);
  const warn=add(pod,new T.PointLight(0xff4917,2,11),-2,-1,2);
  function hoop(parent,r,thick,z,material){
   return mesh(parent,new T.TorusGeometry(r,thick,8,112),material,0,0,z)
  }
  for(let i=0;i<28;i++){
   const a=group(world);a.rotation.z=i*tau/28;
   box(a,i%2?dark:shellMat,0,5,-2,1.11,.42,17);
   box(a,trim,.51,4.77,-2,.034,.16,16);
   box(a,i%7?cyan:amber,0,4.75,-3,.035,.09,7.4);
   for(let j=0;j<10;j++){
    box(a,dark,0,4.63,4-j*1.5,.96,.26,.81);
    box(a,j%4?trim:white,0,4.47,4-j*1.5,.57,.055,.058)
   }
  }
  for(let i=0;i<7;i++){
   hoop(world,4.55,.113,-1.28*i,trim);
   hoop(world,4.4,.037,-1.28*i,i%2?amber:cyan)
  }
  for(const side of [-1,1]){
   const a=group(world,0,side*2.73,0);a.rotation.x=side<0?pi:0;
   box(a,dark,0,.89,0,2.68,1.96,2.68,cylinder);
   for(let i=0;i<7;i++)box(a,i===1||i===5?cyan:trim,0,.13+i*.217,0,2.88,.084,2.88,cylinder);
  }
  batch(world);
  for(let i=0;i<3;i++){
   const a=group(pod);gates.push(a);
   hoop(a,1.96+.32*i,.044,0,trim);hoop(a,1.92+.32*i,.013,0,i?cyan:amber);
   for(let j=0;j<56;j++){
    const p=group(a);p.rotation.z=j*tau/56;
    box(p,j%7?dark:shellMat,0,2.01+.32*i,0,j%7?.092:.226,.14,.124);
    box(p,j%7?cyan:amber,0,2+.32*i,.072,.05,j%7?.043:.21,.015)
   }
   batch(a)
  }
  const haze=glow(lights,0x39adff,.4,0,-2,10,10,.67);
  const horizon=glow(lights,0x9befff,0,0,-1,13,.15,.8);
  const alarm=glow(lights,0xff4819,-2,-1,-1,6,5,.29);
  const particles=[];
  for(let i=0;i<800;i++)particles.push(Math.sin(i*71)*4.5,Math.sin(i*9.11)*4.2,Math.cos(i*37.4)*5);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(particles,3));
  const dust=add(pod,new T.Points(g,new T.PointsMaterial({map:halo,size:.046,color:0x91dfff,transparent:true,opacity:.66,depthWrite:false,blending:T.AdditiveBlending})));
  const target=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const lens=add(pod,new T.CubeCamera(.04,60,target));
  const metalSkin=new T.ShaderMaterial({vertexShader:mercury.vertexShader,fragmentShader:mercury.fragmentShader,uniforms:{env:{value:target.texture}}});
  const subject=mesh(pod,shell.geometry,metalSkin);
  let last=-1;
  function draw(t){
   const arm=S(4.1,8.4,t),alarmTime=S(6.1,7.4,t),fire=S(9.3,10.86,t);
   const x=S(0,6,t),y=S(6,10.9,t),pulse=.5+.5*Math.sin(t*11);
   for(let i=0;i<3;i++){
    const a=gates[i];
    a.rotation.set(.21*(i-1)+.25*arm,.29*(1-i)+arm*(i-1)*.92,(i===1?.27:-.18)*t*(1+arm*.69));
    a.position.z=(i-1)*(.61+3.12*arm);a.scale.setScalar(1+fire*1.1)
   }
   lamp.intensity=23+13*arm+fire*68;warn.intensity=3+alarmTime*(16+32*pulse);
   haze.material.opacity=.48+.48*arm;horizon.material.opacity=.69+fire*3;
   alarm.material.opacity=.31+alarmTime*pulse*.87;
   dust.rotation.z=.038*t;dust.position.z=fire*2;
   subject.rotation.set(.05+fire*1.51,.24*t,-1.06-.028*t+.52*arm);
   subject.position.y=.06*Math.sin(2.1*t)+.18;
   eye.position.set(1.23-2.47*x+1.25*y,.72-.93*x+.46*y,5.18-2.09*x+2.32*y);
   eye.lookAt(0,0,0);eye.rotateZ(.054-.12*x+.12*y);
   eye.aspect=cam.aspect;eye.fov=2*Math.atan(Math.tan((42+4*y)*pi/360)*Math.max(1,1.3/eye.aspect))*180/pi;
   eye.updateProjectionMatrix();
   const idx=Math.floor(t*6);
   if(idx!==last){
    subject.visible=false;lens.update(renderer,pod);subject.visible=true;last=idx
   }
   renderer.render(pod,eye);
   $('flare').style.opacity=String(S(10.39,10.9,t));
   $('location').style.opacity=String(S(.2,.58,t)*(1-S(3,3.6,t)));
   sub.textContent=t<.72?'':t<3.56?'回收完成。七号舱正在解除牵引。':t<4.1?'':t<6.76?'等等……舱室在跟着它移动。':t<7.23?'':t<9.14?'切断磁环，释放舱段！':t<10.56?'全舰避让！':'';
   sub.classList.toggle('shout',t>9.14)
  }
  draw.release=()=>{target.dispose();last=-1};
  return draw
 }

 function toggle(force){
  if(!playing)return;
  pausedFilm=force??!pausedFilm;
  hold.textContent=pausedFilm?'继续':'暂停';
  if(pausedFilm)snd.pause();
  else {stamp=performance.now();if(!fallback)snd.play().catch(()=>{fallback=true})}
 }
 function poster(){
  if(!stage)stage=createStage();
  clock=first;stage(first)
 }
 function start(){
  if(playing||startTime!==null||active)return;
  resetKeys();playing=true;pausedFilm=false;fallback=false;clock=first;
  document.body.className='run cinema';hold.textContent='暂停';
  poster();stamp=performance.now();snd.muted=muted;snd.currentTime=0;
  snd.play().catch(e=>{if(playing&&e.name!=='AbortError')fallback=true});
 }
 function stop(){
  if(stage)stage.release();playing=pausedFilm=false;snd.pause();snd.currentTime=0;
  $('flare').style.opacity=0;sub.textContent='';$('location').style.opacity=0
 }
 function jump(){
  if(active||startTime!==null)return;
  stop();resetKeys();launch()
 }
 function frame(now){
  if(pausedFilm)return;
  if(fallback)clock+=Math.max(0,now-stamp)/1000;
  else clock=first+snd.currentTime;
  stamp=now;
  if(clock>=release||snd.ended){
   stage.release();playing=false;resetKeys();launch();return
  }
  stage(clock)
 }
 addEventListener('resize',()=>{if(playing&&pausedFilm)stage(clock)});
 direct.onclick=skip.onclick=jump;hold.onclick=()=>toggle();
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)toggle(true)});
 return {poster,start,jump,stop,toggle,frame,get playing(){return playing},get paused(){return pausedFilm},get time(){return clock}}
})();
