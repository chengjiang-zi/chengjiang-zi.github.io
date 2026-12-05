import {BattleEmotes} from './battle-emotes.js?v=ui27';
import {profile} from './profile.js?v=ui27';
import {portrait,drawStone,boardTheme} from './appearance.js?v=ui27';
import {GomokuMatch} from './gomoku-match.js?v=ui27';
import {playSfx,stopSfx} from './sound.js?v=ui27';
import {C,rr,sticker,dot,t,ticket,backBtn,laughBtn,matchHeader,turnBadge} from './ui.js?v=ui27';

export class GomokuView {
  constructor(images,bot=false,online=false,opponent=null){
    this.images=images;
    this.opponent=opponent;
    this.match=new GomokuMatch(bot,opponent?.level??2);
    this.bot=bot;
    this.online=online;
    this.request=null;
    this.rematchRequest=null;
    this.rematchWaiting=()=>false;
    this.ownSeat=()=>this.match.game.state.turn;
    this.roster={};this.loadAppearance=()=>{};
    this.announcedWinner=false;
    this.emoteSend=null;
    this.emotePressed=false;
    this.emotes=new BattleEmotes((seat,start,extended)=>{
      if(this.online&&this.emoteSend)this.emoteSend(start,extended);
      else this.emotes.apply(seat,start,extended);
    });
  }
  draw(ctx,now){
    const state=this.match.game.state;
    this.match.update(now);
    if(state.winner&&!this.announcedWinner){
      this.announcedWinner=true;
      const won=this.online?state.winner===this.ownSeat():!this.bot||state.winner===1;
      playSfx(won&&state.winner!==3?'round_win':'round_end');
    }
    matchHeader(ctx,this.images,'gomoku','五子棋',this.bot?'人机对战 · 先连五子者胜':this.online?'联机对战 · 先连五子者胜':'同屏对战 · 先连五子者胜');
    const own=this.online?this.ownSeat():1;
    this.player(ctx,3-own,120,state);
    const theme=boardTheme(profile.board);
    sticker(ctx,20,254,680,680,30,C.honey,{lift:8,lw:3.5});
    rr(ctx,28,262,664,664,24);ctx.fillStyle=theme[4];ctx.fill();
    rr(ctx,30,264,660,660,22);ctx.fillStyle=theme[2];ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle=C.honeyDeep;ctx.stroke();
    const grain=this.images.grain;
    if(grain.complete&&grain.naturalWidth){ctx.save();rr(ctx,30,264,660,660,22);ctx.clip();ctx.globalAlpha=.75;ctx.drawImage(grain,30,264,660,660);ctx.restore();}
    ctx.strokeStyle=theme[5];ctx.lineWidth=1.3;
    for(let i=0;i<15;i++){
      ctx.beginPath();ctx.moveTo(52+i*44,286);ctx.lineTo(52+i*44,902);
      ctx.moveTo(52,286+i*44);ctx.lineTo(668,286+i*44);ctx.stroke();
    }
    for(const [x,y] of [[3,3],[3,11],[7,7],[11,3],[11,11]]){
      ctx.fillStyle=theme[5];ctx.beginPath();ctx.arc(52+x*44,286+y*44,4,0,Math.PI*2);ctx.fill();
    }
    for(let y=0;y<15;y++)for(let x=0;x<15;x++){
      const owner=state.cells[y*15+x];if(!owner)continue;
      const last=state.last&&state.last[0]===x&&state.last[1]===y;
      const progress=last&&profile.motion?Math.min(1,(now-this.match.placedAt)/280):1;
      drawStone(ctx,this.images,52+x*44,286+y*44-18*(1-progress)**3,owner,this.roster[owner]?.stone||profile.stone,19*(1+.19*Math.sin(progress*Math.PI)-.2*(1-progress)**3));
      if(last){ctx.strokeStyle=C.berryDeep;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(52+x*44,286+y*44,7,0,Math.PI*2);ctx.stroke();}
    }
    if(state.line.length>=5){
      let first=state.line[0],last=first,distance=-1;
      for(const a of state.line)for(const b of state.line){
        const d=(a[0]-b[0])**2+(a[1]-b[1])**2;
        if(d>distance){distance=d;first=a;last=b;}
      }
      const progress=profile.motion?Math.min(1,(now-this.match.placedAt)/550):1;
      ctx.lineCap='round';
      for(const [width,color] of [[18,'rgba(250,173,41,.17)'],[6,'rgba(247,191,74,.88)'],[2,'#ffedaa']]){
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
        ctx.moveTo(52+first[0]*44,286+first[1]*44);
        ctx.lineTo(52+(first[0]+(last[0]-first[0])*progress)*44,286+(first[1]+(last[1]-first[1])*progress)*44);
        ctx.stroke();
      }
      ctx.lineCap='butt';
    }
    this.player(ctx,own,944,state);
    backBtn(ctx,20,1100,180,64);
    laughBtn(ctx,this.images,500,1100,200,64,this.emotePressed);
    if(state.winner){const wait=this.rematchWaiting();ticket(ctx,245,1100,230,64,wait?C.paper:C.matcha);t(ctx,wait?'等待对手':'再来一局',336,1142,25,wait?C.soft:C.milk,'center');}
  }
  player(ctx,side,y,state){
    const active=!state.winner&&state.turn===side,won=state.winner===side;
    const hi=active||won;
    sticker(ctx,22,y,676,124,30,hi?C.mint:C.paper,{lift:hi?7:5,edge:hi?C.matchaDeep:C.ink});
    dot(ctx,86,y+62,56,side===1?C.honey:C.sky,{lw:3});
    const frame=this.emotes.frame(side);
    const own=this.online?this.ownSeat():1;
    const skin=frame?'laugh':this.roster[side]?.skin||(side===own?profile.skin:'classic');
    const opponentImage=this.bot&&side===2&&!frame&&this.opponent?this.images[this.opponent.image]:null;
    if(opponentImage&&opponentImage.complete&&opponentImage.naturalWidth)ctx.drawImage(opponentImage,31,y+7,110,110);
    else portrait(ctx,this.images,skin,31,y+7,110,110,frame);
    t(ctx,(side===1?'黑棋':'白棋')+(this.bot?(side===1?' · 你':' · '+(this.opponent?.name||'电脑')):''),158,y+50,28);
    t(ctx,Math.floor((state.moves+(side===1?1:0))/2)+' 手',158,y+88,21,C.soft);
    dot(ctx,362,y+50,22,C.cream,{lw:2.5,edge:C.line});
    drawStone(ctx,this.images,362,y+48,side,this.roster[side]?.stone||profile.stone,15);
    const s=won?'五连获胜':active?'请落子':state.winner===3?'平局':state.winner?'已结束':'等待落子';
    ctx.font='19px Milk, sans-serif';turnBadge(ctx,672-ctx.measureText(s).width-19*1.3,y+62,s,won?C.honey:active?C.matcha:C.cream,won?C.ink:active?C.milk:C.soft);
  }
  click(x,y){
    if(y>=1100&&y<=1164&&x>=20&&x<=200)return 'back';
    if(this.match.game.state.winner&&y>=1100&&y<=1164&&x>=245&&x<=475){
      if(this.online){if(this.rematchRequest)this.rematchRequest();}
      else this.reset();
      return 'replay';
    }
    const col=Math.round((x-52)/44),row=Math.round((y-286)/44);
    if(x>=30&&x<=690&&y>=264&&y<=924&&col>=0&&col<15&&row>=0&&row<15){
      if(this.online)this.request({type:'place',x:col,y:row});
      else this.match.place(col,row);
    }
    return null;
  }
  reset(){
    this.emotes.clear();
    stopSfx();
    this.announcedWinner=false;
    this.match.dispose();
    this.match=new GomokuMatch(this.bot,this.opponent?.level??2);
  }
  setRoster(roster){
    this.roster=roster;
    for(const value of Object.values(roster))this.loadAppearance(value);
  }
  turn(){return this.match.game.state.turn;}
  winner(){return this.match.game.state.winner;}
  apply(action){
    if(action.type!=='place'||!Number.isInteger(action.x)||!Number.isInteger(action.y))return false;
    return this.match.place(action.x,action.y);
  }
  press(x,y){
    if(x>=500&&x<=700&&y>=1100&&y<=1164){
      this.emotePressed=true;
      this.emotes.press(this.online?this.ownSeat():this.bot?1:this.turn());
    }
  }
  releaseEmote(){this.emotes.release();this.emotePressed=false;}
  cancelEmote(){this.emotes.cancel();this.emotePressed=false;}
  dispose(){this.emotes.dispose();this.match.dispose();stopSfx();}
}
