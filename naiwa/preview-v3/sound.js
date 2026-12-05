import {profile} from './profile.js?v=settings7';
const music=new Audio();
music.loop=true;
let current='',channel='',started=false;
const lastRandom={menu:'',battle:''};
export function updateAudio(){
  music.volume=Math.max(0,Math.min(1,profile.master*profile.music));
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
  if(started)return;
  started=true;
  if(current)music.play().catch(()=>{});
}
export function configureSfx(audio){
  audio.volume=Math.max(0,Math.min(1,profile.master*profile.sfx));
  return audio;
}
export function stopMusic(){music.pause();}
