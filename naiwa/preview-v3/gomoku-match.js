import {playSfx} from './sound.js?v=bots21';
import {createGomoku} from './gomoku.js?v=bots21';

const directions = [[1,0],[0,1],[1,1],[1,-1]];
function value(cells,x,y,player) {
  let total=0;
  const at=(a,b)=>a<0||b<0||a>=15||b>=15?-1:cells[b*15+a];
  for(const [dx,dy] of directions) {
    let length=1,open=0;
    for(const sign of [-1,1]) {
      let a=x+dx*sign,b=y+dy*sign;
      while(at(a,b)===player){length++;a+=dx*sign;b+=dy*sign;}
      if(at(a,b)===0)open++;
    }
    if(length>=5)return 1000000;
    if(!open)continue;
    total+=length===4?(open===2?10000:2500):length===3?(open===2?350:50):length===2?(open===2?45:8):open;
  }
  return total;
}
export function botMove(cells,level=2) {
  const choices=[];
  for(let y=0;y<15;y++)for(let x=0;x<15;x++){
    if(cells[y*15+x])continue;
    const attack=value(cells,x,y,2),defend=value(cells,x,y,1);
    const score=attack*1.05+defend+7-Math.hypot(x-7,y-7)*.5+(attack>=1000000?2000000:0);
    choices.push({score,order:y*15+x,move:[x,y]});
  }
  choices.sort((a,b)=>b.score-a.score||a.order-b.order);
  if(!choices.length)return null;
  const limit=Math.min(choices.length,[8,3,1][Math.max(0,Math.min(2,level))]||1);
  return choices[Math.floor(Math.random()*limit)].move;
}
export class GomokuMatch {
  constructor(bot=false,level=2) {
    this.game=createGomoku();
    this.bot=bot;
    this.level=level;
    this.botDue=0;
    this.placedAt=0;
  }
  place(x,y,now=performance.now()){
    if(this.bot&&this.game.state.turn!==1)return false;
    if(!this.game.play(x,y,this.game.state.turn))return false;
    this.placedAt=now;
    playSfx('stone_place');
    if(this.bot&&!this.game.state.winner)this.botDue=now+420;
    return true;
  }
  update(now=performance.now()){
    if(this.botDue&&now>=this.botDue){
      this.botDue=0;
      const move=botMove(this.game.state.cells,this.level);
      if(move&&this.game.play(move[0],move[1],2)){
        this.placedAt=now;
        playSfx('stone_place');
      }
    }
  }
  dispose(){this.botDue=0;}
}
