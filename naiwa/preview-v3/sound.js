import {profile} from './profile.js?v=ui25';
let audioContext=null;
const gains=new WeakMap();
const activeSfx=new Set(), watchedSfx=new WeakSet();
function setGain(audio,value){
  const gain=gains.get(audio);
  if(gain){audio.volume=1;gain.gain.value=Math.max(0,Math.min(4,value));}
  else audio.volume=Math.max(0,Math.min(1,value));
}
function attachGain(audio){
  if(!audioContext||gains.has(audio))return;
  try{const source=audioContext.createMediaElementSource(audio),gain=audioContext.createGain();source.connect(gain);gain.connect(audioContext.destination);gains.set(audio,gain);}catch(_){}
}
const music=new Audio();
music.preload='none';
music.loop=true;
let current='',channel='',started=false;
const lastRandom={menu:'',battle:''};
const effects={};
for(const id of ['stone_place','round_win','round_end']){
  const audio=new Audio();
  audio.preload='none';
  audio.src='assets/'+id+'.wav';
  effects[id]={audio,ready:false,priming:false,serial:0};
}
export function updateAudio(){
  attachGain(music);setGain(music,profile.master*profile.music);
  for(const audio of activeSfx)setGain(audio,profile.master*profile.sfx);
}
export function playMusic(channel){
  const selected=channel==='battle'?profile.musicBattle:profile.musicMenu;
  let next=selected;
  if(profile.musicRandom){
    if(channel===musicChannel())next=current;
    else {
      const choices=channel==='battle'?['battle_1','battle_2']:['lobby_1','lobby_2'];
      const pool=choices.filter(id=>id!==lastRandom[channel]);
      next=pool[Math.floor(Math.random()*pool.length)];
      lastRandom[channel]=next;
    }
  }
  setChannel(channel);
  if(current!==next){
    current=next;
    music.src='assets/'+next+'.mp3';
    if(started)music.play().catch(()=>{});
  }
  updateAudio();
}
function musicChannel(){return channel;}
function setChannel(value){channel=value;}
export function unlockAudio(){
  started=true;
  if(!audioContext){try{const Context=window.AudioContext||window.webkitAudioContext;if(Context)audioContext=new Context();}catch(_){}}
  if(audioContext&&audioContext.state==='suspended')audioContext.resume().catch(()=>{});
  updateAudio();
  if(current&&music.paused)music.play().catch(()=>{});
  for(const effect of Object.values(effects)){
    if(effect.ready||effect.priming||!effect.audio.paused)continue;
    effect.priming=true;
    const serial=effect.serial;
    effect.audio.volume=0;
    const pending=effect.audio.play();
    if(pending&&typeof pending.then==='function')pending.then(()=>{
      effect.ready=true;effect.priming=false;
      if(effect.serial===serial)effect.audio.pause();
    },()=>{effect.priming=false;});
    else{effect.ready=true;effect.priming=false;effect.audio.pause();}
  }
}
export function configureSfx(audio){
  if(!watchedSfx.has(audio)){
    watchedSfx.add(audio);
    audio.addEventListener('pause',()=>activeSfx.delete(audio));
    audio.addEventListener('ended',()=>activeSfx.delete(audio));
  }
  activeSfx.add(audio);
  attachGain(audio);setGain(audio,profile.master*profile.sfx);
  return audio;
}
export function playSfx(id){
  const effect=effects[id];if(!effect)return;
  effect.serial++;
  configureSfx(effect.audio);
  try{effect.audio.currentTime=0;}catch(_){}
  const pending=effect.audio.play();
  if(pending&&typeof pending.catch==='function')pending.catch(()=>{});
}
export function stopSfx(){
  for(const effect of Object.values(effects)){
    effect.serial++;
    effect.audio.pause();
    try{effect.audio.currentTime=0;}catch(_){}
  }
}
export function stopMusic(){music.pause();}
