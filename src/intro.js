const probe=group(scene);
// The probe mesh never expands with camera distance. Only its exhaust has
// a minimum screen width. The tapered wake starts at the actual tail tip.
probe.scale.setScalar(probeScale);
function makeTracer(scene,probe,cam){
 const g=new T.BufferGeometry(),v=new Float32Array(12);
 g.setAttribute('position',new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage));
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,2,1,3]);
 const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{power:{value:1}},vertexShader:`varying vec2 w;void main(){w=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 w;uniform float power;void main(){
 float x=abs(w.x*2.-1.),hot=exp(-x*x*98.),blur=exp(-x*x*5.);
 vec3 c=vec3(.1,.56,1.)*blur*.67+vec3(.55,.91,1.)*hot;
 gl_FragColor=vec4(c,(1.-smoothstep(.05,1.,w.y))*power);
 }`});
 const line=mesh(scene,g,mat),halo=glow(scene,0x30adff,0,0,0,1,1,1),dot=glow(scene,0xbdfaff,0,0,0,1,1,1);
 line.frustumCulled=false;
 const start=V(),end=V(),along=V(),edge=V(),sightline=V();
 function show(on){line.visible=halo.visible=dot.visible=on}
 function update(len,power){
  show(true);
  along.set(0,0,1).applyQuaternion(probe.quaternion);
  start.copy(probe.position).addScaledVector(along,1.495*probeScale);
  end.copy(start).addScaledVector(along,len);
  sightline.subVectors(cam.position,start);
  const pixel=sightline.length()*2/(innerHeight*cam.projectionMatrix.elements[5]);
  const r=Math.max(.006,pixel*5)*(1+.15*power);
  edge.crossVectors(along,sightline).normalize().multiplyScalar(r);
  for(let i=0;i<4;i++){
   let p=i<2?start:end,f=(i%2?1:-1)*(i<2?1:.48);
   v[i*3]=p.x+edge.x*f;v[i*3+1]=p.y+edge.y*f;v[i*3+2]=p.z+edge.z*f
  }
  g.attributes.position.needsUpdate=true;
  halo.position.copy(start);dot.position.copy(start);
  halo.scale.setScalar(Math.max(pixel*45,.057)*(1+power*.46));dot.scale.setScalar(Math.max(pixel*14,.014));
  halo.material.opacity=.78+.46*power;dot.material.opacity=1.28;
  mat.uniforms.power.value=power
 }
 show(false);return {show,update}
}
const tracer=makeTracer(scene,probe,cam);


