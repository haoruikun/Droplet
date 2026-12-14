// Damage is separate from targeting. Reuse flame sprites and spark buffers,
// but retain both pieces of every ship until this round is reset.
const effects=group(scene);
let hitFx=0;
// Camera-relative ejecta stay visible for a fraction of a second even when
// the charge crosses the entire ship between two successive renders.
const contactFX=(()=>{
 const anchor=V(),lamp=new T.Vector2(),span=new T.Vector2();
 const vars={origin:{value:lamp},frame:{value:span},age:{value:0},strength:{value:1},
  seed:{value:0},grain:{value:breach.plasma.uniforms.texel.value}};
 let phase=.6,count=0,kick=0;
 const meshFX=(geo,vert,frag,order)=>{
  const p=mesh(effects,geo,new T.ShaderMaterial({
   uniforms:vars,transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,
   vertexShader:vert,fragmentShader:frag
  }));
  p.frustumCulled=false;p.renderOrder=order;p.visible=false;return p
 };
 const front=meshFX(flat,`
  varying vec2 st;
  void main(){gl_Position=vec4(position.xy*2.,0.,1.);st=uv;}`,`
  varying vec2 st;uniform sampler2D grain;uniform vec2 origin,frame;
  uniform float age,seed,strength;
  void main(){
   vec2 q=(st-origin)*frame;
   float r=length(q),time=age,spread=.071+.83*(1.-exp(-time*8.2));
   vec2 p=q/(spread+.07)*.082+vec2(seed,.1);
   vec4 a=texture2D(grain,p);
   vec2 warp=(a.rg-.5)*.022;
   vec3 b=texture2D(grain,p*2.79+warp).rgb;
   float n=.43*a.b+.28*b.y+.19*texture2D(grain,p*6.4+warp).r+.10*texture2D(grain,p*14.+warp).g;
   float x=r/spread+.24*(a.g-.5);
   float tongues=smoothstep(.51,.76,n+.19*(b.g-.5))*exp(-age*7.);
   float wisps=smoothstep(.45,.74,n)*smoothstep(.54,.97,x)*(1.-smoothstep(1.,1.61,x));
   float heat=1.-smoothstep(.02,.53,abs(x-.76+(n-.51)*.86));
   float open=smoothstep(.012,.105,r);
   float bloom=exp(-r*7.4)*exp(-age*21.);
   float flare=exp(-abs(q.y+.049*q.x)*98.-abs(q.x)*3.8-age*24.);
   float grit=heat*open*smoothstep(.33,.71,n)*exp(-age*7.4);
   vec3 c=vec3(1.,.41,.092)*bloom+vec3(1.,.77,.35)*flare*.81;
   c+=vec3(1.,.24+.46*n*n,.056)*grit*1.36;
   c+=vec3(1.,.69,.26)*tongues*open*(1.-smoothstep(.59,1.12,x))*1.75;
   c+=vec3(1.,.28,.02)*wisps*exp(-age*8.)*.68;
   c+=vec3(1.,.24,.038)*exp(-age*7.3)*smoothstep(.3,1.,r)*.29;
   gl_FragColor=vec4(c,strength*(1.-smoothstep(.14,.31,age)));
  }`,10);
 // One static batch of tapered trails. Expansion is perspective projected;
 // each fragment has its own depth, spread, colour and lifetime.
 const geo=new T.BufferGeometry(),data=[],xy=[],indices=[];
 for(let i=0;i<118;i++){
  const p=i*4,a=i*2.399963;
  const v=.5+.5*Math.sin(i*33.42+1),k=.5+.5*Math.sin(i*71.23+3.4);
  const delay=i<36?0:.086*((i*31)%119)/119;
  for(let j=0;j<4;j++){
   data.push(a,v,k,delay);xy.push(j%2,j<2?-1:1,0)
  }
  indices.push(p,p+1,p+2,p+2,p+1,p+3)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xy,3));
 geo.setAttribute('a',new T.Float32BufferAttribute(data,4));geo.setIndex(indices);
 const motes=meshFX(geo,`
  uniform vec2 origin,frame;uniform float age,seed;attribute vec4 a;
  varying vec3 attr;
  void main(){
   float t=max(0.,age-a.w);
   float theta=a.x+seed*6.28;
   vec2 along=vec2(cos(theta),sin(theta));
   float z=max(.17,1.-t*(1.5+1.8*a.y));
   float radius=(.018+.024*a.z+t*(.39+3.39*a.y))/z;
   float len=min(.54*radius,(.014+.104*a.y)*(.55+a.z*.81)/z);
   float width=(.00048+.00158*a.z)*(.13+.87*position.x)/z;
   vec2 d=along*(radius-len*(1.-position.x))+vec2(-along.y,along.x)*position.y*width;
   gl_Position=vec4((origin+d/frame)*2.-1.,0.,1.);
   attr=vec3(position.x,position.y,smoothstep(0.,.008,t)*(1.-smoothstep(.09,.29,t))*(.44+a.z));
  }`,`
  uniform float strength;varying vec3 attr;
  void main(){
   vec3 c=mix(vec3(.98,.14,.018),vec3(1.,.86,.46),attr.x*attr.x);
   gl_FragColor=vec4(c,strength*attr.z*attr.x*(1.-attr.y*attr.y)*1.26);
  }`,11);
 // A few rotating pieces of the torn skin catch the light as they leave
 // the field of view. Their speed and scale are in camera space.
 const flecks=new T.InstancedMesh(cube,new T.ShaderMaterial({
  uniforms:vars,transparent:true,depthTest:false,depthWrite:false,
  vertexShader:`
   varying vec3 localPos;varying float fire;
   void main(){
    vec3 n=normalize(mat3(instanceMatrix)*normal);
    fire=max(dot(n,normalize(vec3(-.51,.42,.88))),0.);
    localPos=position;
    gl_Position=projectionMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 localPos;varying float fire;
   uniform float age,strength;
   void main(){
    float seam=smoothstep(.36,.49,localPos.x+.042*sin(localPos.y*34.));
    vec3 c=vec3(.02,.037,.065)+vec3(1.,.39,.14)*fire*.94*exp(-age*6.);
    c+=vec3(1.,.47,.069)*seam*exp(-age*3.);
    gl_FragColor=vec4(c,(1.-smoothstep(.145,.27,age))*strength);
   }`
 }),31);
 effects.add(flecks);flecks.visible=false;flecks.frustumCulled=false;flecks.renderOrder=12;
 flecks.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const chunk=new T.Object3D();
 function fragments(age){
  const f=cam.projectionMatrix.elements[5];
  for(let i=0;i<flecks.count;i++){
   const v=(i*13%31)/31,u=(i*17%29)/29;
   const a=age-.027*u;
   const angle=2.39996*i+vars.seed.value*tau;
   const radius=.115+Math.max(0,a)*(1.8+6.9*v);
   const depth=1.25-a*(2.1+3.35*v);
   const w=(.009+.028*u*u)*S(0,.026,a);
   chunk.position.set(Math.cos(angle)*radius+2*(lamp.x-.5)*cam.aspect*depth/f,Math.sin(angle)*radius+2*(lamp.y-.5)*depth/f,-depth);
   chunk.rotation.set(i+age*(13+v*28),angle-age*(8+u*21),angle+.14+a*7);
   chunk.scale.set(w*1.28,w*.48,w*(.16+.31*v));chunk.updateMatrix();
   flecks.setMatrixAt(i,chunk.matrix)
  }
  flecks.instanceMatrix.needsUpdate=true
 }
 function hit(id){
  if(phase<.06)return;
  kick=phase<.24?.54:1;phase=0;count++;
  vars.seed.value=(id*.61803399+count*.38196)%1;
  vars.strength.value=kick
 }
 function update(dt){
  if(phase>.36)return;
  const t=phase;phase+=dt;
  front.visible=flecks.visible=motes.visible=phase<.31;
  if(!front.visible)return;
  const age=vars.age.value=Math.min(.32,t+.012);
  const amp=kick*Math.exp(-age*15);
  const flip=count%2?1:-1;
  cam.rotateX(amp*.018*Math.cos(age*84));
  cam.rotateY(amp*.011*flip*Math.sin(age*101));
  cam.rotateZ(amp*.017*flip*Math.cos(age*62));
  cam.fov+=kick*5.7*Math.exp(-age*13)*Math.sin(age*30+.22);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  anchor.copy(probe.position).project(cam);lamp.set(.5+.5*anchor.x,.5+.5*anchor.y);
  span.set(cam.aspect,1);fragments(age);
 }
 function clear(){front.visible=flecks.visible=motes.visible=false;phase=.6;kick=0}
 return {update,hit,clear}
})();

