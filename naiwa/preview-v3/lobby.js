import {Wardrobe} from './wardrobe.js?v=bots21';
import {portrait} from './appearance.js?v=bots21';
import {SettingsView} from './settings-view.js?v=bots21';
import {profile,saveProfile} from './profile.js?v=bots21';
import {opponentFor} from './opponents.js?v=bots21';
import {playMusic,unlockAudio,configureSfx} from './sound.js?v=bots21';
import {OnlineMatch} from './online-match.js?v=bots21';
import {CollectionView} from './collection-view.js?v=bots21';
import {GomokuView} from './gomoku-view.js?v=bots21';
import {FrogEmote, drawFrogFrame} from './frog-emote.js?v=bots21';

const canvas = document.querySelector('#lobby');
const ctx = canvas.getContext('2d');
if(!CanvasRenderingContext2D.prototype.roundRect){
  CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){
    const radius=Math.max(0,Math.min(Number(r)||0,Math.abs(w)/2,Math.abs(h)/2));
    this.moveTo(x+radius,y);this.lineTo(x+w-radius,y);this.quadraticCurveTo(x+w,y,x+w,y+radius);
    this.lineTo(x+w,y+h-radius);this.quadraticCurveTo(x+w,y+h,x+w-radius,y+h);
    this.lineTo(x+radius,y+h);this.quadraticCurveTo(x,y+h,x,y+h-radius);
    this.lineTo(x,y+radius);this.quadraticCurveTo(x,y,x+radius,y);
    this.closePath();return this;
  };
}
const audio = new Audio();
audio.preload='none';audio.src='assets/laugh.mp3';
const frog = new FrogEmote(audio);
const settings = new SettingsView(false);
let matchSettings = null;
const names = ['五子棋', '围棋', '象棋', '飞行棋'];
const details = ['连成五子即获胜', '围地 · 提子 · 数子计分', '楚河汉界 · 将帅对弈', '骰子竞速 · 二至四人'];
const icons = ['gomoku', 'go', 'xiangqi', 'ludo'];
const colors = ['#f1d5a0', '#b2cec6', '#e7bcb0', '#c2d4e8'];
const images = {};
const assetProgress={total:0,settled:0,failed:0};
const allImages=['icon','laugh',...icons,...Array.from({length:17},(_,i)=>'family_'+String(i).padStart(2,'0')),'grain','mascot','laugh_red','laugh_blue','laugh_gold','laugh_green'];
function loadImage(name){
  const image=images[name];
  if(image.getAttribute('src'))return;
  const path=name==='grain'?'board_grain':name==='mascot'?'club_mascot':name;
  assetProgress.total++;
  image.addEventListener('load',()=>{assetProgress.settled++;},{once:true});
  image.addEventListener('error',()=>{assetProgress.settled++;assetProgress.failed++;},{once:true});
  image.src='assets/'+path+(icons.includes(name)||['icon','grain','mascot'].includes(name)?'.png':'.webp');
}
for(const name of allImages)images[name]=new Image();
for(const name of ['icon','laugh',...icons,'family_00','family_01','family_02','family_03'])loadImage(name);
if(profile.skin==='mascot')loadImage('mascot');
if(profile.stone.startsWith('family_')&&images[profile.stone])loadImage(profile.stone);
const wardrobe = new Wardrobe(images);
let mode = 0, count = 4, page = 1, scale = 1, ox = 0, oy = 0, down = null, match = null, network = null;
function box(x,y,w,h,color,r=16,stroke=null){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
}
function text(value,x,y,size,color='#352b1f',align='left'){
  ctx.font=size+'px Milk, sans-serif';ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(value,x,y);
}
function image(name,x,y,w,h){const im=images[name];if(im.complete&&im.naturalWidth)ctx.drawImage(im,x,y,w,h);}
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function scheduleNextFrame(){
  drawAssetProgress();
  const loading=document.querySelector('#loading');
  if(loading)loading.hidden=true;
  requestAnimationFrame(draw);
}
function drawAssetProgress(){
  if(!assetProgress.total||assetProgress.settled>=assetProgress.total)return;
  const progress=assetProgress.settled/assetProgress.total;
  ctx.save();
  ctx.fillStyle='#e8dcc0';ctx.fillRect(0,0,720,9);
  ctx.fillStyle='#527363';ctx.fillRect(0,0,720*progress,9);
  ctx.fillStyle='#fff8ed';ctx.fillRect(390,10,330,37);
  ctx.font='19px Milk, sans-serif';ctx.textAlign='right';ctx.fillStyle='#527363';
  ctx.fillText('图片资源加载中 '+assetProgress.settled+'/'+assetProgress.total,706,36);
  ctx.restore();
}
function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  }
  scale=Math.min(w/720,h/1280);ox=(w-720*scale)/2;oy=(h-1280*scale)/2;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#fff8ed';ctx.fillRect(0,0,w,h);
  ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*ox,dpr*oy);
  playMusic(match&&(!network||network.started)?'battle':'menu');
  if(matchSettings&&(!network||network.started)){matchSettings.draw(ctx);scheduleNextFrame();return;}
  if(network&&!network.started){
    image('icon',28,34,76,76);text('奶棋',122,85,42);
    circle(360,342,132,'#e4ebdc');circle(360,342,92,'#fff9e7');
    if(network.failed){
      text('!',360,380,92,'#b96b48','center');
    }else{
      const phase=performance.now()/500;
      ctx.strokeStyle='#527363';ctx.lineWidth=7;ctx.beginPath();ctx.arc(360,342,75,phase,phase+Math.PI*1.35);ctx.stroke();
    }
    text(network.message,360,650,28,'#352b1f','center');
    text('双方需连接同一 Wi-Fi，且允许设备互访',360,810,22,'#766044','center');
    text('匹配服务需要互联网连接',360,850,22,'#766044','center');
    box(250,1010,220,68,'#fff1d1',14,'#d4b475');text('返回大厅',360,1055,26,'#352b1f','center');
    scheduleNextFrame();return;
  }
  if(match){
    match.draw(ctx,performance.now());
    if(network&&network.started&&profile.network)text(network.latencyText(),520,63,19,'#527363','right');
    scheduleNextFrame();
    return;
  }
  image('icon',28,34,76,76);text('奶棋',122,85,42);text('金币 ∞',690,84,22,'#8c5f2f','right');
  if(page===1)drawBattle();
  else if(page===2){ctx.save();ctx.translate(0,152);settings.draw(ctx);ctx.restore();}
  else {
    if(!images.family_04.getAttribute('src'))for(let i=4;i<17;i++)loadImage('family_'+String(i).padStart(2,'0'));
    loadImage('mascot');ctx.save();ctx.translate(0,152);wardrobe.draw(ctx);ctx.restore();
  }
  for(let i=0;i<3;i++){
    const x=20+i*227;box(x,1172,218,84,i===page?'#edd7a8':'#fff8ed',18);
    text(['商店','对战','设置'][i],x+109,1225,26,'#352b1f','center');
  }
  scheduleNextFrame();
}
function drawBattle(){
  ctx.save();ctx.translate(24,160);
  circle(454,160,156,'#f9dd98');circle(454,160,125,'#f3c569');
  const atlas=images.laugh;
  if(atlas.complete&&atlas.naturalWidth)drawFrogFrame(ctx,atlas,frog.frame(),292,-11+(profile.motion?Math.sin(performance.now()/625)*3:0),324,324);
  text('来下棋吧！',20,79,45);text('奶蛙今天也很开心',22,123,22,'#766044');
  box(20,170,254,54,'#fff5d9',18,'#d6af68');text('长按 3 秒，笑到最后',36,204,20);
  box(20,246,254,56,'#f4c85b',18,'#bb8e42');text('奶娃跳一跳  ›',147,282,23,'#352b1f','center');
  ctx.restore();
  text('今天玩什么',28,548,34);text('已选 · '+names[mode],537,548,22,'#766044','center');
  for(let i=0;i<4;i++){
    const x=28+i*168;circle(x+80,160+414+61,55,colors[i]);
    image(icons[i],x+45,160+414+26,70,70);
    if(i===mode){ctx.strokeStyle='#ad7432';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x+80,635,57,0,Math.PI*2);ctx.stroke();circle(x+127,594,13,'#4f7861');text('✓',x+127,601,21,'#fffdf0','center');}
    text(names[i],x+80,714,23,'#352b1f','center');
  }
  if(mode===3)for(const name of ['laugh_red','laugh_blue','laugh_gold','laugh_green'])loadImage(name);
  text(details[mode],28,755,21,'#766044');
  if(mode===3){box(550,723,142,50,'#fff0c9',20);text(count+' 人',621,756,24,'#352b1f','center');}
  box(28,795,664,128,'#245b4c',30);box(28,787,664,126,'#427c65',30,'#a1bf91');
  image('family_01',40,773,147,145);text('快速对战',198,841,37,'#fff8e5');text('寻找附近的棋手',200,881,20,'#f3dfb0');
  circle(633,850,43,'#e4be62');ctx.fillStyle='#315a45';ctx.beginPath();ctx.moveTo(621,830);ctx.lineTo(621,870);ctx.lineTo(652,850);ctx.fill();
  circle(145,1018,68,'#f4d591');image('family_02',84,956,122,122);text('人机练习',83,1121,30);
  box(285,942,407,91,'#e6eed7',14);image('family_00',292,947,76,76);image('family_03',336,949,76,76);text('本地 '+(mode===3?count:2)+' 人',431,998,29,'#365345');text('›',670,1000,38,'#527363');
  text('邀请好友   ›',330,1100,26,'#527363');
}
function beginOnline(room=null){
  frog.stop();
  loadImage('grain');
  const gameMode=icons[mode],players=mode===3?count:2;
  match=mode===0?new GomokuView(images,false,true):new CollectionView(gameMode,players,images,true);
  match.emotes.unlock();
  match.loadAppearance=value=>{
    if(value.skin==='mascot')loadImage('mascot');
    if(value.stone.startsWith('family_')&&images[value.stone])loadImage(value.stone);
  };
  network=new OnlineMatch(gameMode,players,match,()=>{},room);
  match.request=action=>network.request(action);
  match.rematchRequest=()=>network.rematch();
  match.rematchWaiting=()=>network.rematchRequested;
  match.emoteSend=(start,extended)=>network.emote(start,extended);
  match.ownSeat=()=>network.seat;
}
const roomDialog=document.querySelector('#room-dialog');
const roomCode=document.querySelector('#room-code');
const roomError=document.querySelector('#room-error');
document.querySelector('#cancel-room').onclick=()=>{roomDialog.hidden=true;};
document.querySelector('#create-room').onclick=()=>{
  const bytes=new Uint32Array(1);crypto.getRandomValues(bytes);
  const code=String(bytes[0]%1000000).padStart(6,'0');
  roomDialog.hidden=true;beginOnline({create:true,code});
};
document.querySelector('#join-room').onclick=()=>{
  const code=roomCode.value.trim();
  if(!/^\d{6}$/.test(code)){roomError.textContent='请输入 6 位数字房间码';return;}
  roomDialog.hidden=true;beginOnline({create:false,code});
};
function openRoom(){
  roomError.textContent='';roomCode.value='';
  document.querySelector('#room-mode').textContent=names[mode]+' · '+(mode===3?count:2)+' 人';
  roomDialog.hidden=false;
}
const botDialog=document.querySelector('#bot-dialog');
function closeBotDialog(){botDialog.hidden=true;canvas.focus();}
document.querySelector('#cancel-bot').onclick=closeBotDialog;
botDialog.querySelectorAll('[data-bot]').forEach(button=>button.onclick=()=>{
  const opponent=opponentFor(button.dataset.bot);
  profile.opponent=opponent.id;saveProfile();
  botDialog.hidden=true;frog.stop();loadImage('grain');loadImage(opponent.image);
  match=mode===0?new GomokuView(images,true,false,opponent):new CollectionView(icons[mode],count,images,false,true,opponent);
  match.emotes.unlock();
});
function openBotDialog(){
  document.querySelector('#bot-mode').textContent=names[mode]+' · 对手由易到难';
  botDialog.hidden=false;
  botDialog.querySelector('[data-bot="'+profile.opponent+'"]').focus();
}
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!botDialog.hidden)closeBotDialog();});
function point(event){const rect=canvas.getBoundingClientRect();return {x:(event.clientX-rect.left-ox)/scale,y:(event.clientY-rect.top-oy)/scale};}
canvas.addEventListener('pointerdown',e=>{
  unlockAudio();configureSfx(audio);
  match?.emotes.unlock();
  const p=point(e);down={...p,id:e.pointerId,hero:!match&&page===1&&p.x>=316&&p.x<=640&&p.y>=149&&p.y<=473};
  canvas.setPointerCapture(e.pointerId);
  if(down.hero)frog.press();
  if(match&&!matchSettings&&(!network||network.started))match.press?.(p.x,p.y);
  if(matchSettings)matchSettings.volumeAt(p.x,p.y);
  else if(!match&&page===2)settings.volumeAt(p.x,p.y-152);
});
canvas.addEventListener('pointermove',e=>{
  if(!down||down.id!==e.pointerId)return;
  const p=point(e);
  if(matchSettings)matchSettings.volumeAt(p.x,p.y);
  else if(!match&&page===2)settings.volumeAt(p.x,p.y-152);
});
canvas.addEventListener('pointerup',e=>{
  if(!down||down.id!==e.pointerId)return;
  const p=point(e),dx=p.x-down.x,dy=p.y-down.y;
  if(network&&!network.started){
    if(p.y>=1010&&p.y<=1078){network.close();network=null;match.dispose();match=null;if(matchSettings){matchSettings.dispose();matchSettings=null;}}
    down=null;return;
  }
  if(matchSettings){
    if(Math.hypot(dx,dy)<20&&matchSettings.click(p.x,p.y)==='close'){matchSettings.dispose();matchSettings=null;}
    down=null;return;
  }
  if(match){
    if(match.emotePressed){
      if(Math.hypot(dx,dy)<20)match.releaseEmote();else match.cancelEmote();
      down=null;return;
    }
    if(Math.hypot(dx,dy)<20&&p.x>=550&&p.x<=695&&p.y>=20&&p.y<=85){matchSettings=new SettingsView(true);down=null;return;}
    if(Math.hypot(dx,dy)<20 && match.click(p.x,p.y)==='back'){match.dispose();match=null;if(network){network.close();network=null;}}
    down=null;return;
  }
  if(down.hero){if(Math.hypot(dx,dy)<20)frog.release();else frog.cancel();}
  if(Math.abs(dx)>90&&Math.abs(dx)>Math.abs(dy)){page=Math.max(0,Math.min(2,page+(dx<0?1:-1)));frog.stop();}
  else if(Math.hypot(dx,dy)<20){
    if(page===2&&p.y<1172)settings.click(p.x,p.y-152);
    else if(page===0&&p.y<1172)wardrobe.click(p.x,p.y-152);
    else if(p.y>=1172)page=Math.max(0,Math.min(2,Math.floor((p.x-20)/227)));
    else if(page===1&&p.y>=574&&p.y<=716)mode=Math.max(0,Math.min(3,Math.floor((p.x-28)/168)));
    else if(page===1&&mode===3&&p.x>=550&&p.y>=723&&p.y<=773)count=count===4?2:count+1;
    else if(page===1&&p.x<298&&p.y>=406&&p.y<=462)location.href='../';
    else if(page===1&&p.x>=28&&p.x<=692&&p.y>=787&&p.y<=923)beginOnline();
    else if(page===1&&p.x>=285&&p.x<=692&&p.y>=1049&&p.y<=1130)openRoom();
    else if(page===1&&p.x<260&&p.y>=942&&p.y<=1140){
      openBotDialog();
    }
    else if(page===1&&p.x>=285&&p.y>=942&&p.y<=1033){
      frog.stop();
      loadImage('grain');
      match=mode===0?new GomokuView(images,false):new CollectionView(icons[mode],count,images);
      match.emotes.unlock();
    }
  }
  down=null;
});
canvas.addEventListener('pointercancel',()=>{frog.cancel();match?.cancelEmote();down=null;});
draw();


window.addEventListener('pagehide',()=>{
  if(network&&!network.closed)network.fail('页面已离开，对局结束，请重新匹配');
});
