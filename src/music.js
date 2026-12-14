// A single preloaded music element spans the bay, flight and combat.
const theme=$('scoreAudio');
// Keep the lead-in before the first downbeat at the bay exit.
const nightVoyagerCue=3.81;
let launchCue=nightVoyagerCue;
function cueTheme(){
 if(Math.abs(theme.currentTime-launchCue)>.005)theme.currentTime=launchCue;
}
if(theme.readyState>=1)cueTheme();
else theme.addEventListener('loadedmetadata',()=>{if(theme.paused)cueTheme()},{once:true});
// Preserve the music position. Scene fades scale the player's music setting.
let audio,master,muted=false,track;
const audioSettings=$('mixPanel'),mixKey='droplet-public-audio-v1';
const defaults={music:50,results:25,effects:100,story:100},levels={...defaults};
try{
 const saved=JSON.parse(localStorage.getItem(mixKey));
 for(const key of Object.keys(defaults)){
  const v=saved?.[key];
  if(Number.isInteger(v)&&v>=0&&v<=100)levels[key]=v
 }
}catch{}
let volumeFrame=0,sceneGain=1,resultWeight=0;
function applyMusic(){
 theme.volume=clamp(levels.music/100*mix(sceneGain,levels.results/100,resultWeight))
}
function fadeTheme(target,seconds){
 cancelAnimationFrame(volumeFrame);
 const from=sceneGain,weight=resultWeight,start=performance.now();
 const results=target==='results';
 function shift(now){
  const t=clamp((now-start)/(seconds*1000)),a=t*t*(3-2*t);
  sceneGain=results?from:mix(from,target,a);
  resultWeight=mix(weight,results?1:0,a);
  applyMusic();
  if(t<1)volumeFrame=requestAnimationFrame(shift)
 }
 volumeFrame=requestAnimationFrame(shift)
}
function resetMusicLevel(){
 cancelAnimationFrame(volumeFrame);sceneGain=1;resultWeight=0;applyMusic()
}
function applyMix(){
 applyMusic();
 $('mantisAudio').volume=.92*(levels.story/100);
 $('bridgeAudio').volume=.61*(levels.story/100);
 if(master)master.gain.value=muted?0:.30*(levels.effects/100);
 for(const key of Object.keys(levels)){
  const slider=$('mix-'+key),v=levels[key]+'%';
  slider.value=levels[key];slider.style.setProperty('--fill',v);
  slider.setAttribute('aria-valuetext',v);$('value-'+key).textContent=v
 }
 const actual=+(levels.music*levels.results/100).toFixed(2);
 $('resultHint').textContent='结算时，音乐将在 2 秒内从 '+levels.music+'% 降至 '+actual+'%。'
}
function saveMix(){
 try{localStorage.setItem(mixKey,JSON.stringify(levels))}catch{}
}
function mute(){
 muted=!muted;
 theme.muted=$('mantisAudio').muted=$('bridgeAudio').muted=muted;
 $('waves').setAttribute('d',muted?'M16 9L22 15M22 9L16 15':'M15.5 8q4 4 0 8M18.5 5q7 7 0 14');
 $('sound').setAttribute('aria-label',muted?'打开声音':'关闭声音');
 $('mAudio').textContent=muted?'开启声音':'关闭声音';
 $('mixMute').setAttribute('aria-pressed',String(muted));
 $('mixMute').textContent=muted?'取消静音':'全部静音';
 applyMix()
}
for(const key of Object.keys(levels)){
 const slider=$('mix-'+key);
 slider.oninput=()=>{levels[key]=slider.valueAsNumber;applyMix()};
 slider.onchange=saveMix
}
$('mixReset').onclick=()=>{Object.assign(levels,defaults);applyMix();saveMix()};
$('mixMute').onclick=mute;
$('audioOptions').onclick=$('menuAudioOptions').onclick=()=>audioSettings.showModal();
$('mixClose').onclick=()=>audioSettings.close();
audioSettings.addEventListener('click',e=>{if(e.target===audioSettings)audioSettings.close()});
audioSettings.addEventListener('keydown',e=>{
 e.stopPropagation();
 if(!e.repeat&&e.key.toLowerCase()==='m')mute()
});
applyMix();

function playTheme(rewind=false){
 theme.muted=muted;
 if(rewind){resetMusicLevel();cueTheme()}
 theme.play().catch(err=>{
  if(err.name==='AbortError')return;
  console.warn('音乐播放未启动',err);
  $('musicNotice').hidden=false;
 });
}
function stopTheme(){theme.pause();resetMusicLevel();cueTheme()}
theme.addEventListener('playing',()=>{$('musicNotice').hidden=true});
$('musicNotice').onclick=()=>playTheme();


// The browser keeps this file in memory for the current tab only.
const picker=$('musicFile'),defaultSong=theme.getAttribute('src');
let objectURL='',selection=0;
function selectMusic(file,warning=''){
 const resumed=!theme.paused;
 const current=++selection,previous=objectURL;
 objectURL=file?URL.createObjectURL(file):'';
 theme.onerror=file?()=>{
  if(current!==selection)return;
  selectMusic(null,'无法播放，已恢复默认配乐');
  if(resumed)playTheme(true)
 }:null;
 launchCue=!file||/夜航星|yehangxing|night[ _-]?voyager/i.test(file.name)?nightVoyagerCue:0;
 theme.src=objectURL||defaultSong;
 cueTheme();
 if(previous)URL.revokeObjectURL(previous);
 $('songName').textContent=warning||(file?file.name:'夜航星 · 不才');
 $('credit').textContent='♫　'+(file?file.name:'夜航星　·　不才 / 三体宇宙');
 $('restoreSong').hidden=!file;
 if(resumed)playTheme()
}
$('chooseSong').onclick=()=>picker.click();
picker.onchange=()=>{const file=picker.files[0];if(file)selectMusic(file);picker.value=''};
$('restoreSong').onclick=()=>selectMusic(null);