const damage=(()=>{
 const sample=(i)=>{const a=Math.sin(9283.27*i+8.92)*5718.228;return a-Math.floor(a)};
 function section(side){
  const src=layers[2].geometry,xyz=src.attributes.position,normal=src.attributes.normal,color=src.attributes.color;
  const pos=[],cols=[],ns=[],ind=[],uv=[],emit=[],map=new Map();
  function vertex(i){
   if(map.has(i))return map.get(i);
   const x=xyz.getX(i),y=xyz.getY(i),z=xyz.getZ(i),d=z*side;
   const code=sample(x*51.3+y*9.26+side);
   const k=pos.length/3;map.set(i,k);
   pos.push(x,y,side*Math.max(.53+code*.8,d));ns.push(normal.getX(i),normal.getY(i),normal.getZ(i));
   const f=src.attributes.emission.getX(i)>.4?.012:.49;cols.push(color.getX(i)*f,color.getY(i)*f,color.getZ(i)*f);
   emit.push(0);uv.push(src.attributes.uv.getX(i),src.attributes.uv.getY(i));return k
  }
  const a=src.index.array;
  for(let k=0;k<a.length;k+=3){
   if(Math.max(...[0,1,2].map(j=>xyz.getZ(a[k+j])*side))<1.22)continue;
   ind.push(vertex(a[k]),vertex(a[k+1]),vertex(a[k+2]))
  }
  const geo=new T.BufferGeometry();
  for(const [key,data,len] of [['position',pos,3],['normal',ns,3],['color',cols,3],['uv',uv,2],['emission',emit,1]])geo.setAttribute(key,new T.Float32BufferAttribute(data,len));
  geo.setIndex(ind);return geo
 }
 const wreckGeometry=[section(-1),section(1)];
 // Emission is restricted to the torn edges, leaving the remaining hull dark.
 const wreckPaint=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{plates:{value:deckMap},flashAt:{value:flareCenter},blastPower:blastLight},vertexShader:`
 uniform vec3 flashAt;uniform float blastPower;
 varying vec3 xyz,shade;varying float fog;
 attribute vec3 color;
 void main(){
  vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);
  vec3 n=normalize(mat3(modelMatrix*instanceMatrix)*normal);
  xyz=position;
  shade=color*(vec3(.31,.43,.61)+1.45*max(0.,dot(n,normalize(vec3(.51,.52,-1.)))));
  vec3 incident=flashAt-wp.xyz;
  shade+=vec3(1.,.21,.016)*blastPower*(.14+.7*max(0.,dot(n,normalize(incident))))/(1.+dot(incident,incident)*.028);
  fog=.7*smoothstep(40.,480.,length(wp.xyz-cameraPosition));
  gl_Position=projectionMatrix*viewMatrix*wp;
 }`,fragmentShader:`
 uniform sampler2D plates;varying vec3 xyz,shade;varying float fog;
 void main(){
  vec3 map=texture2D(plates,vec2(xyz.z,xyz.x+xyz.y)*.34).rgb;
  float n=sin(xyz.x*16.+xyz.y*23.)*.15+sin(xyz.y*38.-xyz.z*10.)*.14;
  float edge=abs(xyz.z)+n;
  float h=1.-smoothstep(1.,2.1,edge);
  vec3 c=shade*(map.r+.18)*(1.-h*.89);
  c+=vec3(.85,.069,.003)*h*h*(.33+map.r*.68+n);
  c+=vec3(1.,.42,.044)*h*(1.-smoothstep(.05,.17,abs(edge-.95)));
  c+=vec3(.71,.08,.005)*map.g*.55;
  gl_FragColor=vec4(mix(c,vec3(.018,.042,.083),fog),1.);
  #include <colorspace_fragment>
 }`});
 const ringGeo=new T.RingGeometry(.976,1,80),bit=new T.Object3D(),axis=V(0,0,1),chips=basic(0xffffff),hunk=metal(0xe7ebff);
 function pool(p,geo,m,limit){
  const obj=new T.InstancedMesh(geo,m,limit);obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.count=0;obj.frustumCulled=false;p.add(obj);return obj
 }
 function wreckage(parent,limit){
  const halves=wreckGeometry.map(g=>pool(parent,g,wreckPaint,limit)),bits=pool(parent,cube,hunk,limit*8);
  const all=[...halves,bits],drifting=[];
  let count=0;
  function add(pos,q,size,length,id){
   if(count>=limit)return;
   drifting.push({pos:pos.clone(),q:q.clone(),size,length,id,slot:count++,time:0});
   halves[0].count=halves[1].count=count;bits.count=8*count;
   for(let j=0;j<8;j++)bits.setColorAt((count-1)*8+j,C([0x5a5b62,0x8792a0,0x262c3d,0xa84016][j%4]));
   bits.instanceColor.needsUpdate=true
  }
  function update(dt){
   if(!drifting.length)return;
   for(let i=drifting.length-1;i>=0;i--){
    const b=drifting[i];b.time+=dt;let a=1-Math.exp(-b.time*1.36),s=b.size;
    for(let j=0;j<2;j++){
     const sign=j*2-1,f=sample(b.id+j*.41);
     bit.position.set((f-.5)*2.87*a,sign*a*(.44+f),sign*a*1.35).multiplyScalar(s).applyQuaternion(b.q).add(b.pos);
     bit.rotation.set((f-.41)*.77*a,sign*.24*a,(f-.5)*1.65*a);bit.quaternion.premultiply(b.q);
     bit.scale.set(s,s,b.length);bit.updateMatrix();halves[j].setMatrixAt(b.slot,bit.matrix)
    }
    for(let j=0;j<8;j++){
     let r=sample(j+13*b.id),h=sample(j+7*b.id+.8);
     bit.position.set(Math.cos(20*r)*(1+5*a*h),Math.sin(20*r)*(1+4*a*h),(h-.5)*(5+5*a)).multiplyScalar(s).applyQuaternion(b.q).add(b.pos);
     bit.rotation.set(r+j+a*5*h,h+4*a,j*9+a*2);bit.scale.set(.05+.36*h,.09+.28*r,.21+.84*r).multiplyScalar(s);bit.updateMatrix();
     bits.setMatrixAt(b.slot*8+j,bit.matrix)
    }
    if(b.time>=4.5)drifting.splice(i,1)
   }
   for(const f of all)f.instanceMatrix.needsUpdate=true
  }
  function clear(){for(const f of all)f.count=0;count=drifting.length=0}
  return {add,update,clear,get count(){return count}}
 }
 const wrecks=wreckage(effects,units.length);
  // Wind the outer layers around the bright core, then let the hot gas
  // separate into dark, translucent lobes. No full-screen bloom pass.
  const combatFlame=new T.ShaderMaterial({
   uniforms:{texel:breach.plasma.uniforms.texel,age:{value:0},seed:{value:0},opacity:{value:1}},
   transparent:true,depthWrite:false,vertexShader:breach.plasma.vertexShader,
   fragmentShader:`
   varying vec2 uv0;
   uniform sampler2D texel;uniform float age,seed,opacity;
   void main(){
    vec2 p=uv0*2.-1.;float d=length(p);
    if(d>1.)discard;
    vec2 q=p*(.041-.008*age)+vec2(seed,.055*age);
    vec4 a=texture2D(texel,q);
    vec2 warp=.021*(a.xy-.5)+vec2(-p.y,p.x)*(.009*age);
    vec4 b=texture2D(texel,2.35*q+warp);
    float n=a.w*.36+.26*b.z+.195*texture2D(texel,q*5.6+warp+b.xy*.007).g
     +.12*texture2D(texel,q*13.1+warp).b+.065*texture2D(texel,29.*q).r;
    float r=d+.58*(.5-n);
    float gas=(1.-smoothstep(.52,.91,r))*(1.-smoothstep(.78,.99,d));
    float hot=1.13-r*.61+1.37*(n-.5)-age*.92;
    vec3 soot=vec3(.018,.021,.03)+vec3(.117,.085,.077)*n*n;
    vec3 c=mix(soot,vec3(.48,.055,.006),smoothstep(.23,.54,hot));
    c=mix(c,vec3(1.37,.245,.013),smoothstep(.51,.76,hot));
    c=mix(c,vec3(2.,1.29,.51),smoothstep(.72,.98,hot));
    c+=vec3(1.,.83,.54)*smoothstep(.97,1.23,hot);
    float fade=(1.-smoothstep(.71,1.58,age))*(.58+.42*smoothstep(.22,.55,hot));
    gl_FragColor=vec4(c,gas*fade*opacity);
    #include <colorspace_fragment>
   }`});
  const pressure=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   blending:T.AdditiveBlending,uniforms:{opacity:{value:0}},vertexShader:breach.plasma.vertexShader,
   fragmentShader:`varying vec2 uv0;uniform float opacity;
   void main(){
    float x=uv0.x;
    float wave=.73*exp(-abs(x-.81)*31.)+.39*exp(-abs(x-.79)*5.);
    gl_FragColor=vec4(1.,.61,.27,wave*opacity*smoothstep(.0,.29,x)*(1.-smoothstep(.94,1.,x)));
   }`});
  pressure.forceSinglePass=true;
  const waveGeometry=new T.RingGeometry(.62,1,96,1);
  for(let i=0;i<194;i++)waveGeometry.attributes.uv.setX(i,i<97?0:1);

 function makeBurst(parent,heavy=false,combat=false){
  const g=group(parent);g.visible=false;
  const core=glow(g,0xffe8bc,0,0,0,9,9,2),fire=glow(g,0xff7521,0,0,0,20,20,1);
  const streak=glow(g,0xffbb58,0,0,0,29,1.1,1);
  const ring=mesh(g,combat?waveGeometry:ringGeo,combat?pressure.clone():basic(0xffb45e,{transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
  const bubbles=[];
  const flameCount=heavy?18:combat?9:7;
  for(let j=0;j<flameCount;j++){
   const m=(combat?combatFlame:breach.plasma).clone();m.uniforms.texel.value=breach.plasma.uniforms.texel.value;m.uniforms.seed.value=sample(j);
   const p=mesh(g,flat,m),z=j?(j%2?1:-1)*(heavy?.86:.97)*Math.ceil(j*.5):0;
   bubbles.push({p,z,offset:Math.abs(z)*.071,phase:sample(j+45),size:j?(4.48+sample(j+33)*2.95):8.15})
  }
  const num=heavy?180:combat?108:68,embers=pool(g,cube,chips,num);embers.count=num;
  const dust=[];
  for(let i=0;i<num;i++){
   const a=i*2.39996,y=2*sample(i)-1,r=Math.sqrt(1-y*y),v=V(r*Math.cos(a),y,r*Math.sin(a));
   dust.push({v,rot:new T.Quaternion().setFromUnitVectors(axis,v),speed:4.2+sample(i+17)*19,lag:.13*sample(i+33),width:.018+.046*sample(i+21)});
   embers.setColorAt(i,C([0xffa228,0xfff6ae,0xff571a][i%3]))
  }
  const along=V(),spreadDir=V();
  function show(center,q,size,id=0){
   g.visible=true;g.position.copy(center);g.scale.setScalar(size);along.copy(axis).applyQuaternion(q);
   if(combat){
    spreadDir.set(1,0,0).applyQuaternion(q);
    for(let i=0;i<bubbles.length;i++){
     const e=bubbles[i],j=i+id*19;
     e.phase=sample(j+45);e.p.material.uniforms.seed.value=sample(j+17);
     e.z=i?(i%2?1:-1)*(1.3+.27*sample(j))*Math.ceil(i*.5):0;
     e.offset=i?.041+Math.abs(e.z)*.039+sample(j+53)*.099:0;
     e.size=i?3.69+sample(j+78)*3.85:9.43
    }
   }
  }
  function draw(age,eye){
   if(age>2.4){g.visible=false;return}
   const near=S(.5,4.15,eye.position.distanceTo(g.position)/g.scale.x);
   const echo=combat?.39*Math.exp(-(((age-.31)/.088)**2)):0;
   const f=Math.exp(-age*4.05)+echo,expand=1-Math.exp(-age*7.3);
   core.material.opacity=f*1.94*near;fire.material.opacity=f*1.76*near;streak.material.opacity=f*1.36*near;
   ring.quaternion.copy(eye.quaternion);ring.rotateX(.72);ring.scale.setScalar(.2+age*19);
   ring.material.opacity=.59*(1-S(0,.53,age));ring.visible=age<.54;
   if(combat){
    core.material.opacity=near*(2.96*f+2.3*Math.exp(-age*22));
    streak.material.opacity=near*(2.65*Math.exp(-age*9.3)+echo);
    ring.material.uniforms.opacity.value=.84*near*(1-S(0,.43,age));
    ring.rotateY(.31);ring.scale.setScalar(.34+age*31);ring.visible=age<.43
   }
   for(const e of bubbles){
    const t=age-e.offset,m=e.p.material;
    e.p.visible=t>0&&t<1.73;
    if(!e.p.visible)continue;
    const spread=1-Math.exp(-t*6.5);
    e.p.position.copy(along).multiplyScalar(e.z*expand);
    e.p.position.y+=(e.phase-.44)*2.64*spread;
    e.p.position.x+=Math.cos(e.phase*14)*spread;
    if(combat){
     e.p.position.addScaledVector(spreadDir,(e.phase-.5)*2.32*spread);
     m.uniforms.opacity.value=S(.77,4.4,eye.position.distanceTo(g.position)/g.scale.x)
    }
    e.p.quaternion.copy(eye.quaternion);e.p.rotateZ(e.phase*6.28);
    e.p.scale.setScalar(e.size*spread*(.36+near*.64)*(combat?1+.18*t:1));
    m.uniforms.age.value=t*.91
   }
   embers.visible=age<1.33;
   if(embers.visible){
    for(let i=0;i<num;i++){
     const b=dust[i],a=Math.max(0,age-b.lag),w=a?b.width*(1-S(.49,1.3,a)):0;
     bit.position.copy(b.v).multiplyScalar(.11+a*b.speed);
     bit.quaternion.copy(b.rot);
     if(combat){
      const width=w*(.35+.46*Math.exp(-a*5));
      bit.scale.set(width,width,width*(2+2.3*b.speed*Math.exp(-a*5.4)))
     }else bit.scale.set(w,w,w*(4+.61*b.speed));bit.updateMatrix();embers.setMatrixAt(i,bit.matrix)
    }
    embers.instanceMatrix.needsUpdate=true
   }
  }
  return {g,show,draw,age:3}
 }
 const poolFX=Array.from({length:10},()=>makeBurst(effects,false,true));
 let next=0;
 function blast(u,contact=false){
  const q=u.inv.clone().invert();
  wrecks.add(u.pos,q,u.size,u.lengthScale,u.id);
  const b=poolFX[next++%poolFX.length];b.age=0;b.show(u.pos,q,u.size,u.id);
  flareCenter.copy(u.pos);blastLight.value=2.8;
  if(contact)contactFX.hit(u.id);
  hitFx=1;
 }
 function update(dt){
  wrecks.update(dt);blastLight.value*=Math.exp(-dt*6.6);
  for(const b of poolFX)if(b.g.visible)b.draw(b.age+=dt,cam)
 }
 function warm(){
  const pos=V(0,0,-31),q=new T.Quaternion();
  wrecks.add(pos,q,1,1,0);wrecks.update(.6);
  poolFX[0].show(pos,q,1);poolFX[0].draw(.27,cam)
 }
 function reset(){contactFX.clear();blastLight.value=0;for(const b of poolFX)b.g.visible=false;wrecks.clear();next=0;quietImpacts()}
 return {blast,update,warm,reset,makeBurst,wreckage,get count(){return wrecks.count}}
})();
const blast=damage.blast,advanceFx=damage.update;

const wakeG=new T.BufferGeometry(),wakeV=new Float32Array(64*3),wakeC=new Float32Array(64*3);
wakeG.setAttribute('position',new T.BufferAttribute(wakeV,3));
for(let i=0;i<64;i++){let v=(1-i/63)**2;wakeC.set([.2*v,.65*v,v],i*3)}
wakeG.setAttribute('color',new T.BufferAttribute(wakeC,3));
let wake=add(effects,new T.Line(wakeG,new T.LineBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false})));wake.frustumCulled=false;
function tail(reset){
 if(reset)for(let i=0;i<64;i++)wakeV.set(shipPos.toArray(),i*3);else wakeV.copyWithin(3,0,-3);
 wakeV.set(shipPos.toArray(),0);wakeG.attributes.position.needsUpdate=true
}
function beep(f,g,d,v=.15,type='sine',delay=0){
 if(!audio||!master||muted)return;
 let o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(g,t+d);
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(v,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gain);gain.connect(master);o.start(t);o.stop(t+d+.02)
}
// Preserve the existing flagship cue for the final cinematic.
let impactClip=null,lastBoom=-10;
const impactVoices=new Set();
function quietImpacts(){
 for(const {source,amp} of impactVoices){source.stop();amp.disconnect()}
 impactVoices.clear();lastBoom=-10
}
function prepareFlagship(){
 if(impactClip)return;
 const rate=24000;
 impactClip=new AudioBuffer({numberOfChannels:2,length:Math.round(2.24*rate),sampleRate:rate});
 for(let ch=0;ch<2;ch++){
  const data=impactClip.getChannelData(ch);
  let smooth=0,low=0,phase=0;
  for(let i=0;i<data.length;i++){
   let t=i/rate,n=Math.random()*2-1;
   smooth+=(n-smooth)*(.035+.42*Math.exp(-t*5));low+=(smooth-low)*.041;
   phase+=tau*(34+141*Math.exp(-t*21)+12*Math.exp(-t*2))/rate;
   const boom=Math.sin(phase)*.58*Math.exp(-t*3.4)+Math.sin(phase*1.37)*.21*Math.exp(-t*4.7);
   const crack=.91*n*Math.exp(-t*39)+1.27*smooth*Math.exp(-t*3);
   let tail=low*(2.2+1.32*Math.sin(t*29))*Math.exp(-t*1.86);
   let age=t-.175-.026*ch;
   if(age>0)tail+=((.57*smooth+.17*Math.sin(phase*.93))*Math.exp(-age*6));
   data[i]=Math.tanh((boom+crack+tail)*Math.min(1,t*550))*(1-S(1.72,2.24,t))
  }
  for(let j=0;j<16;j++){
   const k=Math.floor((.055+Math.random()**1.55*.91)*rate),freq=480+Math.random()*2490;
   for(let i=0;i<rate*.18;i++){
    const t=i/rate;data[k+i]+=(.047*Math.sin(freq*tau*t)*Math.exp(-t*28)+.19*(Math.random()-.5)*Math.exp(-t*106))
   }
  }
 }
}
// Five pre-rendered stereo takes, each 2.24s at 32 kHz, interleaved signed PCM16.
const hullClips=[],takeBag=[];
let lastTake=-1;
function prepareImpact(){
 if(hullClips.length)return;
 const bank=$('hullImpacts'),bytes=atob(bank.textContent);
 const rate=32000,frames=71680;
 let j=0;
 for(let take=0;take<5;take++){
  const clip=new AudioBuffer({numberOfChannels:2,length:frames,sampleRate:rate});
  const left=clip.getChannelData(0),right=clip.getChannelData(1);
  for(let i=0;i<frames;i++){
   const l=bytes.charCodeAt(j++)|(bytes.charCodeAt(j++)<<8);
   const r=bytes.charCodeAt(j++)|(bytes.charCodeAt(j++)<<8);
   left[i]=((l<<16)>>16)/32768;right[i]=((r<<16)>>16)/32768
  }
  hullClips.push(clip)
 }
 bank.remove();
 prepareFlagship()
}
function nextTake(){
 // Draw without replacement, including a no-repeat rule between cycles.
 if(!takeBag.length){
  for(let i=0;i<hullClips.length;i++)takeBag.push(i);
  for(let i=takeBag.length-1;i>0;i--){
   const k=Math.floor(Math.random()*(i+1));
   [takeBag[i],takeBag[k]]=[takeBag[k],takeBag[i]]
  }
  const end=takeBag.length-1;
  if(takeBag[end]===lastTake)[takeBag[0],takeBag[end]]=[takeBag[end],takeBag[0]]
 }
 lastTake=takeBag.pop();
 return hullClips[lastTake]
}
function impactSound(heavy=false,pan=0){
 if(!audio||!master||muted||levels.effects===0)return;
 const now=audio.currentTime,gap=now-lastBoom;
 if(!heavy&&gap<.045)return;
 if(!hullClips.length)prepareImpact();
 lastBoom=now;
 // Keep the leading hit clear and tuck the tails under a fast chain.
 const stack=impactVoices.size,dense=gap<.27;
 if(stack>=5){
  const oldest=impactVoices.values().next().value;
  oldest.amp.gain.setTargetAtTime(0,now,.004);
  oldest.source.stop(now+.018);impactVoices.delete(oldest)
 }
 const source=audio.createBufferSource(),amp=audio.createGain(),spatial=audio.createStereoPanner();
 source.buffer=heavy?impactClip:nextTake();
 source.playbackRate.value=heavy?.78:.958+Math.random()*.084;
 amp.gain.value=heavy?1.32:(dense?.48+.31*S(.055,.27,gap):.96)/(1+.09*stack);
 spatial.pan.value=Math.max(-.42,Math.min(.42,pan));
 source.connect(spatial);spatial.connect(amp);amp.connect(master);
 const voice={source,amp};
 impactVoices.add(voice);
 source.onended=()=>{impactVoices.delete(voice);source.disconnect();spatial.disconnect();amp.disconnect()};
 source.start()
}

