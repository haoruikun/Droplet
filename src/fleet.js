// Procedural sky. Angular lighting remains stable as the camera leaves the bay.
// The two channels hold adjacent Z slices of a continuous 3D noise field.
// A private seed keeps the original star positions and fleet RNG unchanged.
const skyNoise=(()=>{
 const side=256,data=new Uint8Array(side*side*4);
 let state=0x56c29d;
 for(let i=0;i<data.length;i+=4){
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  data[i]=state>>>24;data[i+3]=255
 }
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){
  data[4*(y*side+x)+1]=data[4*(((y+17)%side)*side+(x+37)%side)]
 }
 const field=new T.DataTexture(data,side,side);
 field.wrapS=field.wrapT=T.RepeatWrapping;
 field.minFilter=field.magFilter=T.LinearFilter;
 field.needsUpdate=true;
 return field
})();

const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{skyNoise:{value:skyNoise}},vertexShader:`
varying vec3 dir;
void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,fragmentShader:`
varying vec3 dir;
// Use a direction on the sphere, with no longitude cut or polar singularity.
uniform sampler2D skyNoise;
float nebula(vec3 p){
 const mat3 turn=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
 float sum=0.,weight=.5;
 for(int k=0;k<5;k++){
  vec3 cell=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec2 uv=cell.xy+cell.z*vec2(37.,17.)+f.xy;
  vec2 layers=texture2D(skyNoise,(uv+.5)/256.).rg;
  sum+=weight*mix(layers.x,layers.y,f.z);
  p=turn*p*2.11;
  weight*=.5;
 }
 return .49+(sum-.49)*1.13;
}

