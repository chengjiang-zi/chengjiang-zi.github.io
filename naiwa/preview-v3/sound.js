import {profile} from './profile.js?v=rematch4';
const music=new Audio();
music.loop=true;
let current='',started=false;
export function updateAudio(){
  music.volume=Math.max(0,Math.min(1,profile.master*profile.music));
}
export function playMusic(channel){
  const next=channel==='battle'?profile.musicBattle:profile.musicMenu;
  if(current!==next){
    current=next;
    music.src='assets/'+next+'.mp3';
    if(started)music.play().catch(()=>{});
  }
  updateAudio();
}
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