// Project streaks around the perimeter so the aiming area stays unobstructed.
const boostFlare=glow(effects,0x66eaff,0,0,0,.128,.08,0);
const speedLines=Array.from({length:118},(_,i)=>{
 const a=i*2.39996323,x=Math.cos(a),y=Math.sin(a),edge=Math.max(Math.abs(x),Math.abs(y));
 return {x:x/edge,y:y/edge,offset:rand(),rate:.92+rand()*.96,length:.1+rand()*.24,width:.45+rand()*1.18}
});
function drawBoost(w,h){
 $('boostReadout').hidden=!boosting();
 $('boostKey').classList.toggle('on',boosting());
 if(boostFX<.012)return;
 pen.save();
 pen.translate(w*.5,h*.5);
 pen.save();pen.scale(w*.5,h*.5);
 let glow=pen.createRadialGradient(0,0,.55,0,0,1.32);
 glow.addColorStop(0,'rgba(0,125,216,0)');glow.addColorStop(.65,'rgba(11,146,239,.11)');glow.addColorStop(1,'rgba(23,193,255,.32)');
 pen.globalAlpha=boostFX;pen.fillStyle=glow;pen.fillRect(-1,-1,2,2);pen.restore();
 // Draw all streaks with the same normalized gradient.
 const fade=pen.createLinearGradient(0,0,1,0);
 fade.addColorStop(0,'rgba(83,179,255,0)');fade.addColorStop(1,'rgba(195,249,255,.88)');
 pen.fillStyle=fade;
 for(const s of speedLines){
  const t=(boostTime*s.rate*1.6+s.offset)%1;
  const r=.38+.71*t*t,tail=r-.58*s.length*t*boostFX;
  const x=w*.5*s.x,y=h*.5*s.y;
  const len=Math.hypot(x,y);
  pen.save();pen.globalAlpha=boostFX*t*.89;
  pen.transform(x*(r-tail),y*(r-tail),-y/len,x/len,x*tail,y*tail);
  pen.fillRect(0,-s.width*.5,1,s.width);pen.restore();
 }
 pen.restore()
}