let profile=[];for(let i=0;i<=96;i++){let a=pi*i/96;profile.push(new T.Vector2(.516*Math.sin(a)*Math.pow((1+Math.cos(a))*.5,.63),-.69+1.12*(1-Math.cos(a))))}
const reflections=new T.WebGLCubeRenderTarget(256,{type:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const mirror=add(scene,new T.CubeCamera(.095,3100,reflections));
const mercury=new T.ShaderMaterial({uniforms:{env:{value:reflections.texture}},vertexShader:`
 varying vec3 n;varying vec3 pos;
 void main(){vec4 wp=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);pos=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
fragmentShader:`uniform samplerCube env;varying vec3 n;varying vec3 pos;
void main(){
vec3 N=normalize(n),V=normalize(cameraPosition-pos),R=reflect(-V,N);
float fres=pow(1.-max(0.,dot(N,V)),3.);
vec3 c=textureCube(env,R).rgb;
c=c*1.18+vec3(.019,.027,.04)+.57*fres*vec3(.72,.86,1.);
c+=vec3(.55,.71,.94)*.28*smoothstep(.1,.9,R.y);
c+=vec3(.73,.85,1.)*.52*exp(-abs(R.y+.23)*42.);
c+=vec3(.69,.81,.93)*.46*exp(-abs(dot(R,normalize(vec3(.2,1.,.11)))-.7)*29.);
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});
const shell=mesh(probe,new T.LatheGeometry(profile,128),mercury);shell.rotation.x=pi/2;
let motes=[];for(let i=0;i<340;i++){motes.push(rand()*6-3,rand()*6-3,3-rand()*30)}
const dustG=new T.BufferGeometry();dustG.setAttribute('position',new T.Float32BufferAttribute(motes,3));
hall.add(new T.Points(dustG,new T.PointsMaterial({color:0xb8daf9,size:.009,transparent:true,opacity:.5,depthWrite:false})));
let strokes=[];for(let i=0;i<160;i++){let r=.7+rand()*2.8,a=rand()*tau,x=r*Math.cos(a),y=r*Math.sin(a),z=rand()*-28;strokes.push(x,y,z,x,y,z+rand()*4)}
let sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(strokes,3));const streaks=add(scene,new T.LineSegments(sg,new T.LineBasicMaterial({color:0xaedaff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false})));

function playSound(){
 try{
 if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.connect(audio.destination)}
 audio.resume();applyMix();
 if(track)track.disconnect();track=audio.createGain();track.gain.value=.55;track.connect(master);
 let t=audio.currentTime,b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),data=b.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 function fx(start,end,f1,f2,gain,rise,type='sine'){
 let src,filter,amp=audio.createGain();let t1=t+start,t2=t+end;
 if(type==='noise'){src=audio.createBufferSource();src.buffer=b;src.loop=true;filter=audio.createBiquadFilter();filter.type='lowpass';src.connect(filter)}else{src=audio.createOscillator();src.type=type;filter=src}
 filter.frequency.setValueAtTime(f1,t1);filter.frequency.exponentialRampToValueAtTime(f2,t2);
 amp.gain.setValueAtTime(.0001,t1);amp.gain.linearRampToValueAtTime(gain,t1+rise);amp.gain.exponentialRampToValueAtTime(.0001,t2);
 filter.connect(amp);amp.connect(track);src.start(t1);src.stop(t2+.02)
 }
 // Impact, pressure crack, low boom, then receding fragments.
 fx(0,.31,97,283,.245,.193);
 fx(.09,.369,532,2300,.255,.196,'noise');
 fx(.294,.441,7200,1560,1.1,.003,'noise');
 fx(.295,1.95,149,26,1.18,.012);
 fx(.306,2.54,1840,74,1.07,.038,'noise');
 fx(.331,2.1,78,33,.76,.09);
 for(let i=0;i<11;i++){
  let start=.34+i*.048;
  fx(start,start+.234,2800+(i%3)*1050,163,.32,.009,'noise')
 }
 fx(.57,1.76,450,3600,.29,.47,'noise');
 fx(1.02,2.47,175,41,.31,.18);
 }catch(e){console.warn(e)}
}
const bayExit=1.62;
let startTime=null,idle=0,t=0,last=performance.now(),lastReflection=-1,ended=false,posterDirty=true;
function launch(isFree=false){
 if(!active&&startTime!==null)return;
 audioSettings.close();prepareRound(isFree);
 lastReflection=-1;ended=false;idle=t=0;
 document.body.className='run';startTime=performance.now();
 playTheme(true);playSound()
}
function restart(){breach.clear();tracer.show(false);film.stop();resetKeys();stopTheme();startTime=null;document.body.className='';ended=false;t=0;lastReflection=-1;if(track)track.disconnect();posterDirty=true}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})}
$('sound').onclick=mute;$('full').onclick=fullscreen;$('start').onpointerdown=e=>{if(e.button===0)film.start()};$('start').onclick=()=>film.start();
renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0&&!active&&!film.playing)film.start()});
addEventListener('resize',()=>{posterDirty=true});
addEventListener('keydown',e=>{if(e.repeat)return;let k=e.key.toLowerCase();if(k==='r'&&!active&&startTime===null)restart();if(k==='m')mute();if(k==='f')fullscreen();if(film.playing){
 if(k==='escape'){e.preventDefault();film.jump()}
 if(k==='p'||k===' '){e.preventDefault();film.toggle()}
 return
 }
 if(!active&&(k===' '||k==='enter')&&e.target.tagName!=='BUTTON')film.start()});
function view(t){
 breach.update(Math.min(t,bayExit));
 if(t>=bayExit&&!ended){
  breach.clear();
  ended=true;
  const buffered=queuedPress&&performance.now()-queuedPress.at<240?queuedPress:null;
  queuedPress=null;
  enterFlight();
  if(boosting())beep(110,510,.34,.16,'triangle');
  if(buffered){pointer.x=buffered.x;pointer.y=buffered.y;pick();if(chosen){press=buffered.held;launchAt(path)}}
  step(Math.min(.035,Math.max(0,t-bayExit)));
  return
 }
 renderer.render(scene,cam);
}
function tick(now){
 let dt=Math.max(0,Math.min((now-last)/1000,.1));last=now;
 if(outro.playing){outro.tick(dt)}else if(film.playing){film.frame(now)}else if(active){if(!paused){idle+=dt;step(dt)}}
 else if(startTime===null){
  if(posterDirty){prepareImpact();breach.prepare();film.poster();posterDirty=false;window.demoReady=true}
 }else{
  idle+=dt;
  t=Math.max(0,(now-startTime)/1000);view(t)
 }
 requestAnimationFrame(tick)
}
