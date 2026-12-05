import {profile,saveProfile,setVolume,resetAudio} from './profile.js?v=ui22';
import {updateAudio,configureSfx} from './sound.js?v=ui22';
import {C,rr,sticker,dot,t,chip,ticket,ghost,paperBg} from './ui.js?v=ui22';
function box(ctx,x,y,w,h,fill,edge='#dfd2ba',r=20){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=1;ctx.stroke();
}
function text(ctx,t,x,y,n=25,color='#352b1f'){
 ctx.fillStyle=color;ctx.font=n+'px Milk,sans-serif';ctx.textAlign='left';ctx.fillText(t,x,y);
}
export class SettingsView {
 constructor(inMatch=false){this.inMatch=inMatch;this.preview=new Audio();this.preview.preload='none';this.preview.src='assets/laugh.mp3';this.lastVolume={master:1,music:.7,sfx:.8};}
 draw(ctx){
  if(this.inMatch)paperBg(ctx);
  t(ctx,this.inMatch?'对局设置':'设置',36,72,42);
  chip(ctx,'即时生效 · 自动保存',36,104,C.mint,C.matchaDeep,17);
  sticker(ctx,24,134,672,430,34,C.paper,{lift:6});
  dot(ctx,66,178,16,C.honey,{lw:2.5});t(ctx,'声音',94,188,30);
  const tints=[C.matcha,C.honeyDeep,C.berry];
  for(const [i,key] of ['master','music','sfx'].entries()){
   const y=218+i*64,v=profile[key];
   t(ctx,['总音量','背景音乐','游戏音效'][i],58,y+32,23);
   rr(ctx,214,y+17,252,16,8);ctx.fillStyle=C.line;ctx.fill();
   if(v>0){rr(ctx,214,y+17,Math.max(16,252*v),16,8);ctx.fillStyle=tints[i];ctx.fill();}
   dot(ctx,214+252*v,y+25,15,C.milk,{lw:3,lift:3});
   t(ctx,Math.round(v*100)+'%',476,y+32,21,C.soft);
   sticker(ctx,562,y,100,46,23,v?C.paper:C.berry,{lift:3,lw:2.5});
   t(ctx,v?'静音':'恢复',612,y+31,19,v?C.ink:C.milk,'center');
  }
  rr(ctx,58,414,604,60,30);ctx.fillStyle=C.cream;ctx.fill();
  t(ctx,'输出设备',84,452,22,C.soft);t(ctx,'跟随系统',636,452,22,C.ink,'right');
  ticket(ctx,58,488,296,58,C.honey);t(ctx,'试听大笑',180,526,23,C.ink,'center');
  ghost(ctx,366,488,296,58,29,C.soft);t(ctx,'恢复默认音量',514,526,22,C.soft,'center');
  sticker(ctx,24,586,672,235,34,C.paper,{lift:6});
  dot(ctx,66,628,16,C.sky,{lw:2.5});t(ctx,'画面与网络',94,638,30);
  t(ctx,'动画与特效',58,694,25);this.toggle(ctx,656,profile.motion,'开启','关闭');
  t(ctx,'联机延迟信息',58,772,25);this.toggle(ctx,734,profile.network,'显示','隐藏');
  rr(ctx,24,836,672,56,28);ctx.fillStyle=C.mint;ctx.fill();
  t(ctx,'制作组',52,872,20,C.matchaDeep);t(ctx,'温理AIGC社团奶娃部',672,872,24,C.matchaDeep,'right');
  if(this.inMatch){sticker(ctx,118,904,484,76,38,C.matcha,{lift:7,edge:C.matchaDeep});t(ctx,'返回对局  ›',360,953,27,C.milk,'center');}
 }
 toggle(ctx,y,on,yes,no){
  t(ctx,on?yes:no,548,y+36,21,on?C.matchaDeep:C.faint,'right');
  sticker(ctx,565,y+7,90,42,21,on?C.matcha:C.line,{lift:0,lw:2.5,edge:on?C.matchaDeep:C.faint});
  dot(ctx,on?633:587,y+28,15,C.milk,{lw:2.5,edge:on?C.matchaDeep:C.faint});
 }
 volumeAt(x,y){
  for(const [i,key] of ['master','music','sfx'].entries()){
   const top=218+i*64;
   if(x>=200&&x<=480&&y>=top&&y<=top+48){setVolume(key,(x-214)/252);updateAudio();return true;}
  }
  return false;
 }
 click(x,y){
  if(this.volumeAt(x,y))return;
  for(const [i,key] of ['master','music','sfx'].entries()){
   const top=218+i*64;
   if(x>=562&&x<=662&&y>=top-2&&y<=top+50){
    if(profile[key]){this.lastVolume[key]=profile[key];setVolume(key,0);}else setVolume(key,this.lastVolume[key]);
    updateAudio();return;
   }
  }
  if(y>=488&&y<=546&&x>=58&&x<=354){
   configureSfx(this.preview);this.preview.currentTime=2.5;this.preview.play().catch(()=>{});
  }else if(y>=488&&y<=546&&x>=366&&x<=662){resetAudio();updateAudio();}
  else if(y>=656&&y<=712&&x>=438){profile.motion=!profile.motion;saveProfile();}
  else if(y>=734&&y<=790&&x>=438){profile.network=!profile.network;saveProfile();}
  else if(this.inMatch&&y>=904&&y<=980&&x>=118&&x<=602)return 'close';
 }
 dispose(){this.preview.pause();}
}
