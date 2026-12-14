const fs=require('node:fs');fs.mkdirSync('test-results',{recursive:true});
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:process.env.CHANNEL||undefined,headless:true});
 try{
 const p=await b.newPage({viewport:{width:1920,height:1080}}),errors=[];
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-500))});
 const online=process.argv[2];
 if(!online)await p.context().setOffline(true);
 await p.addInitScript(()=>{
  window.clips=[];const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer;
   if(b&&b.numberOfChannels===2&&Math.abs(b.duration-2.24)<.02){
    const c=b.getChannelData(0);let sum=0;for(let j=0;j<c.length;j++)sum+=c[j]*c[j];
    clips.push([Math.sqrt(sum/c.length),this.playbackRate.value,this.context.state])
   }
   return start.apply(this,args)
  }
 });
 const read=()=>p.evaluate(()=>{const {kills,clock,departing,escapeAge,report,points,bestChain,units,wrecks,finished,outro,endTime,fired,deflected,paused,active}=debugView();return {kills,clock,departing,escapeAge,report,points,bestChain,units,wrecks,finished,outro,endTime,fired,deflected,paused,active}});
 const shot=n=>p.screenshot({path:'test-results/'+n+'.jpg',quality:94}),wait=n=>p.waitForTimeout(n);
 const url=online||require('node:url').pathToFileURL(process.cwd()+'/docs/index.html').href;
 await p.goto(url+'#test');await p.waitForFunction(()=>window.demoReady);
 await shot('poster');
 assert.equal(await p.evaluate(()=>debugView().filmTime),451);
 await p.click('#start');
 await p.waitForFunction(()=>debugView().filmTime>=451.5);
 await p.evaluate(()=>{
   window.lines=[];
   new MutationObserver(()=>lines.push(document.querySelector('#dialogue').textContent))
     .observe(document.querySelector('#dialogue'),{childList:true});
 });
 await p.waitForFunction(()=>debugView().filmTime>456.5);
 await shot('inspection');
 assert(await p.evaluate(()=>!mantisAudio.paused&&mantisAudio.currentTime>5&&Math.abs(mantisAudio.duration-36.25)<.1));
 await p.waitForFunction(()=>document.querySelector('#dialogue').textContent==='快跑啊！',null,{timeout:34000});
 await shot('warning');
 const lines=await p.evaluate(()=>window.lines.filter(Boolean));
 assert(lines.includes('连振动都没有。')&&lines.includes('快跑。')&&lines.includes('快跑啊！'));
 console.log('Prologue',lines.length,'lines',lines.at(-1));
 await p.waitForFunction(()=>debugView().sinceLaunch>.42);
 await shot('breach');
 await p.waitForFunction(()=>debugView().active);await wait(1400);
 assert.equal((await read()).clock,60);
 const music=()=>p.evaluate(()=>[scoreAudio.currentTime,scoreAudio.paused,scoreAudio.volume,themeEvents.slice()]);
 await p.evaluate(()=>{
  window.themeEvents=[];
  for(const e of ['pause','seeking','ended'])scoreAudio.addEventListener(e,()=>themeEvents.push(e))
 });
 await p.evaluate(()=>{
  window.events=[];let last=0;
  const b=document.getElementById('retreatBanner');
  new MutationObserver(()=>{const s=debugView();events.push([b.hidden,s.clock,s.departing])}).observe(b,{attributes:true,attributeFilter:['hidden']});
 });
 await p.mouse.move(870,494);await p.mouse.down();await wait(1850);await p.mouse.up();await wait(500);
 const perf=async ms=>console.log('performance',await p.evaluate(ms=>new Promise(resolve=>{
  const ts=[];function next(t){
   ts.push(t);
   if(t-ts[0]<ms)return requestAnimationFrame(next);
   const gaps=ts.slice(1).map((v,i)=>v-ts[i]).sort((a,b)=>a-b);
   resolve({fps:1000*gaps.length/(t-ts[0]),p95:gaps[Math.floor(.95*gaps.length)],max:gaps.at(-1)})
  }
  requestAnimationFrame(next)
 }),ms));
 await perf(4200);
 await p.waitForFunction(()=>debugView().departing,null,{timeout:9000});
 const state=await read();console.log('retreat',state);assert(state.wrecks>0&&state.wrecks===state.kills);
 await wait(600);await shot('retreat10');
 await perf(5500);
 for(let i=0;i<15;i++){
  if((await read()).clock<8)break;
  await p.keyboard.press('c');await wait(530);
  let a=await p.evaluate(()=>debugView().choices.filter(([x,y])=>x>320&&x<1550&&y>190&&y<870).sort((a,b)=>a[3]-b[3])[0]);
  if(a){await p.mouse.move(a[0],a[1]);await p.mouse.down();await wait(1550);await p.mouse.up()}
  else await wait(840);
  if(i%4===0)console.log('combo',await read())
 }
 await perf(3100);
 await p.waitForFunction(()=>debugView().outro,null,{timeout:45000});
 const z=await read(),voices=await p.evaluate(()=>[clips.length,clips[0],events]);
 console.log('final stats',z,voices);
 assert.equal(z.clock,0);assert.equal(z.wrecks,z.kills);assert(z.escapeAge>49.9);assert.deepEqual(z.report,[z.kills,z.points,z.bestChain]);
 assert(voices[0]>0&&voices[1][0]>.03&&voices[1][2]==='running');
 assert(voices[2][0][1]<=50.01&&voices[2][0][1]>49.8);
 const playing=await music();console.log('music at cut',playing);
 assert(!playing[1]);assert.deepEqual(playing[3],[]);
 await p.waitForFunction(()=>debugView().endTime>1.43);await shot('reportReal');
 await p.waitForFunction(()=>debugView().endTime>4.7);await shot('panelReal');
 assert(await p.evaluate(()=>!bridgeAudio.paused&&bridgeAudio.currentTime>4.5&&Math.abs(bridgeAudio.duration-14)<.1));
 await p.waitForFunction(()=>debugView().endTime>9.48);await shot('captainReal');
 await p.waitForFunction(()=>debugView().endTime>11.08);await shot('flagshipReal');
 await p.waitForFunction(()=>debugView().endTime>14.86);await shot('escapeReal');
 await p.waitForFunction(()=>debugView().finished);await shot('postReal');
 assert.equal((await read()).points,z.points);assert.equal((await read()).kills,z.kills);
 await wait(730);
 const halfway=await music();assert(halfway[2]>.13&&halfway[2]<.49);
 await wait(1350);
 const end=await music();console.log('music on results',end);
 assert(end[0]>playing[0]+16&&!end[1]&&Math.abs(end[2]-.125)<.001);assert.deepEqual(end[3],[]);
 await p.click('#resume');await wait(340);let next=await read();console.log('replay',next);
 const again=await music();console.log('music on restart',again);
 assert(again[0]>=3.81&&again[0]<4.81&&!again[1]&&Math.abs(again[2]-.50)<.001);
 assert(!next.active&&!next.outro);await p.waitForFunction(()=>debugView().active);next=await read();
 assert(next.wrecks===0&&next.clock===60&&next.units===2000&&!next.outro&&!next.departing);assert(!errors.length)
 }finally{await b.close()}
})();
