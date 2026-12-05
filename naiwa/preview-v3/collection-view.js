import {chooseBotMove} from './bot-collection.js?v=ui30';
import {drawFrogFrame} from './frog-emote.js?v=ui30';
import {BattleEmotes} from './battle-emotes.js?v=ui30';
import {profile} from './profile.js?v=ui30';
import {playSfx,stopSfx} from './sound.js?v=ui30';
import {portrait,drawStone,boardTheme} from './appearance.js?v=ui30';
import './rules.js?v=ui30';
import './ludo.js?v=ui30';
import {C,sticker,dot,t,chip,ticket,matchHeader,backBtn,laughBtn} from './ui.js?v=ui30';

const colors=['#dc6657','#68adf1','#e5bc62','#62b58a'];
const names={go:'围棋',xiangqi:'象棋',ludo:'飞行棋'};
const track=i=>{let s=Math.floor(i/13),o=i%13;return s===0?[48+o*48,285]:s===1?[672,285+o*48]:s===2?[672-o*48,909]:[48,909-o*48]};
function circle(ctx,x,y,r,fill){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();}
function line(ctx,x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function label(ctx,t,x,y,size=24,color='#352b1f',center=false){ctx.textAlign=center?'center':'left';ctx.font=size+'px Milk,sans-serif';ctx.fillStyle=color;ctx.fillText(t,x,y);ctx.textAlign='left';}
function box(ctx,x,y,w,h,fill,stroke='#dfd2ba',radius=12){ctx.beginPath();ctx.roundRect(x,y,w,h,radius);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=stroke;ctx.stroke();}
function stone(ctx,x,y,side,r){circle(ctx,x+2,y+3,r,'rgba(0,0,0,.18)');circle(ctx,x,y,r,side===1?'#22292d':'#f6eee2');}
export class CollectionView {
 constructor(mode,count,images,online=false,bot=false,opponent=null){
  this.mode=mode;this.bot=bot;this.botDue=0;this.count=mode==='ludo'?count:2;this.images=images;
  this.opponent=opponent;
  this.rules=mode==='ludo'?window.createLudo(count):window.ClassicRules[mode]();
  this.selected=null;this.last=null;this.lastAt=-Infinity;this.lastDice=0;this.diceAt=-Infinity;this.online=online;this.request=null;this.rematchRequest=null;this.rematchWaiting=()=>false;
  this.appearances={};this.loadAppearance=()=>{};this.ownSeat=()=>this.bot?1:this.rules.turn;this.emoteSend=null;this.emotePressed=false;
  this.emotes=new BattleEmotes((seat,start,extended)=>{
   if(this.online&&this.emoteSend)this.emoteSend(start,extended);
   else this.emotes.apply(seat,start,extended);
  },undefined,this.count);
 }
 draw(ctx,now){
  this.updateBot(now);
  matchHeader(ctx,this.images,this.mode,names[this.mode],this.bot?'人机对战':this.online?'联机对战':'同屏对战');
  this.roster(ctx);
  if(this.mode==='go')this.go(ctx,now);
  else if(this.mode==='xiangqi')this.xiangqi(ctx);
  else this.ludo(ctx,now);
  backBtn(ctx,22,1100,178,62);
  if(this.mode==='go'&&!this.rules.winner){sticker(ctx,230,1100,180,62,31,C.mint,{lift:5,edge:C.ink});t(ctx,'停一手',320,1141,24,C.matchaDeep,'center');}
  laughBtn(ctx,this.images,530,this.mode==='ludo'?1016:962,156,68,this.emotePressed);
  const sideName=side=>this.mode==='ludo'?['红方','蓝方','黄方','绿方'][this.slot(side)]:this.mode==='xiangqi'?(side===1?'红方':'黑方'):(side===1?'黑棋':'白棋');
  let status=this.rules.winner
    ? (this.rules.winner===3&&this.mode!=='ludo'?'平局':sideName(this.rules.winner)+'获胜')
    : sideName(this.rules.turn)+'回合';
  if(this.mode==='go'&&this.rules.winner)status+=' · 黑 '+this.rules.scores[0].toFixed(1)+' / 白 '+this.rules.scores[1].toFixed(1);
  else if(this.bot&&!this.rules.winner)status+=this.rules.turn===1?' · 你的回合':' · 电脑思考中';
  else if(this.mode==='xiangqi'&&!this.rules.winner&&this.rules.inCheck(this.rules.turn))status+=' · 将军';
  else if(this.mode==='ludo'&&this.rules.dice&&!this.rules.winner)status+=' · 请选择飞机';
  chip(ctx,status,360,1080,this.rules.winner?C.honey:C.paper,C.ink,19,'center');
  if(this.rules.winner){const w=this.rematchWaiting();ticket(ctx,245,1170,230,60,w?C.paper:C.matcha);t(ctx,w?'等待对手':'再来一局',345,1210,24,w?C.soft:C.milk,'center');}
 }
 roster(ctx){
  for(let i=0;i<this.count;i++){
   const side=i+1,active=this.rules.turn===side&&!this.rules.winner;
   const w=this.mode==='ludo'?672/this.count:672;
   const x=this.mode==='ludo'?24+i*w:24,y=this.mode==='ludo'?123:side===(this.online?this.ownSeat():1)?944:120;
   sticker(ctx,x,y,w-5,112,24,active?C.mint:C.paper,{lift:active?6:4,edge:active?C.matchaDeep:C.ink,lw:active?3.5:2.5});
   const frame=this.emotes.frame(side);
   const own=this.online?this.ownSeat():1;
   const skin=this.appearances[side]?.skin||(side===own?profile.skin:'laugh');
   const opponentImage=this.bot&&side!==1&&!frame&&this.opponent?this.images[this.opponent.image]:null;
   if(opponentImage&&opponentImage.complete&&opponentImage.naturalWidth){
    if(this.mode==='ludo')circle(ctx,x+w-40,y+58,36,colors[this.slot(side)]);
    ctx.drawImage(opponentImage,this.mode==='ludo'?x+w-76:x+8,y+(this.mode==='ludo'?22:6),this.mode==='ludo'?72:100,this.mode==='ludo'?72:100);
   }else if(this.mode==='ludo'&&(skin!=='mascot'||frame)){
    const atlas=this.images[['laugh_red','laugh_blue','laugh_gold','laugh_green'][this.slot(side)]];
    if(atlas.complete&&atlas.naturalWidth)drawFrogFrame(ctx,atlas,frame,x+w-76,y+22,72,72);
   }else portrait(ctx,this.images,frame?'laugh':skin,this.mode==='ludo'?x+w-76:x+8,y+6,this.mode==='ludo'?72:100,this.mode==='ludo'?72:100,frame);
   const tx=this.mode==='ludo'?x+14:x+122;
   const title=this.mode==='ludo'?['红方','蓝方','黄方','绿方'][this.slot(side)]:this.mode==='xiangqi'?(side===1?'红方':'黑方'):(side===1?'黑棋':'白棋');
   t(ctx,title+(this.bot?(side===1?' · 你':this.mode==='ludo'?'':' · '+(this.opponent?.name||'电脑')):this.online&&side===own?' · 你':''),tx+20,y+36,23);
   if(this.bot&&this.mode==='ludo'&&side!==1)t(ctx,this.opponent?.name||'电脑',tx,y+60,16,C.matchaDeep);
   let detail=active?'当前回合':'等待';
   if(this.mode==='go')detail='提子 '+this.rules.captures[i]+(active?' · 请落子':'');
   else if(this.mode==='ludo')detail=this.rules.pieces[i].filter(progress=>progress===57).length+' / 4';
   chip(ctx,detail,tx,y+80,active?C.matcha:C.cream,active?C.milk:C.soft,17);
  }
 }
 board(ctx){const theme=boardTheme(profile.board);sticker(ctx,13,247,694,696,22,theme[4],{lift:7,lw:3});ctx.fillStyle=theme[2];ctx.fillRect(24,258,672,674);ctx.strokeStyle=theme[3];ctx.lineWidth=3;ctx.strokeRect(24,258,672,674);}
 go(ctx,now){
  const ink=boardTheme(profile.board)[5];
  this.board(ctx);ctx.strokeStyle=ink;ctx.lineWidth=1.3;
  for(let i=0;i<19;i++){line(ctx,43+i*35.2,277,43+i*35.2,910.6);line(ctx,43,277+i*35.2,676.6,277+i*35.2);}
  for(const y of [3,9,15])for(const x of [3,9,15])circle(ctx,43+x*35.2,277+y*35.2,3.2,ink);
  this.rules.cells.forEach((side,i)=>{if(side)drawStone(ctx,this.images,43+(i%19)*35.2,277+Math.floor(i/19)*35.2,side,this.appearances[side]?.stone||profile.stone,15.4);});
  if(this.last!==null){
   const x=43+(this.last%19)*35.2,y=277+Math.floor(this.last/19)*35.2;
   ctx.strokeStyle='#d7654c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.stroke();
   const elapsed=now-this.lastAt;
   if(profile.motion&&elapsed>=0&&elapsed<400){const f=elapsed/400;ctx.save();ctx.globalAlpha=1-f;ctx.strokeStyle='#fbd166';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(x,y,17+12*f,0,Math.PI*2);ctx.stroke();ctx.restore();}
  }
 }
 xiangqi(ctx){
  const ink=boardTheme(profile.board)[5];
  this.board(ctx);ctx.strokeStyle=ink;ctx.lineWidth=2;
  for(let y=0;y<10;y++)line(ctx,52,285+y*67,668,285+y*67);
  for(let x=0;x<9;x++){
   line(ctx,52+x*77,285,52+x*77,x===0||x===8?888:553);
   if(x!==0&&x!==8)line(ctx,52+x*77,620,52+x*77,888);
  }
  for(const y of [0,7]){line(ctx,283,285+y*67,437,285+(y+2)*67);line(ctx,437,285+y*67,283,285+(y+2)*67);}
  label(ctx,'楚 河',200,600,30,ink,true);label(ctx,'漢 界',520,600,30,ink,true);
  if(this.selected!==null){
   const flip=this.online&&this.ownSeat()===2;
   for(let i=0;i<90;i++)if(this.rules.canMove(this.selected,i,this.rules.turn)){
    const x=52+(flip?8-i%9:i%9)*77,y=285+(flip?9-Math.floor(i/9):Math.floor(i/9))*67;
    circle(ctx,x,y,6,'#d3a842');
   }
  }
  this.rules.cells.forEach((piece,i)=>{
   if(!piece)return;const flip=this.online&&this.ownSeat()===2;const x=52+(flip?8-i%9:i%9)*77,y=285+(flip?9-Math.floor(i/9):Math.floor(i/9))*67;
   circle(ctx,x+2,y+5,29,'rgba(0,0,0,.28)');circle(ctx,x,y,29,'#e8c892');
   ctx.strokeStyle='#a97b46';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,25,0,Math.PI*2);ctx.stroke();
   label(ctx,this.rules.label(i),x,y+11,31,piece>0?'#b53c32':'#30383f',true);
   if(i===this.selected||i===this.last){ctx.strokeStyle='#b78b2d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,32,0,Math.PI*2);ctx.stroke();}
  });
 }
 slot(side){return this.count===2?(side-1)*2:side-1}
 hangar(slot){return [[192,429],[528,429],[528,765],[192,765]][slot]}
 position(side,token){
  const progress=this.rules.pieces[side-1][token],slot=this.slot(side),[hx,hy]=this.hangar(slot);
  if(progress<0)return [hx+(token%2)*54-27,hy+Math.floor(token/2)*54-27];
  const offset=[(token%2)*15-7,Math.floor(token/2)*15-7];
  if(progress<52){const [x,y]=track((slot*13+progress)%52);return [x+offset[0],y+offset[1]];}
  const [x,y]=track(slot*13),t=(progress-50)/8;return [x+(360-x)*t+offset[0],y+(597-y)*t+offset[1]];
 }
 ludo(ctx,now){
  ctx.fillStyle='#f3e9d0';ctx.fillRect(24,255,672,684);ctx.strokeStyle='#746b56';ctx.lineWidth=4;ctx.strokeRect(24,255,672,684);
  for(let i=0;i<52;i++){const [x,y]=track(i);ctx.fillStyle=colors[i%4];ctx.globalAlpha=.7;ctx.fillRect(x-21,y-21,42,42);ctx.globalAlpha=1;ctx.strokeStyle='#796c58';ctx.lineWidth=1;ctx.strokeRect(x-21,y-21,42,42);}
  for(let side=1;side<=this.count;side++){
   const slot=this.slot(side),[hx,hy]=this.hangar(slot);box(ctx,hx-65,hy-65,130,130,colors[slot],colors[slot],18);
   for(let k=0;k<4;k++){circle(ctx,hx+(k%2)*54-27,hy+Math.floor(k/2)*54-27,21,'rgba(0,0,0,.12)');}
   const [cx,cy]=track(slot*13);
   for(let step=0;step<6;step++){const t=(step+2)/8;circle(ctx,cx+(360-cx)*t,cy+(597-cy)*t,19,colors[slot]);}
   for(let token=0;token<4;token++){
    const [x,y]=this.position(side,token);circle(ctx,x+2,y+3,15,'rgba(0,0,0,.26)');circle(ctx,x,y,15,colors[slot]);
    const skin=this.appearances[side]?.stone||profile.stone;
    const family=skin.startsWith('family_')?this.images[skin]:null;
    if(family&&family.complete&&family.naturalWidth)ctx.drawImage(family,x-13,y-13,26,26);
    else {ctx.fillStyle='#fff1d7';ctx.beginPath();ctx.moveTo(x,y-12);ctx.lineTo(x+10,y+7);ctx.lineTo(x,y+4);ctx.lineTo(x-10,y+7);ctx.fill();}
    const canAct=!this.rules.winner&&side===this.rules.turn&&(!this.online||this.ownSeat()===side)&&(!this.bot||side===1);
    if(canAct&&this.rules.canMove(token)){ctx.strokeStyle='#b78b2d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,19,0,Math.PI*2);ctx.stroke();}
   }
  }
  circle(ctx,360,597,39,'#2c394b');label(ctx,'终点',360,605,23,'#fff8ed',true);
  const elapsed=Math.max(0,now-this.diceAt),animating=profile.motion&&elapsed<700;
  const spin=animating?Math.sin(elapsed*Math.PI/700)*7:0;
  ctx.save();ctx.translate(285,977);ctx.rotate(spin*.08);ctx.scale(1+Math.abs(spin)*.015,1+Math.abs(spin)*.015);
  sticker(ctx,-28,-28,56,56,14,this.rules.dice?C.paper:C.honey,{lift:5,lw:3});
  const n=animating?Math.floor(elapsed*.018)%6+1:this.lastDice;const dots=[];
  if(n%2)dots.push([0,0]);if(n>=2)dots.push([-14,-14],[14,14]);if(n>=4)dots.push([-14,14],[14,-14]);if(n>=6)dots.push([-14,0],[14,0]);
  dots.forEach(([x,y])=>circle(ctx,x,y,4,'#263346'));
  ctx.restore();
  t(ctx,'骰子',330,986,30,C.honeyDeep);t(ctx,'6 起飞 · 同色跳跃',28,1031,20,C.soft);
 }
 click(x,y){
  if(y>=1100&&y<=1162&&x<=200)return 'back';
  if(this.mode==='go'&&y>=1100&&y<=1162&&x>=230&&x<=410){this.submit({type:'pass'});return;}
  if(this.rules.winner&&y>=1170&&y<=1230&&x>=245&&x<=475){
   if(this.online){if(this.rematchRequest)this.rematchRequest();}
   else this.reset();
   return;
  }
  if(this.bot&&this.rules.turn!==1)return;
  if(this.online&&this.rules.turn!==this.ownSeat())return;
  if(this.mode==='go'){
   const col=Math.round((x-43)/35.2),row=Math.round((y-277)/35.2);
   if(col>=0&&col<19&&row>=0&&row<19&&x>=24&&x<=696&&y>=258&&y<=932){const cell=row*19+col;this.submit({type:'place',cell});}
  }else if(this.mode==='xiangqi'){
   const col=Math.round((x-52)/77),row=Math.round((y-285)/67);
   if(col<0||col>8||row<0||row>9||x<24||x>696||y<258||y>932)return;
   const cell=this.online&&this.ownSeat()===2?(9-row)*9+(8-col):row*9+col;
   if(this.rules.side(cell)===this.rules.turn)this.selected=cell===this.selected?null:cell;
   else if(this.selected!==null){this.submit({type:'move',from:this.selected,cell});}
  }else if(this.mode==='ludo'){
   if(!this.rules.dice&&Math.hypot(x-285,y-977)<70){this.submit({type:'roll'});return;}
   for(let k=0;k<4;k++){const [px,py]=this.position(this.rules.turn,k);if(Math.hypot(x-px,y-py)<30&&this.submit({type:'token',token:k}))break;}
  }
 }
 updateBot(now){
  if(!this.bot||this.online||this.rules.winner||this.rules.turn===1){this.botDue=0;return;}
  if(!this.botDue){this.botDue=now+580;return;}
  if(now<this.botDue)return;
  this.botDue=0;
  const action=chooseBotMove(this.mode,this.rules,this.opponent?.level??2);
  if(action){
   if(action.type==='roll')action.roll=1+Math.floor(Math.random()*6);
   this.apply(action);
  }
 }
 reset(){
  this.emotes.clear();
  stopSfx();
  this.botDue=0;
  this.rules=this.mode==='ludo'?window.createLudo(this.count):window.ClassicRules[this.mode]();
  this.selected=null;this.last=null;this.lastAt=-Infinity;this.lastDice=0;this.diceAt=-Infinity;
 }
 setRoster(roster){
  this.appearances=roster;
  for(const value of Object.values(roster))this.loadAppearance(value);
 }
 turn(){return this.rules.turn}
 winner(){return this.rules.winner}
 submit(action){
  if(this.online)return this.request(action);
  if(this.bot&&this.rules.turn!==1)return false;
  if(action.type==='roll')action.roll=1+Math.floor(Math.random()*6);
  return this.apply(action);
 }
 apply(action){
  if(!action||typeof action!=='object')return false;
  let result=false;
  if(this.mode==='go'&&action.type==='place'&&Number.isInteger(action.cell)){
   result=this.rules.act({cell:action.cell});if(result){this.last=action.cell;this.lastAt=performance.now();}
  }else if(this.mode==='go'&&action.type==='pass'){result=this.rules.act({pass:true});if(result)this.last=null;}
  else if(this.mode==='xiangqi'&&action.type==='move'&&Number.isInteger(action.from)&&Number.isInteger(action.cell)){
   result=this.rules.act({from:action.from,cell:action.cell});
   if(result){this.last=action.cell;this.selected=null;}
  }else if(this.mode==='ludo'&&action.type==='roll'&&Number.isInteger(action.roll)){
   result=this.rules.act({roll:action.roll});if(result){this.lastDice=action.roll;this.diceAt=performance.now();}
  }else if(this.mode==='ludo'&&action.type==='token'&&Number.isInteger(action.token)){
   result=this.rules.act({token:action.token});
  }
  if(result){
   playSfx('stone_place');
   if(this.rules.winner){
    const won=this.online?this.rules.winner===this.ownSeat():!this.bot||this.rules.winner===1;
    playSfx(won?'round_win':'round_end');
   }
  }
  return result;
 }
 press(x,y){
  const top=this.mode==='ludo'?1016:962;
  if(x>=530&&x<=686&&y>=top&&y<=top+68){
   this.emotePressed=true;this.emotes.press(this.online?this.ownSeat():this.bot?1:this.turn());
  }
 }
 releaseEmote(){this.emotes.release();this.emotePressed=false;}
 cancelEmote(){this.emotes.cancel();this.emotePressed=false;}
 dispose(){this.emotes.dispose();stopSfx();}
}