float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fb(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*noise(p);p=mat2(1.7,1.25,-1.25,1.7)*p;a*=.5;}return f;}
void main(){
 vec3 d=normalize(dir),sun=normalize(vec3(.53,.24,-1.));
 float s=length(d-sun),hs=abs(d.y+.24*d.x-.045);
 float dust=nebula(d*vec3(6.,12.,6.)+vec3(5.,5.,12.4));
 vec3 col=vec3(.009,.019,.044)+vec3(.13,.23,.37)*exp(-hs*6.)*(.2+1.75*dust*dust);
 col+=vec3(.19,.18,.18)*pow(dust,4.)+vec3(.12,.18,.25)*exp(-s*3.);
 vec3 center=normalize(vec3(-.96,-.53,-1.));float a=dot(d,center);float edge=.842;
 float h=a-edge;
 if(h>0.){
   vec3 n=normalize(d*(a-sqrt(a*a-edge*edge))-center);
   float light=smoothstep(-.24,.81,dot(n,sun));
   vec2 p=vec2(atan(n.x,n.z),asin(n.y)) * vec2(4.,8.);
   float v=fb(p*2.+fb(p*.85)*3.);
   float clouds=smoothstep(.46,.79,v+.12*fb(p*15.));
   col=mix(vec3(.013,.025,.054),mix(vec3(.075,.214,.35),vec3(.73,.79,.87),clouds),light);
   col+=vec3(.16,.39,.63)*exp(-h*47.)*(.23+.76*light);
 }
 col+=vec3(.28,.61,1.)*(.72*exp(-abs(h)*420.)+.19*exp(-abs(h)*65.))*smoothstep(-.65,.56,d.x+.83);
 col+=vec3(1.,.69,.39)*(.27*exp(-s*5.)+.61*exp(-s*20.)+.8*exp(-s*91.)+1.-smoothstep(.010,.012,s));
 col+=vec3(.54,.47,.38)*exp(-abs(d.y-sun.y)*490.)*exp(-s*11.);
 col+=.005*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(col,1.);
}`});
const dome=mesh(outer,new T.SphereGeometry(2600,48,32),sky);dome.renderOrder=-20;
let starsG=new T.BufferGeometry(),st=[],starCols=[];
const planet=V(-.96,-.53,-1).normalize();
for(let i=0;i<23500;i++){
 let dir=V(rand()*2-1,rand()*2-1,rand()*2-1).normalize();if(dir.dot(planet)>.84)continue;
 st.push(...dir.multiplyScalar(1900).toArray());let a=.17+.83*Math.pow(rand(),4);
 starCols.push(a*(.7+.3*rand()),a*.9,a);
}
starsG.setAttribute('position',new T.Float32BufferAttribute(st,3));starsG.setAttribute('color',new T.Float32BufferAttribute(starCols,3));
const stars=add(outer,new T.Points(starsG,new T.PointsMaterial({size:1.4,opacity:.82,transparent:true,vertexColors:true,sizeAttenuation:false,depthWrite:false})));stars.renderOrder=-10;
const fleet=group(outer,0,0,-44);fleet.rotation.z=.105;
// Share a single geometry per detail level. Panel colors include contact shading.
function buildShip(lod){
 const pos=[],norm=[],cols=[],emit=[],inds=[],uv=[];
 const materials=[0x344256,0xbac2cc,0x172235,0x52657b,0xb3bdc6,0xb8793c,0x86c6ff,0xffbb62,0x55aaff,0xebfaff,0x0a1220].map(C);
 function hull(x,y,z,w,h,l,id,bevel=.2,front=.9,lit=0){
  let color=materials[id],b=bevel;
  let pts=[[-1+b,-1],[1-b,-1],[1,-1+b],[1,1-b],[1-b,1],[-1+b,1],[-1,1-b],[-1,-1+b]];
  let f=pts.map(([a,b])=>V(x+w*a*front/2,y+h*b*front/2,z-l/2)),r=pts.map(([a,b])=>V(x+w*a/2,y+h*b/2,z+l/2));
  function face(...vs){let n=vs[1].clone().sub(vs[0]).cross(vs[2].clone().sub(vs[0])).normalize(),idx=pos.length/3;
    for(let v of vs){pos.push(...v.toArray());norm.push(...n.toArray());cols.push(...color.toArray());emit.push(lit);uv.push((Math.abs(n.z)>.7?v.x:v.z)*.28,(Math.abs(n.y)>.7?v.x:v.y)*.28)}
    for(let i=1;i<vs.length-1;i++)inds.push(idx,idx+i,idx+i+1)
  }
  for(let i=0;i<8;i++){let j=(i+1)%8;face(f[i],f[j],r[j],r[i])}face(...r);face(...f.reverse())
 }
 hull(0,0,0,2.05,1.48,15,2,.4,.48);hull(0,.16,-5.6,1.72,1.32,6,1,.4,.34);hull(0,-.04,4.8,2.92,1.97,5.1,0,.43,.67);
 hull(0,.58,1.15,1.27,1.32,5.35,3,.25,.55);hull(0,1.2,2.4,.8,1.52,1.72,1,.21,.45);hull(0,1.98,2.65,1.22,.32,.86,4);
 for(let s of [-1,1]){
 hull(s*1.67,0,3.62,1.04,.84,7.3,1,.43,.35);
 hull(s*1.72,0,6.65,1.24,1.25,2.95,2,.45,.87);
 hull(s*1.72,0,8.15,.84,.84,.25,8,.51,.91,1);
 hull(s*1.72,0,8.31,.58,.58,.13,9,.51,1,1);
 hull(s*.61,0,7.48,.86,1,.48,8,.48,1,1);
 if(lod>1)continue;
 hull(s*.66,.29,-3.7,.55,.68,7.91,3,.26,.37);
 hull(s*.77,.18,-4.05,.34,.055,6,6,.12,.57,.7);
 hull(s*1.34,.23,3.12,.19,.09,3.95,7,.2,1,1);
 hull(s*1.8,.58,6.77,.65,.12,1.48,3);hull(s*1.75,.66,6.77,.46,.07,.52,5);
 hull(s*.51,-.74,3.76,.74,.87,3.62,1);
 hull(s*.53,-1.28,4.01,.39,.92,.58,2);
 hull(s*.33,2.04,2.56,.56,.078,.96,6,.19,.91,1);
 if(lod===0){
 for(let j=0;j<8;j++){
   let z=3.9+j*.49;
   hull(s*1.69,.47,z,.52,.19,.39,j%3?1:0);
   hull(s*1.7,.56,z,.31,.037,.065,j%3?6:7,.2,1,1);
   hull(s*.47,.96,z-1.9,.41,.32,.4,j%3?0:2);
   hull(s*.43,1.14,z-1.86,.32,.02,.066,4,.2,1,.36);
 }
 for(let n=0;n<4;n++){hull(s*1.38,.14+n*.097,5.19,.32,.046,.7,1);hull(s*.56,1.88+n*.069,2.99,.06,.036,.61,2)}
 hull(s*.57,0,7.75,.38,.49,.028,9,.4,1,1);
 hull(s*1.74,-.05,8.39,.35,.35,.038,9,.4,1,1);
 hull(s*.59,-.17,-6.4,.21,.042,2.93,7,.16,.93,1);

 for(let i=0;i<15;i++){
 const z=6.82-i*.81,t=Math.max(.1,(z+7)/14);
 hull(s*(.46+.6*t),.37,z,.24,.26+rand()*.46,.7,i%4?1:2);
 hull(s*(.58+.6*t),.34,z,.047,.052,.16+rand()*.29,i%4?9:7,.2,1,1);
 }
 for(let i=0;i<10;i++)hull(s*1.73,.07,8-i*.275,1.27,1.28,.09,3,.5);
 for(let i=0;i<9;i++)hull(s*(.23+rand()*.31),.81,i*.77-6,.2,.2+rand()*.22,.56,rand()<.5?1:2);
 hull(s*.28,2.53,2.76,.044,1.03,.046,3);hull(s*.28,3.05,2.76,.072,.061,.073,7,.1,1,1);
 }}
 let g=new T.BufferGeometry();for(let [key,arr,count] of [['position',pos,3],['normal',norm,3],['color',cols,3],['emission',emit,1],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,count));g.setIndex(inds);return g
}
// Unlit windows and plate seams provide visual scale at close range.
const deckMap=tex(512,512,c=>{
 let seed=214;function q(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 c.fillStyle='#240000';c.fillRect(0,0,512,512);
 for(let j=0;j<16;j++){
  const y=j*32;
  for(let x=0;x<512;){
   const w=Math.min(512-x,32+32*Math.floor(q()*4));
   c.fillStyle='rgb('+Math.floor(160+78*q())+',0,0)';c.fillRect(x+1,y+1,w-2,30);
   c.fillStyle='#fe0000';c.fillRect(x+2,y+1,w-4,1);
   c.fillStyle='#6d0000';c.fillRect(x+4,y+4,2,2);c.fillRect(x+w-6,y+26,2,2);
   if(j%4===2&&q()>.31){
    c.fillStyle='#170000';c.fillRect(x+2,y+10,w-4,11);
    for(let s=x+5;s<x+w-10;s+=12)if(q()>.24){
     c.fillStyle=q()>.22?'#1af301':'#1a00eb';c.fillRect(s,y+13,7,5)
    }
   }else if(q()>.7){
    c.fillStyle='#540000';for(let s=0;s<4;s++)c.fillRect(x+7+s*5,y+7,2,17)
   }
   x+=w
  }
 }
});
deckMap.wrapS=deckMap.wrapT=T.RepeatWrapping;deckMap.colorSpace=T.NoColorSpace;

const flareCenter=V(),blastLight={value:0};
const mat=new T.ShaderMaterial({uniforms:{plates:{value:deckMap},flashAt:{value:flareCenter},blastPower:blastLight},vertexShader:`
 uniform vec3 flashAt;uniform float blastPower;
 attribute vec3 color;attribute float emission;varying vec3 vCol;varying vec3 tile;
 void main(){
 vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);
 vec3 n=normalize(mat3(modelMatrix*instanceMatrix)*normal),v=normalize(cameraPosition-wp.xyz),l=normalize(vec3(.53,.24,-1.));
 float diff=max(0.,dot(n,l));float rim=pow(1.-max(0.,dot(n,v)),3.);
 vec3 c=color*(vec3(.14,.21,.32)*(.85+n.y*.59)+vec3(2.2,1.84,1.49)*diff);
 c+=vec3(.36,.53,.8)*rim*(diff+.07)+.26*pow(max(0.,dot(normalize(l+v),n)),32.);
 if(blastPower>.001){
  vec3 incident=flashAt-wp.xyz;
  float bounce=max(0.,dot(n,normalize(incident)));
  c+=vec3(1.,.32,.048)*blastPower*(.08+bounce)*max(0.,1.-dot(incident,incident)/1050.);
 }
 c=mix(c,color*1.16,emission);
 float dist=length(cameraPosition-wp.xyz);
 tile=vec3(uv,(1.-emission)*(1.-smoothstep(8.,90.,dist)));vCol=mix(c,vec3(.028,.058,.105),.73*smoothstep(35.,560.,dist));
 gl_Position=projectionMatrix*viewMatrix*wp;
 }`,fragmentShader:`varying vec3 vCol;varying vec3 tile;uniform sampler2D plates;
 void main(){
 vec3 v=texture2D(plates,tile.xy).rgb;
 vec3 c=vCol*(.31+.91*v.r)+v.g*vec3(.44,.82,1.)+v.b*vec3(1.,.49,.13);
 gl_FragColor=vec4(mix(vCol,c,tile.z),1.);
 #include <colorspace_fragment>
 }`});
// One world scale across direct launch, campaign, free flight and retreat.
const fleetScale=1.28,probeScale=.03,probeLength=2.24*probeScale,probeRadius=.4*probeScale;
const units=[],grid=new Map(),layers=[],trail=[];
const engineOffsets=[[-1.72,0,8.45],[0,0,7.84],[1.72,0,8.45]];
for(let k=0;k<20;k++)for(let j=-2;j<=2;j++)for(let i=-10;i<=10;i++){
 if(!i)continue;
 const o=new T.Object3D();o.position.set(i*31,j*21-7,-44-k*34);o.rotation.set(.04,-1.21,-.045);
 const size=fleetScale*[.72,1.25,.92,.74,1.06][(Math.abs(i)+k+Math.abs(j))%5];
 o.scale.set(size,size,size*(.95+.17*Math.cos(i*6+k*3)));o.updateMatrix();
 const pos=o.position.clone().applyQuaternion(fleet.quaternion).add(fleet.position);
 const unit={id:units.length,i,j,k,pos,size,lengthScale:o.scale.z,inv:fleet.quaternion.clone().multiply(o.quaternion).invert(),
  initial:o.matrix,pose:o.matrix.clone(),tier:2,eng:trail.length/3,bonus:(Math.abs(i*17+j*13+k*7)%11===0),alive:true};
 units.push(unit);grid.set([i,j,k].join(','),unit);
 for(const v of engineOffsets)trail.push(...V(...v).applyMatrix4(o.matrix).toArray())
}
for(let level=0;level<3;level++){
 const layer=new T.InstancedMesh(buildShip(level),mat,units.length);
 layer.count=0;layer.frustumCulled=false;layer.instanceMatrix.setUsage(T.DynamicDrawUsage);fleet.add(layer);layers.push(layer)
}
const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(trail,3));
const engines=new T.Points(tg,new T.PointsMaterial({size:7.5,map:halo,color:0x49a8ff,blending:T.AdditiveBlending,opacity:.88,transparent:true,depthWrite:false}));fleet.add(engines);
const originalLights=new Float32Array(tg.attributes.position.array);
let dirtyHulls=true;
const lastEye=V(1e4,1e4,1e4);
// Refresh the three instance lists only when the camera, fleet or living set moves.
// Different enter/leave radii prevent a detail change on every turn.
function syncHulls(eye,force=false){
 if(!force&&!dirtyHulls&&lastEye.distanceToSquared(eye)<4)return;
 lastEye.copy(eye);dirtyHulls=false;
 for(const layer of layers)layer.count=0;
 for(const u of units)if(u.alive){
  const d=u.pos.distanceToSquared(eye)/(u.size*u.size);
  const close=u.tier===0?51:44,mid=u.tier===2?111:123;
  u.tier=d<close*close?0:d<mid*mid?1:2;
  const layer=layers[u.tier];layer.setMatrixAt(layer.count++,u.pose)
 }
 for(const layer of layers)layer.instanceMatrix.needsUpdate=true
}
syncHulls(V(0,0,-53));
function mark(u,active){
 u.alive=active;dirtyHulls=true;
 const lights=tg.attributes.position;
 for(let n=u.eng;n<u.eng+3;n++){
  if(active)lights.setXYZ(n,originalLights[n*3],originalLights[n*3+1],originalLights[n*3+2]);else lights.setXYZ(n,0,0,30000)
 }
 lights.needsUpdate=true
}
