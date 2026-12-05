import {Wardrobe} from './wardrobe.js?v=ui31';
import {portrait} from './appearance.js?v=ui31';
import {SettingsView} from './settings-view.js?v=ui31';
import {profile,saveProfile} from './profile.js?v=ui31';
import {opponentFor} from './opponents.js?v=ui31';
import {playMusic,unlockAudio,configureSfx} from './sound.js?v=ui31';
import {OnlineMatch} from './online-match.js?v=ui31';
import {CollectionView} from './collection-view.js?v=ui31';
import {GomokuView} from './gomoku-view.js?v=ui31';
import {FrogEmote, drawFrogFrame} from './frog-emote.js?v=ui31';
import {C,sticker,dot,t,ticket,ghost,chip,paperBg} from './ui.js?v=ui31';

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
const colors = ['#f7d58a', '#a9d6c3', '#f3b4a6', '#a9cdec'];
const navImages=[0,1,2].map(i=>{const im=new Image();im.src='assets/nav_'+i+'.svg';return im;});
const D=(x,y,r,c,o)=>dot(ctx,x,y,r,c,o);
const images = {};
const assetProgress={total:0,settled:0,failed:0,highFailed:0};
const allImages=['icon','laugh',...icons,...Array.from({length:17},(_,i)=>'family_'+String(i).padStart(2,'0')),'grain','mascot','laugh_red','laugh_blue','laugh_gold','laugh_green'];
let pendingBasics=0, upgradeQueue=[];
const hqBlobs=new Array(9), hqImages=new Map();
let hqStarted=false, hqCurrent=0;
function loadHQPage(index){
  if(index<0||index>=9||!hqBlobs[index]||hqImages.has(index))return;
  const image=new Image(),url=URL.createObjectURL(hqBlobs[index]);
  hqImages.set(index,image);
  image.onload=()=>{URL.revokeObjectURL(url);for(const key of hqImages.keys())if(key!==0&&key!==hqCurrent&&key!==hqCurrent+1)hqImages.delete(key);};
  image.onerror=()=>{URL.revokeObjectURL(url);hqImages.delete(index);};
  image.src=url;
}
async function preloadHQ(){
  if(hqStarted)return;hqStarted=true;assetProgress.total+=9;
  for(let i=0;i<9;i++){
    try{const r=await fetch('assets/laugh-hd/part-'+String(i).padStart(2,'0')+'.webp');if(!r.ok)throw Error('HTTP '+r.status);hqBlobs[i]=await r.blob();if(i===0||i===hqCurrent||i===hqCurrent+1)loadHQPage(i);}
    catch(_){assetProgress.highFailed++;}
    assetProgress.settled++;
  }
}
function drawHQFrog(ctx,frame,x,y,w,h){
  const page=Math.floor(frame/16),cell=frame%16;hqCurrent=page;loadHQPage(page);loadHQPage(page+1);
  const im=hqImages.get(page);if(!im||!im.complete||!im.naturalWidth)return false;
  ctx.drawImage(im,(cell%4)*512,Math.floor(cell/4)*512,512,512,x,y,w,h);return true;
}
function flushUpgrades(){
  if(pendingBasics)return;
  if(!hqStarted)setTimeout(preloadHQ,500);
  const jobs=upgradeQueue;upgradeQueue=[];
  for(const job of jobs){
    const high=new Image();
    high.onload=()=>{images[job.name]=high;assetProgress.settled++;};
    high.onerror=()=>{if(job.previewFailed())assetProgress.failed++;else assetProgress.highFailed++;assetProgress.settled++;};
    high.src=job.highPath;
  }
}
function loadImage(name){
  const image=images[name];
  if(image.getAttribute('src'))return;
  const path=name==='grain'?'board_grain':name==='mascot'?'club_mascot':name;
  const highPath='assets/'+path+(icons.includes(name)||['icon','grain','mascot'].includes(name)?'.png':'.webp');
  if(icons.includes(name)){
    assetProgress.total++;pendingBasics++;
    const done=()=>{assetProgress.settled++;pendingBasics--;if(!pendingBasics)setTimeout(flushUpgrades,0);};
    image.onload=done;
    image.onerror=()=>{assetProgress.failed++;done();};
    image.src=highPath;return;
  }
  assetProgress.total+=2;pendingBasics++;
  let failed=false;
  upgradeQueue.push({name,highPath,previewFailed:()=>failed});
  const done=()=>{assetProgress.settled++;pendingBasics--;if(!pendingBasics)setTimeout(flushUpgrades,0);};
  image.onload=done;
  image.onerror=()=>{failed=true;done();};
  image.src='assets/preview/'+path+'.webp';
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
function image(name,x,y,w,h){const im=images[name];if(!im)return;if(im.complete&&im.naturalWidth)ctx.drawImage(im,x,y,w,h);}
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function scheduleNextFrame(){
  drawAssetProgress();
  const loading=document.querySelector('#loading');
  if(loading)loading.hidden=true;
  requestAnimationFrame(draw);
}
function drawAssetProgress(){
  if(!assetProgress.total)return;
  const pending=assetProgress.settled<assetProgress.total;
  const progress=assetProgress.settled/assetProgress.total;
  ctx.save();
  if(pending){ctx.fillStyle=C.line;ctx.fillRect(0,0,720,8);ctx.fillStyle=C.matcha;ctx.fillRect(0,0,720*progress,8);}
  ctx.font='17px Milk, sans-serif';ctx.textAlign='right';ctx.fillStyle='#527363';
  const status=pending?'图片及高清素材加载中 '+assetProgress.settled+'/'+assetProgress.total:assetProgress.failed?'部分图片加载失败，刷新重试':assetProgress.highFailed?'高清素材未加载，已保留预览':'图片已加载 · 其他资源按需加载';
  ctx.fillText(status,706,25);
  ctx.restore();
}
function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  }
  scale=Math.min(w/720,h/1280);ox=(w-720*scale)/2;oy=(h-1280*scale)/2;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=C.cream;ctx.fillRect(0,0,w,h);
  ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*ox,dpr*oy);
  playMusic(match&&(!network||network.started)?'battle':'menu');
  if(matchSettings&&(!network||network.started)){matchSettings.draw(ctx);scheduleNextFrame();return;}
  if(network&&!network.started){
    paperBg(ctx);header();
    const now=performance.now();
    D(360,380,150,'#fbe3a8');D(360,380,112,C.paper,{lw:3});
    if(network.failed){D(360,380,62,C.berry,{lw:3});text('!',360,408,80,C.milk,'center');}
    else{
      image('family_01',290,304,140,140);
      for(let i=0;i<3;i++){const a=(profile.motion?now/700:0)+i*Math.PI*2/3;D(360+Math.cos(a)*150,380+Math.sin(a)*150,14,[C.honey,C.matcha,C.berry][i],{lw:2.5});}
    }
    sticker(ctx,70,590,580,110,36,C.paper,{lift:6});
    text(network.message,360,656,28,C.ink,'center');
    chip(ctx,names[mode]+' · '+(mode===3?count:2)+' 人',360,760,C.mint,C.matchaDeep,20,'center');
    text('双方需连接同一 Wi-Fi，且允许设备互访',360,830,21,C.soft,'center');
    text('匹配服务需要互联网连接',360,866,21,C.soft,'center');
    sticker(ctx,250,1010,220,64,32,C.paper,{lift:6});text('‹  返回大厅',360,1052,25,C.ink,'center');
    scheduleNextFrame();return;
  }
  if(match){
    match.draw(ctx,performance.now());
    if(network&&network.started&&profile.network)chip(ctx,network.latencyText(),540,54,'rgba(98,162,116,.18)',C.matchaDeep,16,'right');
    scheduleNextFrame();
    return;
  }
  paperBg(ctx);header();
  if(page===1)drawBattle();
  else if(page===2){ctx.save();ctx.translate(0,152);settings.draw(ctx);ctx.restore();}
  else {
    if(!images.family_04.getAttribute('src'))for(let i=4;i<17;i++)loadImage('family_'+String(i).padStart(2,'0'));
    loadImage('mascot');ctx.save();ctx.translate(0,152);wardrobe.draw(ctx);ctx.restore();
  }
  drawDock();
  scheduleNextFrame();
}
function header(){
  D(66,70,42,C.honey,{lift:5,lw:3});image('icon',34,38,64,64);
  text('奶棋',124,82,44);text('奶娃棋社',126,110,17,C.soft);
  sticker(ctx,548,46,144,50,25,C.paper,{lift:4});
  D(574,71,15,C.honey,{lw:2.5});text('¥',574,78,17,C.ink,'center');
  text('金币 ∞',676,80,22,'#8c5f2f','right');
}
function drawDock(){
  sticker(ctx,16,1168,688,96,48,C.paper,{lift:7});
  const labels=['商店','对战','设置'],tint=[C.berry,C.matcha,C.skyDeep];
  for(let i=0;i<3;i++){
    const x=20+i*227,cx=x+109,on=i===page,nav=navImages[i];
    if(on)sticker(ctx,x+14,1180,190,72,36,tint[i],{lift:0,lw:3});
    if(nav.complete&&nav.naturalWidth){ctx.save();if(!on)ctx.globalAlpha=.5;ctx.drawImage(nav,cx-62,1198,36,36);ctx.restore();}
    text(labels[i],cx+16,1226,26,on?C.milk:C.soft,'center');
  }
}
function drawBattle(){
  const now=performance.now(),bob=profile.motion?Math.sin(now/625)*3:0,spin=profile.motion?now/6000:0;
  // 主视觉：太阳 + 奶蛙（长按区 316–640 × 149–473）
  D(478,318,160,'#fde7b0');D(478,318,126,C.honey,{lw:3});
  ctx.save();ctx.strokeStyle='rgba(217,153,47,.55)';ctx.lineWidth=6;ctx.lineCap='round';
  for(let i=0;i<12;i++){const a=i*Math.PI/6+spin;ctx.beginPath();ctx.moveTo(478+Math.cos(a)*170,318+Math.sin(a)*170);ctx.lineTo(478+Math.cos(a)*186,318+Math.sin(a)*186);ctx.stroke();}
  ctx.restore();
  const atlas=images.laugh;
  const frogFrame=frog.frame();
  const displayFrame=profile.motion?frogFrame:(frogFrame?24:0);
  if(!drawHQFrog(ctx,displayFrame,316,149+bob,324,324)&&atlas.complete&&atlas.naturalWidth)drawFrogFrame(ctx,atlas,displayFrame,316,149+bob,324,324);
  text('来下棋吧！',36,226,48);
  text('奶蛙今天也很开心',38,266,21,C.soft);
  // 气泡提示，尾巴指向奶蛙
  sticker(ctx,36,298,252,72,24,C.paper,{lift:4});
  ctx.fillStyle=C.paper;ctx.strokeStyle=C.ink;ctx.lineWidth=3;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(286,318);ctx.lineTo(314,330);ctx.lineTo(286,344);ctx.fill();ctx.stroke();
  ctx.fillRect(282,320,6,22);
  text('长按奶蛙 3 秒',58,330,21);text('笑到最后有彩蛋',58,356,17,C.soft);
  ticket(ctx,44,406,254,56,C.honey);text('奶娃跳一跳',148,443,23,C.ink,'center');text('›',268,445,28,C.ink,'center');
  // 棋种选择（574–716）
  text('今天玩什么',30,546,32);chip(ctx,'已选 · '+names[mode],692,534,C.mint,C.matchaDeep,19,'right');
  for(let i=0;i<4;i++){
    const x=28+i*168,on=i===mode,y=on?574:580;
    sticker(ctx,x,y,156,134,34,on?colors[i]:C.paper,{lift:on?6:0,lw:on?3:2,edge:on?C.ink:C.line});
    D(x+78,y+54,40,on?'rgba(255,255,255,.6)':colors[i]);
    image(icons[i],x+46,y+22,64,64);
    text(names[i],x+78,y+118,23,on?C.ink:C.soft,'center');
    if(on){D(x+144,y+10,15,C.matcha,{lw:3});ctx.strokeStyle=C.milk;ctx.lineWidth=3.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+137,y+10);ctx.lineTo(x+142,y+15);ctx.lineTo(x+151,y+5);ctx.stroke();ctx.lineCap='butt';}
  }
  if(mode===3)for(const name of ['laugh_red','laugh_blue','laugh_gold','laugh_green'])loadImage(name);
  text(details[mode],30,756,21,C.soft);
  if(mode===3){
    sticker(ctx,550,724,142,48,24,C.paper,{lift:0,lw:2,edge:C.line});
    for(let n=2;n<=4;n++){const cx=550+(n-2)*47.3+23.6;if(n===count)D(cx,748,20,C.berry,{lw:2.5});text(String(n),cx,756,21,n===count?C.milk:C.soft,'center');}
    text('人数',538,756,19,C.soft,'right');
  }
  // 快速对战（787–923）
  sticker(ctx,28,787,664,126,40,C.matcha,{lift:8,shadow:C.matchaDeep,edge:C.matchaDeep});
  ctx.save();ctx.beginPath();ctx.roundRect(28,787,664,126,40);ctx.clip();
  D(110,880,96,'rgba(255,255,255,.16)');D(560,770,80,'rgba(255,255,255,.1)');ctx.restore();
  image('family_01',36,772,150,148);
  text('快速对战',204,846,38,C.milk);text('自动寻找附近的棋手',206,884,19,'#e4f3dc');
  D(626,850,40,C.honey,{lift:5,lw:3});ctx.fillStyle=C.ink;ctx.beginPath();ctx.moveTo(615,831);ctx.lineTo(615,869);ctx.lineTo(645,850);ctx.closePath();ctx.fill();
  // 人机练习：高圆角块（x<260，942–1140）
  sticker(ctx,28,944,232,190,48,'#fde3a6',{lift:6});
  D(144,1012,56,C.paper);image('family_02',88,958,112,112);
  text('人机练习',144,1098,28,C.ink,'center');text('和电脑过招',144,1123,16,C.soft,'center');
  // 本地对战：横条（942–1033）
  sticker(ctx,285,944,407,86,26,C.mint,{lift:6});
  image('family_00',294,950,72,72);image('family_03',340,952,72,72);
  text('本地 '+(mode===3?count:2)+' 人',428,994,28,C.matchaDeep);text('同屏轮流下',430,1018,16,C.soft);
  D(656,987,20,C.paper,{lw:2.5});text('›',657,997,28,C.matchaDeep,'center');
  // 邀请好友：虚线幽灵按钮（1049–1130）
  ghost(ctx,285,1056,407,72,36);
  ctx.strokeStyle=C.matchaDeep;ctx.lineWidth=4;ctx.lineCap='round';
  ctx.beginPath();ctx.roundRect(318,1083,24,16,8);ctx.stroke();ctx.beginPath();ctx.roundRect(334,1083,24,16,8);ctx.stroke();ctx.lineCap='butt';
  text('邀请好友',376,1101,26,C.matchaDeep);text('房间码 ›',672,1100,18,C.soft,'right');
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
    else if(page===1&&mode===3&&p.x>=550&&p.y>=723&&p.y<=773)count=Math.max(2,Math.min(4,2+Math.floor((p.x-550)/47.3)));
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