// Synthesize a single discharge and a separate deflection. No mixed combat
// recording, repeating stutter or gunfire layer is used in either buffer.
let laserClips;
const laserVoices=new Set();
function prepareLaserAudio(){
 if(!audio||laserClips)return;
 laserClips=[.36,.57].map((length,reflection)=>{
  const rate=audio.sampleRate,clip=audio.createBuffer(1,Math.ceil(rate*length),rate);
  const a=clip.getChannelData(0);
  let seed=7513+reflection,low=0,mid=0,phase=0,bass=0,ring=0,prev=0;
  // A moving band of air follows the head of the beam. The very short
  // resonances at the contact point fan out into two inharmonic modes.
  let z1=0,z2=0;
  for(let i=0;i<a.length;i++){
   const t=i/rate;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const n=seed/2147483648-1;
   low+=(n-low)*.049;mid+=(n-mid)*.37;
   const sweep=reflection?540+2820*Math.exp(-23*t):111+1620*Math.exp(-48*t);
   const band=reflection?800+3190*Math.exp(-t*6.1):495+2300*Math.exp(-t*18)+1190*S(.015,.135,t);
   const u=2*Math.sin(pi*band/rate);
   z1+=u*z2;z2+=u*(n-z1-.33*z2);
   phase+=tau*(sweep+mid*90)/rate;
   bass+=tau*(reflection?69+290*Math.exp(-t*27):93+192*Math.exp(-t*44))/rate;
   ring+=tau*(reflection?1700+675*Math.exp(-t*20):985+820*S(0,.12,t))/rate;
   const env=Math.min(1,t/(reflection?.0021:.006),(length-t)/.055);
   const glass=Math.sin(ring+.26*Math.sin(phase*1.22))+.44*Math.sin(ring*1.473)+.23*Math.sin(2.36*ring);
   const bite=Math.sin(phase+.66*Math.sin(phase*.56)+.22*z2);
   const air=z2*.33+(mid-low)*.88;
   let v;
   if(reflection){
    v=.36*bite*Math.exp(-t*27)+.24*(n-mid)*Math.exp(-t*89)
      +.128*glass*Math.exp(-t*12)+.24*Math.sin(bass)*Math.exp(-t*14)
      +(.49*air+.84*low)*Math.exp(-t*4.55)+.45*low*Math.exp(-t*3.9)
      +.24*(n-mid)*Math.exp(-t*6.8)*S(0,.065,t)
      +.106*Math.sin(tau*(2370*t-1750*t*t)+1.2*mid)*Math.exp(-t*7.2)*S(.02,.066,t);
   }else{
    v=.29*bite*Math.exp(-t*30)+.44*Math.sin(bass)*Math.exp(-t*18)
      +air*(.29*Math.exp(-t*18)+.36*Math.exp(-(((t-.082)/.051)**2)))
      +.035*glass*Math.exp(-t*14)+.46*low*Math.exp(-t*8.2)+.13*Math.sin(2.73*phase+z2)*Math.exp(-t*26);
   }
   prev+=.77*(v-prev);
   a[i]=Math.tanh(prev*1.27)*env
  }
  // A short diffuse reflection; no distinct repeated transients.
  for(const [ms,gain] of [[24.7,.128],[38.2,-.09],[53.8,.076],[82.7,.047]]){
   let delay=Math.round(ms*rate/1000);
   for(let i=a.length-1;i>=delay;i--)a[i]+=gain*a[i-delay]*(1-S(length-.045,length,i/rate))
  }
  return clip
 })
}
function playLaserCue(reflection,pan,variant){
 if(!audio||!master||muted||paused||laserVoices.size>=6)return;
 prepareLaserAudio();
 const src=audio.createBufferSource(),stereo=audio.createStereoPanner(),volume=audio.createGain();
 src.buffer=laserClips[reflection?1:0];src.playbackRate.value=.99+((variant%9)-4)*.019;
 const pos=Math.max(-.84,Math.min(.84,pan)),now=audio.currentTime;
 stereo.pan.setValueAtTime(reflection?pos*.05:pos,now);
 stereo.pan.linearRampToValueAtTime(reflection?pos:pos*.14,now+(reflection?.19:.115));
 volume.gain.value=(reflection?.84:1.08)/(1+.17*laserVoices.size);
 src.connect(stereo);stereo.connect(volume);volume.connect(master);
 laserVoices.add(src);
 src.onended=()=>{laserVoices.delete(src);src.disconnect();stereo.disconnect();volume.disconnect()};
 src.start()
}

function quietLasers(){
 for(const src of laserVoices){src.stop();src.disconnect()}
 laserVoices.clear()
}
