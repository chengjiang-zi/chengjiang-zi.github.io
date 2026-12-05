import {configureSfx} from './sound.js?v=settings7';

export class BattleEmotes {
  constructor(send, now=()=>performance.now()){
    this.send=send;
    this.now=now;
    this.states=new Map();
    this.pressed=null;
  }
  press(seat){
    if(!seat)return;
    this.pressed={seat,at:this.now(),holding:false};
  }
  release(){
    if(!this.pressed)return;
    const {seat,holding}=this.pressed;
    if(holding)this.send(seat,false,false);
    else this.send(seat,!this.states.has(seat),false);
    this.pressed=null;
  }
  cancel(){
    if(this.pressed?.holding)this.send(this.pressed.seat,false,false);
    this.pressed=null;
  }
  apply(seat,start,extended=false){
    this.stop(seat);
    if(!start)return;
    const audio=configureSfx(new Audio('assets/laugh.mp3'));
    audio.currentTime=2.5;
    audio.play().catch(()=>{});
    this.states.set(seat,{start:this.now(),extended,audio});
  }
  stop(seat){
    const state=this.states.get(seat);
    if(state)state.audio.pause();
    this.states.delete(seat);
  }
  frame(seat){
    const now=this.now();
    if(this.pressed&&!this.pressed.holding&&now-this.pressed.at>=450){
      this.pressed.holding=true;
      this.send(this.pressed.seat,true,true);
    }
    const state=this.states.get(seat);
    if(!state)return 0;
    const seconds=2.5+(now-state.start)/1000;
    if(seconds>=(state.extended?17.5:12)){this.stop(seat);return 0;}
    return Math.min(139,Math.floor(seconds*8));
  }
  dispose(){
    this.cancel();
    for(const seat of this.states.keys())this.stop(seat);
  }
}
