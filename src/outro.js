// The command deck uses an immutable snapshot of the round. No battle ticks
// or score updates run during this sequence.
const outro=(()=>{
 const sound=$('bridgeAudio'),skip=$('skipEnd'),hold=$('holdEnd');
 let playing=false,frozen=false,clock=0,frame=null,report=null,manual=false,boom=false;
 const duration=16.24,impact=10.235;
 function panel(){
  const data=tex(2048,864,()=>{}),ctx=data.image.getContext('2d');
  data.generateMipmaps=false;data.minFilter=T.LinearFilter;
  let last=-1;
  function draw(t){
   const r=report,k=Math.floor(t*12);
   if(last===k)return;last=k;
   const c=ctx,red='#ff7557',white='#ebfffe',blue='#6bffea',slate='#6dabb9';
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
   function label(text,x,y,size,col=white,align='left',font='sans-serif'){
    c.fillStyle=col;c.textAlign=align;c.font='600 '+size+'px '+font;c.fillText(text,x,y)
   }
   rect(0,0,2048,864,'#061e2d');
   for(let x=0;x<2048;x+=32)rect(x,0,1,864,'#113140');
   for(let y=0;y<864;y+=32)rect(0,y,2048,1,'#113140');
   rect(0,0,2048,9,blue);rect(0,855,2048,9,blue);
   rect(68,53,12,58,blue);label('星环防卫舰队   /   战损报告',105,101,51);
   label('FLEET   STATUS     //     00:00',1968,94,29,slate,'right','monospace');
   rect(68,144,1912,2,slate);rect(1023,190,2,235,slate);
   label('受 损 舰 船',547,226,41,red,'center');
   label('本 局 得 分',1493,226,41,blue,'center');
   label(format(r.loss),547,397,174,'#ff9672','center','monospace');
   label(format(r.score),1493,397,r.score>999999?138:174,white,'center','monospace');
   rect(68,463,1912,2,slate);
   label('舰阵遥测',71,526,36);label('完好   '+format(units.length-r.loss)+'  /  '+format(units.length),322,526,32,blue);
   label('最高连击   × '+r.streak,1970,526,35,white,'right');
   for(let i=0;i<2000;i++){
    const x=78+i%100*19,y=570+Math.floor(i/100)*9;
    if(r.lost[i]){rect(x-2,y-1,18,8,'#ff482a');rect(x,y,13,4,'#ffbb87')}
    else rect(x,y,14,5,i%5?'#2c9e96':'#5fc6af')
   }
   rect(78,570+Math.floor((t*47)%177),1896,3,'#c1fffb80');
   rect(68,783,1912,49,Math.sin(t*6)>0?'#743325':'#461f25');
   label('撞  击  警  告     /     COLLISION  ALERT',1024,820,34,'#ffb195','center');
   data.needsUpdate=true
  }
  return {data,draw,reset(){last=-1}}
 }
 function create(){
  const deck=new T.Scene(),eye=new T.PerspectiveCamera(42,1,.025,60),wall=group(deck);
  deck.background=C(0x030b13);deck.fog=new T.FogExp2(0x051727,.032);
  const dark=metal(0x091524),slate=metal(0x263d50),hull=metal(0x576e7f),silver=metal(0xabbcc3),trim=metal(0xc99637),
   bright=basic(0xffecae),pale=basic(0xb8f5ff),copper=basic(0xffae38),jade=basic(0x58ebdf);
  const matte=c=>metal(c,0x0b0c10,11),m=box;
  const display=panel(),panelMat=basic(0xffffff,{map:display.data,fog:false,toneMapped:false});
  function curve(parent,mat,w,h,z,y,bulge){
   const geo=new T.PlaneGeometry(w,h,48,1),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i);
    p.setXYZ(i,-x,p.getY(i),-bulge*(2*x/w)**2)
   }
   geo.computeVertexNormals();return mesh(parent,geo,mat,0,y,z)
  }
  panelMat.color.setRGB(1.28,1.45,1.39);curve(deck,panelMat,9.76,4.12,6.48,.66,1.07);
  curve(deck,dark,10.22,4.56,6.61,.66,1.13);
  for(let s of [-1,1])curve(deck,jade,9.95,.037,6.46,.66+2.18*s,1.08);
  const honey=tex(256,148,c=>{
   c.fillStyle='#102438';c.fillRect(0,0,256,148);c.lineWidth=1.8;c.strokeStyle='#34516a';
   for(let x=-2;x<6;x++)for(let y=-1;y<4;y++){
    c.beginPath();for(let j=0;j<=6;j++){let a=j*pi/3;c.lineTo(x*64+42.68*Math.cos(a),y*74+x%2*37+42.68*Math.sin(a))}c.stroke()
   }
  });honey.wrapT=honey.wrapS=T.RepeatWrapping;honey.repeat.set(23,8);
  const inside=new T.MeshPhongMaterial({map:honey,side:T.BackSide});
  mesh(deck,new T.CylinderGeometry(8.05,8.05,10,64,1,true),inside,0,.05,0);
  m(wall,dark,0,-3.35,0,18,.19,18);m(wall,dark,0,4.37,0,18,.18,18);
  for(let i=0;i<20;i++){
   const span=group(wall);span.rotation.y=i*tau/20;
   for(let s of [-1,1]){
    m(span,hull,0,s*3.29,7.05,2.31,.29,.37);
    m(span,dark,0,s*3.29,6.83,2.04,.25,.19);
    m(span,s>0?bright:pale,0,s*3.29,6.713,1.95,.115,.085);
    m(span,slate,0,s*3.82,6.7,2.35,.62,.92)
   }
   if(i>2&&i<18){
    m(span,slate,-1.13,.11,7.64,.157,6.17,.28);m(span,copper,0,1.16,7.68,.1,.45,.088)
   }
  }
  for(let i=0;i<8;i++){
   const arch=group(wall,0,-.27,-6.11);arch.rotation.z=i*pi/4;
   m(arch,slate,0,2.79,0,2.49,.57,.734);
   m(arch,silver,0,2.64,.4,2.25,.15,.098);
   m(arch,bright,0,2.52,.453,2.09,.061,.084);
   m(arch,hull,0,2.16,.02,1.92,.38,.33);
   m(arch,dark,0,1.93,.15,1.67,.18,.19);
   m(arch,jade,0,1.81,.172,1.55,.042,.132)
  }
  for(const s of [-1,1]){
   m(wall,hull,s*1.04,-.26,-6.15,2.03,4.36,.34);
   m(wall,slate,s*.876,-.26,-5.89,1.54,3.83,.18);
   for(let i=0;i<3;i++){
    const x=s*(3.03+i*.88),z=1.26-i*2.4;
    m(wall,slate,x,-2.91,z,2.14,.43,1.99,cylinder);
    m(wall,trim,x,-2.72,z,1.94,.07,1.79,cylinder);
    m(wall,dark,x,-2.21,z,1.48,.818,1.32);
    m(wall,hull,x,-1.47,z-.62,.97,1.48,.3);
    const term=group(wall,x,-1.59,z+.59);
    term.rotation.y=-s*.39;term.rotation.x=-.22;
    m(term,dark,0,0,0,1.97,.77,.14);
    for(let j=-1;j<=1;j++){
     m(term,copper,j*.62,0,-.087,.575,.62,.04);
     for(let r=0;r<5;r++)m(term,bright,j*.62,.181-r*.09,-.117,.37-.045*r,.024,.014)
    }
    for(let p of [-1,1])m(wall,pale,x+.68*p,-2.46,z,.029,.034,1.3)
   }
  }
  for(const [w,y,h,col] of [[3.86,-2.42,.36,dark],[3.65,-2.19,.16,hull],[3.42,-2.079,.08,trim],[3.21,-2.02,.071,slate]])m(wall,col,0,y,0,w,h,w,cylinder);
  m(wall,dark,0,-.943,-.771,1.42,2.19,.44);m(wall,trim,0,-.89,-.825,1.51,2.25,.279);
  for(const s of [-1,1]){
   m(wall,hull,.98*s,-1.37,.721,.082,1.31,.094).rotation.z=-s*.21;
   m(wall,slate,.773*s,-.84,-.38,.214,.15,1.07)
  }
  m(wall,silver,0,-.716,.721,2.31,.072,.092);m(wall,pale,0,-.67,.72,2.31,.023,.093);
  batch(wall);
  // A rigid voxel uniform, an articulated shoulder, elbow and saluting hand.
  const captain=group(deck),suit=group(captain),head=group(captain,0,.275,0);
  const cloth=matte(0x303e51),coat=matte(0x536171),skin=matte(0xdf9763),skin2=matte(0xbb7351),
    hair=[matte(0x24253c),matte(0x313955),matte(0x48546e)],beard=matte(0x424d5a),ink=matte(0x151a24);
  for(const s of [-1,1]){
   m(suit,cloth,s*.219,-1.47,0,.401,.99,.42);
   m(suit,ink,s*.219,-1.833,.041,.423,.32,.542)
  }
  m(suit,cloth,0,-.666,0,.856,.936,.445);
  m(suit,coat,0,-.625,.035,.62,.826,.431);m(suit,ink,0,-.987,0,.876,.124,.49);
  m(suit,trim,0,-.985,.269,.192,.118,.037);
  m(suit,ink,0,-.229,.055,.91,.191,.416);
  for(const s of [-1,1]){
   const collar=group(suit,.177*s,-.311,.269);collar.rotation.z=s*.414;
   m(collar,trim,0,0,0,.418,.143,.038);m(collar,ink,0,.023,.023,.38,.073,.013);
   for(let j=-2;j<=2;j++)m(collar,trim,j*.07,.02,.034,.032,.068,.012).rotation.z=-.39;
   m(suit,trim,.506*s,-.224,0,.394,.053,.423);
   m(suit,ink,.51*s,-.189,.042,.33,.029,.319);
   for(let j=-1;j<2;j++)m(suit,bright,.51*s+.088*j,-.181,.2,.047,.043,.042)
  }
  for(let j=-1;j<=1;j++)m(suit,[trim,pale,copper][j+1],.246+j*.057,-.503,.261,.048,.041,.018);
  m(suit,coat,.566,-.601,0,.282,.699,.356);m(suit,cloth,.566,-1.046,.031,.282,.337,.339);
  for(let j=0;j<3;j++)m(suit,trim,.566,-1.168+.069*j,.031,.292,.035,.35);
  m(suit,skin,.566,-1.348,.04,.233,.269,.292);
  const skull=group(head);
  m(skull,skin,0,0,0,.934,.94,.874);
  m(skull,hair[0],0,.133,-.364,.99,.814,.297);
  m(skull,hair[1],0,.446,-.024,.996,.202,.981);
  for(let j=-5;j<=5;j++){
   const v=j*.091;
   m(skull,hair[(j+7)%3],v,.521,0,.093,.092+.033*Math.sin(j*2),.858);
   const fringe=group(skull,v,.407,.444+.009*(j%3));fringe.rotation.z=j<-2?-.49:.474;
   m(fringe,hair[Math.abs(j+11)%3],0,0,0,.113,.224+.088*Math.sin(j*.66),.076)
  }
  const eyes=[];
  for(let s of [-1,1]){
   m(skull,hair[0],s*.469,.229,-.024,.067,.452,.846);
   m(skull,skin2,s*.482,-.019,.057,.092,.236,.232);
   m(skull,skin2,s*.198,.023,.443,.241,.132,.019);
   const eyeLid=group(head,s*.198,.029,.456);
   m(eyeLid,matte(0xece7dc),0,0,0,.215,.096,.014);
   const pupil=group(eyeLid,0,0,.012);m(pupil,ink,0,0,0,.088,.097,.008);m(pupil,pale,-.012,.013,.006,.013,.017,.004);
   const brow=m(head,hair[0],s*.202,.171,.457,.283,.061,.021);brow.rotation.z=s*.095;
   eyes.push({eyeLid,pupil,brow,s});
   m(skull,beard,s*.087,-.241,.455,.209,.056,.034).rotation.z=-s*.15;
   m(skull,beard,s*.19,-.283,.449,.049,.091,.038)
  }
  for(let j=-7;j<=7;j++)for(let k=0;k<3;k++){
   m(skull,[beard,hair[2],matte(0xb0aca0)][(Math.abs(j*3+j*k)+k)%3],j*.062,-.454+k*.047+Math.max(0,Math.abs(j)-3)*.015,.449+k*.002+.001*(j%2),.063,.063,.039)
  }
  m(skull,ink,0,-.299,.45,.187,.019,.02);
  batch(skull);batch(suit);
  const upper=group(captain),fore=group(captain),hand=group(captain);
  m(upper,coat,0,.5,0,.312,1,.368);m(upper,cloth,0,.89,0,.319,.21,.373);
  m(fore,cloth,0,.5,0,.299,1,.345);
  for(let j=0;j<3;j++)m(fore,trim,0,.91-j*.119,0,.311,.056,.356);
  m(hand,skin,0,.082,0,.186,.22,.29);
  for(let j=0;j<4;j++){
   m(hand,skin,.012,.216,j*.068-.103,.133,.157,.065);m(hand,skin2,.075,.221,j*.068-.102,.014,.146,.057)
  }
  m(hand,skin2,.086,.101,.094,.076,.176,.091).rotation.z=.4;
  const shoulder=V(-.561,-.354,.009),elbow=V(),wrist=V(),dir=V(),up=V(0,1,0);
  function limb(o,a,b){
   dir.subVectors(b,a);o.position.copy(a);o.scale.y=dir.length();o.quaternion.setFromUnitVectors(up,dir.normalize())
  }
  add(deck,new T.HemisphereLight(0x93bcf6,0x526585,.48));
  add(deck,new T.DirectionalLight(0xffd5ad,.87),3,6,4);
  add(deck,new T.DirectionalLight(0x71d7ff,2.51),-3,3,-5);
  const alarm=add(deck,new T.PointLight(0xff4a17,3,6),-2,1.4,1.65);
  const blastLamp=add(deck,new T.PointLight(0xffb958,0,10),1,.37,-.736);
  const flash=glow(deck,0xffc072,.51,.24,-.57,8,8,0);
  const line=glow(deck,0xffe2ae,0,.32,-.55,23,.46,0);
  const breachFX=damage.makeBurst(deck,true);
  const roomOrigin=V(.71,.21,-2.41),neutral=new T.Quaternion();
  // A lightbox at the command display, with a second, lower source for
  // the illuminated console. Tone and intensity follow the warning sweep.
  const panelLight=add(deck,new T.PointLight(0x53fff0,5,8,2),1.26,.49,2.59);
  const consoleLight=add(deck,new T.PointLight(0x61ccff,1,5,2),.41,-.87,1.18);
  const rimLight=add(deck,new T.PointLight(0x65caff,6,6,2),1.18,1.11,-.67);
  const haze=glow(deck,0x36f7ed,0,.47,5.4,14.1,7.5,.17);
  const edgeHaze=glow(deck,0x49eaff,1.89,1.14,-1.77,7.2,5.1,.49);
  const alarmHaze=glow(deck,0xff6426,-1.77,.5,-1.42,5.62,5.62,.27);
  const filmGrain=tex(256,256,c=>{
   const shade=c.createLinearGradient(0,0,256,92);
   shade.addColorStop(0,'#ab6e50');shade.addColorStop(.25,'#dda07b');shade.addColorStop(.61,'#efb385');shade.addColorStop(1,'#b9816b');
   c.fillStyle=shade;c.fillRect(0,0,256,256);
   for(let i=0;i<32;i++)for(let j=0;j<32;j++){
    c.fillStyle=(i*7+j*5+i*j*9)%13<5?'#3619180a':'#fff3ea0c';c.fillRect(8*i,8*j,8,8)
   }
   for(let x of [73,183]){
    const s=c.createRadialGradient(x,114,4,x,114,54);
    s.addColorStop(0,'#34141abb');s.addColorStop(.68,'#210b1129');s.addColorStop(1,'#1a0c1200');
    c.fillStyle=s;c.fillRect(x-55,59,110,110);
    c.fillStyle='#77342444';c.fillRect(x-23,144,43,3);c.fillRect(x-18,149,34,2)
   }
   const grad=c.createLinearGradient(0,0,0,256);
   for(const [t,col] of [[0,'#050719c9'],[.33,'#1b010511'],[.6,'#3d050400'],[1,'#1e0f19b4']])grad.addColorStop(t,col);
   c.fillStyle=grad;c.fillRect(0,0,256,256);
   c.fillStyle='#62332338';c.fillRect(94,68,75,2);c.fillRect(102,62,61,2);c.fillRect(109,171,38,4)
  });
  const spill=tex(256,256,c=>{
   const wash=c.createLinearGradient(0,0,256,0);
   for(const [t,color] of [[0,'#cc3811'],[.04,'#8e290b'],[.25,'#1c0b03'],[.46,'#000000'],[.7,'#083848'],[.92,'#17abc4'],[1,'#6de7ff']])wash.addColorStop(t,color);
   c.fillStyle=wash;c.fillRect(0,0,256,256);
   const shadow=c.createLinearGradient(0,0,0,256);
   for(const [t,col] of [[0,'#000000e9'],[.38,'#00000091'],[.59,'#00000022'],[1,'#000000bd']])shadow.addColorStop(t,col);
   c.fillStyle=shadow;c.fillRect(0,0,256,256)
  });
  const face=new T.MeshPhongMaterial({map:filmGrain,specular:0x151820,shininess:21,emissive:0xffffff,emissiveMap:spill});
  plate(head,face,0,0,.438,.933,.939);
  const catchLight=basic(0x81fff7);
  for(const e of eyes){
   m(e.pupil,catchLight,.013,.002,.006,.027,.006,.003);
   m(e.pupil,catchLight,.018,-.009,.006,.017,.004,.003)
  }
  const dustGeo=new T.BufferGeometry(),dust=[],attr=[];
  let dustSeed=624;
  const roll=()=>((dustSeed=Math.imul(dustSeed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<740;i++){
   dust.push((roll()-.5)*9.3,(roll()-.5)*5.5,roll()*8.55-4.39);
   attr.push(roll()*tau,.17+.83*roll(),roll())
  }
  dustGeo.setAttribute('position',new T.Float32BufferAttribute(dust,3));dustGeo.setAttribute('mode',new T.Float32BufferAttribute(attr,3));
  const grain=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{time:{value:0},height:{value:720},focus:{value:3},power:{value:0}},
   vertexShader:`attribute vec3 mode;uniform float time,height,focus,power;varying vec3 tint;
   void main(){
    vec3 p=position+vec3(.22*sin(.7*time+mode.x),.077*time*mode.y-.28,.093*cos(time+mode.x));
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float d=-mv.z,defocus=clamp(abs(d-focus)/focus,0.,1.);
    float light=.4+.6*pow(.5+.5*sin(mode.x+time*1.4),2.);
    tint=mix(vec3(.29,.78,1.),vec3(1.,.57,.22),step(.66,mode.z))*light*power*mode.y;
    tint*=smoothstep(.22,1.,d)*(1.-.61*defocus);
    gl_PointSize=clamp((height/770.)*(1.+mode.y*3.+defocus*defocus*12.)*.9,1.,26.);
    gl_Position=projectionMatrix*mv;
   }`,fragmentShader:`varying vec3 tint;void main(){
    float r=length(gl_PointCoord-.5)*2.;
    gl_FragColor=vec4(tint,(1.-smoothstep(.22,1.,r))*.86);
   }`});
  const drifting=add(deck,new T.Points(dustGeo,grain));drifting.frustumCulled=false;
  // Depth-dependent blur, with halo samples outside the depth of field.
  const target=new T.WebGLRenderTarget(2,2,{samples:renderer.capabilities.isWebGL2?2:0,depthTexture:new T.DepthTexture(2,2)});
  const grade=new T.ShaderMaterial({uniforms:{image:{value:target.texture},depthTex:{value:target.depthTexture},px:{value:new T.Vector2()},plane:{value:1},portrait:{value:0},heat:{value:0}},
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`uniform sampler2D image,depthTex;uniform vec2 px;uniform float plane,portrait,heat;varying vec2 st;
   void main(){
    float z=1.5/(60.-texture2D(depthTex,st).r*59.975);
    float blur=mix(.27,7.,smoothstep(.13,.93,abs(z-plane)/plane))*mix(.59,1.,portrait);
    vec3 src=texture2D(image,st).rgb, sum=2.*src,halo=vec3(0.);
    vec2 spin=vec2(.91,.41);
    for(int j=0;j<16;j++){
     spin=mat2(-.7374,.6755,-.6755,-.7374)*spin;
     float r=sqrt((float(j)+.45)/16.);
     sum+=texture2D(image,st+spin*px*blur*r).rgb;
     vec3 h=texture2D(image,st+spin*px*r*r*18.).rgb;
     halo+=max(vec3(0.),h-vec3(.26,.31,.32));
    }
    vec3 c=sum/18.+halo*mix(.035,.057,portrait);
    c*=vec3(1.05,1.04,1.08);
    c=mix(c,c*(1.14+.26*c)*smoothstep(-.1,.2,c),portrait);
    c+=heat*vec3(.28,.097,.027);
    c=max(c-.006,vec3(0.))+.0025*vec3(.31,.68,1.);
    c*=1.04-.84*dot(st-.5,st-.5);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`});
  const screenScene=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  mesh(screenScene,new T.PlaneGeometry(2,2),grade);
  const res=new T.Vector2(),focusPoint=V();
  function photograph(t,reverse,glare){
   renderer.getDrawingBufferSize(res);
   const ratio=Math.min(1,1920/res.x,1200/res.y);
   target.setSize(Math.max(1,Math.floor(res.x*ratio)),Math.max(1,Math.floor(res.y*ratio)));
   const pulse=Math.pow(.5+.5*Math.sin(4.1*t-1.2),2);
   face.emissive.setRGB(.24+.43*pulse,.36+.09*Math.sin(2.7*t),.46+.11*Math.sin(2.7*t));
   haze.visible=!reverse;
   panelLight.position.x=1.39+.32*Math.sin(t*1.88);
   panelLight.intensity=5.9+.91*Math.sin(t*3.7);
   consoleLight.intensity=.42+.15*Math.sin(t*2.6);
   rimLight.intensity=10.42+1.2*Math.cos(t*2.28);
   alarm.intensity=1.36+4.2*pulse;
   alarmHaze.material.opacity=.14+.31*pulse;
   edgeHaze.material.opacity=.48+glare;
   haze.material.opacity=.12+.032*Math.sin(t*3.1);
   catchLight.color.setRGB(.28+.3*pulse,.88,1);
   const lens=grade.uniforms;
   eye.updateMatrixWorld();
   if(reverse)head.localToWorld(focusPoint.set(0,.032,.44));else focusPoint.set(0,.58,6.26);
   lens.plane.value=-focusPoint.applyMatrix4(eye.matrixWorldInverse).z;
   lens.px.value.set(target.height/(target.width*820),1/820);
   lens.portrait.value=reverse?1:0;lens.heat.value=glare;
   grain.uniforms.time.value=t;grain.uniforms.height.value=target.height;
   grain.uniforms.focus.value=lens.plane.value;grain.uniforms.power.value=reverse?1.21+glare:.33;
   renderer.setRenderTarget(target);renderer.render(deck,eye);renderer.setRenderTarget(null);
   renderer.render(screenScene,ortho)
  }

  function bridge(t){
   display.draw(t);
   const reverse=t>=6.32,raise=S(7.34,9.04,t),look=S(5.41,7.47,t),glare=S(10.04,10.46,t);
   captain.position.y=.009*Math.sin(2.77*t);head.rotation.set(.031-.083*look+.023*Math.sin(t*1.7),-.105+.102*look,.017-.026*look);
   for(const e of eyes){
    e.pupil.position.x=.023*Math.cos(t*2)*(1-look);
    e.eyeLid.scale.y=1-.93*Math.exp(-(((t-7.43)/.071)**2));
    e.brow.position.y=.17-.028*look
   }
   elbow.set(-.61-.451*raise,-.948+.74*raise,.071+.148*raise);
   wrist.set(-.62-.06*raise,-1.261+1.702*raise,.472+.068*raise+.174*Math.sin(pi*raise));
   limb(upper,shoulder,elbow);limb(fore,elbow,wrist);
   hand.position.copy(wrist);hand.rotation.z=mix(-2.84,-.98,raise);

   blastLamp.intensity=glare*164;flash.material.opacity=glare*7;line.material.opacity=glare*4;
   if(t>10.11){breachFX.show(roomOrigin,neutral,.49);breachFX.draw(t-10.11,eye)}else breachFX.g.visible=false;
   eye.aspect=cam.aspect;
   if(!reverse){
    const u=S(0,5.76,t);
    eye.position.set(-2.27+.51*u,1.21+.66*u,-5.09+3.48*u);
    eye.lookAt(-.08-.138*u,.41+.24*u,5.83);eye.fov=37+6.8*u;
   }else{
    const u=S(6.23,9.75,t);
    eye.position.set(.56*(1-u)-.49*u,.44-.156*u,6.05-3.12*u);
    eye.lookAt(-.063*u,-.396+.624*u,0);eye.rotateZ(-.019*u);eye.fov=44-4.1*u;
   }
   eye.fov=2*Math.atan(Math.tan(eye.fov*pi/360)*Math.max(1,1.68/eye.aspect))*180/pi;
   eye.updateProjectionMatrix();photograph(t,reverse,glare);
   $('flare').style.opacity=String(Math.max(1-S(.04,.54,t),S(10.19,10.55,t)))
  }
  // Reverse to the flagship in space, using the exact in-game hull and debris.
  const space=new T.Scene(),outside=new T.PerspectiveCamera(40,1,.04,3200);
  const backdrop=dome.clone(),skyPoints=stars.clone();space.add(backdrop,skyPoints);
  add(space,new T.HemisphereLight(0xbad3ff,0x6581a4,1.25));
  add(space,new T.DirectionalLight(0xffdfb8,2.25),-4,5,3);
  const flagship=new T.InstancedMesh(layers[0].geometry,mat,1);
  space.add(flagship);flagship.frustumCulled=false;
  const q=new T.Quaternion().setFromEuler(new T.Euler(-.08,1.09,.138)),origin=V(),scale=V(1,1,1);
  flagship.setMatrixAt(0,new T.Matrix4().compose(origin,q,scale));
  const ruins=damage.wreckage(space,1);
  const plume=damage.makeBurst(space,true),secondary=damage.makeBurst(space);
  const seat=V(0,1.62,2.35).applyQuaternion(q);
  const backfire=V(0,.16,6.38).applyQuaternion(q);
  // The same scale, geometry and exhaust as in play. The lens tracks the
  // probe from the bridge to open space, without enlarging the model.
  const survivor=group(space),skyEnv=new T.WebGLCubeRenderTarget(192,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const reflectCam=add(space,new T.CubeCamera(.04,3150,skyEnv));
  const coatFX=new T.ShaderMaterial({
   uniforms:{env:{value:skyEnv.texture},afterglow:{value:0}},
   vertexShader:mercury.vertexShader,
   fragmentShader:'uniform float afterglow;\n'+mercury.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
    vec3 sunDir=normalize(vec3(.33,.22,-1.));
    float spec=max(dot(R,sunDir),0.);
    c+=vec3(1.,.37,.083)*afterglow*(.53*pow(spec,9.)+2.*pow(spec,148.));
    c+=vec3(.7,.93,1.)*pow(max(dot(R,normalize(vec3(-.1,.48,1.))),0.),78.);
    gl_FragColor=vec4(c,1.);`)
  });
  mesh(survivor,shell.geometry,coatFX).rotation.x=pi/2;
  survivor.scale.setScalar(probeScale);
  const jet=makeTracer(space,survivor,outside);
  const flightAxis=V(.128,.048,1).normalize(),travel=V(),lookAt=V(),orbit=V(),wide=V();
  survivor.quaternion.setFromUnitVectors(V(0,0,-1),flightAxis);
  const emberG=new T.BufferGeometry(),motes=[],colors=[];
  for(let i=0;i<470;i++){
   const z=roll()*39;
   motes.push(seat.x+flightAxis.x*z+(roll()-.5)*4.95,seat.y+flightAxis.y*z+(roll()-.5)*3.71,seat.z+z);
   colors.push(1,.3+roll()*.53,.12+roll()*.38)
  }
  emberG.setAttribute('position',new T.Float32BufferAttribute(motes,3));emberG.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const motesFX=add(space,new T.Points(emberG,new T.PointsMaterial({vertexColors:true,map:halo,size:.036,blending:T.AdditiveBlending,depthWrite:false,transparent:true})));
  let envID=-1;
  function escapeShot(t,a){
   const time=Math.max(0,t-11.67),cut=S(11.68,12.95,t),close=S(12.29,14.95,t),pass=S(14.8,16.22,t);
   travel.copy(seat).addScaledVector(flightAxis,time*8.54);
   coatFX.uniforms.afterglow.value=1.-S(14.6,16.24,t);
   survivor.position.copy(travel);
   wide.set(-1.1-a*.74,3.23+a*.52,13.52+3.56*a);
   const arc=.43+close*.64+pass*.57;
   const distance=14.81*Math.pow(.192/14.81,close)+pass*.235;
   orbit.set(-Math.sin(arc),.136-.103*close,Math.cos(arc)).multiplyScalar(distance);
   outside.position.copy(wide).lerp(orbit.add(travel),cut);
   lookAt.set(.75,0,0).lerp(travel,cut);
   lookAt.x-=cut*distance*.081;lookAt.y+=.011*close;
   outside.lookAt(lookAt);
   outside.rotateZ(-.032-.021*a+.165*close);
   outside.fov=2*Math.atan(Math.tan((37+4*close)*pi/360)*Math.max(1,1.55/outside.aspect))*180/pi;
   outside.updateProjectionMatrix();
   backdrop.position.copy(outside.position);skyPoints.position.copy(outside.position);
   motesFX.material.opacity=.66*cut*(1-pass);
   survivor.visible=false;jet.show(false);
   if(time<=0)return;
   const idx=t<12.41?0:t<13.63?1:2;
   if(envID!==idx){
    envID=idx;
    reflectCam.position.copy(travel);reflectCam.update(renderer,space)
   }
   survivor.visible=true;
   jet.update(Math.min(22,8.54*time),1.21)
  }

  let debrisTime=0;
  function exterior(t){
   const a=t-10.56,hit=a>=.61;
   outside.aspect=cam.aspect;
   escapeShot(t,a);
   flagship.visible=!hit;
   if(hit&&!ruins.count)ruins.add(origin,q,1,1,71);
   if(hit){ruins.update(Math.max(0,a-.61-debrisTime));debrisTime=a-.61}
   plume.show(seat,q,1.12);plume.draw(.375*a+.028,outside);
   if(a>.63){secondary.show(backfire,q,1.06);secondary.draw((a-.63)*.78,outside)}
   else secondary.g.visible=false;
   renderer.render(space,outside);
   $('flare').style.opacity=String(1-S(0,.28,a));
   $('endBlack').style.opacity=String(S(15.93,16.24,t)*.37)
  }
  return {draw(t){if(t<10.56)bridge(t);else exterior(t)},release(){target.dispose();skyEnv.dispose()},reset(){envID=-1;display.reset();ruins.clear();debrisTime=0}}
 }
 function start(){
  if(playing)return;
  report={loss:kills,score:points,streak:bestChain,lost:units.map(u=>!u.alive)};
  playing=true;frozen=false;paused=true;finished=false;clock=0;boom=false;manual=false;
  quietLasers();quietImpacts();resetKeys();fadeTheme(.73,1.12);$('flare').style.background='#fff3de';
  $('endBlack').style.opacity=0;document.body.className='run epilogue';
  hold.textContent='暂停';
  if(!frame)frame=create();
  frame.reset();frame.draw(0);
  sound.currentTime=0;sound.muted=muted;
  sound.play().catch(e=>{if(playing&&e.name!=='AbortError')manual=true})
 }
 function finish(){
  if(!playing)return;playing=false;frozen=false;sound.pause();sound.currentTime=0;quietImpacts();frame.release();if(theme.paused)playTheme();
  $('endBlack').style.opacity=0;$('flare').style.background='#ffc483';$('flare').style.opacity=0;
  menu(true)
 }
 function tick(dt){
  if(frozen)return;
  clock=(manual||sound.ended)?clock+dt:sound.currentTime;
  if(clock>=duration){finish();return}
  if(clock>=impact&&!boom){boom=true;impactSound(true);fadeTheme(1,2.44)}
  frame.draw(clock)
 }
 function toggle(){
  if(!playing)return;
  frozen=!frozen;hold.textContent=frozen?'继续':'暂停';
  if(frozen){sound.pause();theme.pause();quietImpacts()}
  else {playTheme();if(!manual&&!sound.ended)sound.play().catch(()=>{manual=true})}
 }
 hold.onclick=toggle;skip.onclick=finish;
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing&&!frozen)toggle()});
 addEventListener('resize',()=>{if(playing&&frozen)frame.draw(clock)});
 return {start,finish,toggle,tick,get playing(){return playing},get clock(){return clock},get result(){return report}}
})();
