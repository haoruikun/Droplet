// Run from the repository root after building. Set CHANNEL=chrome for installed Chrome.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||undefined,headless:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:810}}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(-320));console.error(errors.at(-1))}});
  const url=process.argv[2]||pathToFileURL(path.resolve('docs/index.html')).href;
  const loaded=[];p.on('request',r=>{if(r.url().startsWith('http'))loaded.push(r.url())});
  p.setDefaultTimeout(10000);
  if(url.startsWith('file:'))await p.context().setOffline(true);
  await p.goto(url+'#test');await p.waitForFunction(()=>window.demoReady);
  const click=id=>p.click('#'+id),wait=n=>p.waitForTimeout(n);
  const shot=async name=>{if(process.env.SHOTS){fs.mkdirSync(process.env.SHOTS,{recursive:true});await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:89})}};
  await shot('cover');
  await click('start');await p.waitForFunction(()=>debugView().filmTime>451.84);
  await click('filmHold');const during=await p.evaluate(()=>debugView().filmTime);await wait(240);
  assert.equal(during,await p.evaluate(()=>debugView().filmTime));await click('filmHold');
  await click('skipFilm');await p.waitForFunction(()=>debugView().active);await wait(1430);
  assert(await p.evaluate(()=>!scoreAudio.paused&&scoreAudio.currentTime>5.81&&debugView().clock===60));
  await shot('formation');await p.mouse.move(650,369);await p.mouse.down();await p.waitForFunction(()=>debugView().kills>0);await shot('hit');
  await wait(1450);await p.mouse.up();await p.waitForFunction(()=>debugView().deflected>0);await shot('deflection');
  await p.keyboard.press('Escape');await click('menuAudioOptions');
  const before=loaded.length;
  await p.setInputFiles('#musicFile','assets/orbit.m4a');await p.waitForFunction(()=>scoreAudio.readyState>=2&&scoreAudio.src.startsWith('blob:'));
  await click('mixClose');await click('resume');await wait(480);
  assert(await p.evaluate(()=>!scoreAudio.paused&&scoreAudio.currentTime>.1));
  assert.equal(before,loaded.length);
  await p.keyboard.press('Escape');await click('menuAudioOptions');await click('restoreSong');await click('mixClose');
  await click('changeMode');await p.waitForFunction(()=>debugView().active&&debugView().free);
  assert(await p.evaluate(()=>debugView().units===2000&&scoreAudio.src.startsWith('data:audio/mpeg;')&&scoreAudio.currentTime>=3.81));
  await p.keyboard.down('Space');await wait(200);assert(await p.evaluate(()=>debugView().boost));await p.keyboard.up('Space');
  assert.deepEqual(errors,[]);console.log('PASS',url,loaded);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
