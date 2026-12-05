import {configureSfx} from './sound.js?v=ui29';
import {profile} from './profile.js?v=ui29';

export class BattleEmotes {
  constructor(send, now=()=>performance.now(), seats=2){
    this.send=send;
    this.now=now;
    this.seats=Math.max(2,Math.min(4,seats));
    this.states=new Map();
    this.requested=new Map();
    this.voices=new Map();
    this.disposed=false;
    this.pressed=null;
  }
  unlock(){
    for(let seat=1;seat<=this.seats;seat++){
      let voice=this.voices.get(seat);
      if(!voice){
        const audio=new Audio('assets/laugh.mp3');
        audio.preload='auto';
        voice={audio,ready:false,priming:false};
        this.voices.set(seat,voice);
      }
      if(voice.ready||voice.priming||this.states.has(seat))continue;
      voice.priming=true;
      voice.audio.volume=0;
      const started=voice.audio.play();
      if(started&&typeof started.then==='function'){
        started.then(()=>{
          voice.ready=true;voice.priming=false;
          if(this.disposed||!this.states.has(seat))voice.audio.pause();
        },()=>{voice.priming=false;});
      }else{voice.ready=true;voice.priming=false;voice.audio.pause();}
    }
  }
  press(seat){
    if(!seat)return;
    this.pressed={seat,at:this.now(),holding:false};
  }
  release(){
    if(!this.pressed)return;
    const {seat,holding}=this.pressed;
    if(holding){this.requested.set(seat,false);this.send(seat,false,false);}
    else {
      const start=!this.requested.get(seat);
      this.requested.set(seat,start);
      this.send(seat,start,false);
    }
    this.pressed=null;
  }
  cancel(){
    if(this.pressed?.holding){this.requested.set(this.pressed.seat,false);this.send(this.pressed.seat,false,false);}
    this.pressed=null;
  }
  apply(seat,start,extended=false){
    this.stop(seat);
    if(!start)return;
    const voice=this.voices.get(seat);
    const audio=configureSfx(voice?voice.audio:new Audio('assets/laugh.mp3'));
    const state={start:this.now(),extended,audio,seek:null};
    this.states.set(seat,state);
    const seek=()=>{state.seek=null;if(this.states.get(seat)===state)audio.currentTime=2.5;};
    if(audio.readyState>=1)seek();
    else {state.seek=seek;audio.addEventListener('loadedmetadata',seek,{once:true});}
    audio.play().catch(()=>{});
  }
  stop(seat){
    const state=this.states.get(seat);
    if(state){if(state.seek)state.audio.removeEventListener('loadedmetadata',state.seek);state.audio.pause();}
    this.states.delete(seat);
  }
  frame(seat){
    const now=this.now();
    if(this.pressed&&!this.pressed.holding&&now-this.pressed.at>=450){
      this.pressed.holding=true;
      this.requested.set(this.pressed.seat,true);
      this.send(this.pressed.seat,true,true);
    }
    const state=this.states.get(seat);
    if(!state)return 0;
    configureSfx(state.audio);
    const seconds=2.5+(now-state.start)/1000;
    if(seconds>=(state.extended?17.5:12)){this.requested.set(seat,false);this.stop(seat);return 0;}
    return profile.motion?Math.min(139,Math.floor(seconds*8)):24;
  }
  clear(){
    this.cancel();
    for(const seat of this.states.keys())this.stop(seat);
    this.requested.clear();
  }
  dispose(){
    this.clear();
    this.disposed=true;
    for(const voice of this.voices.values())voice.audio.pause();
  }
}
