import {profile,saveProfile,setVolume,resetAudio} from './profile.js?v=profile15';
import {updateAudio,configureSfx} from './sound.js?v=profile15';
function box(ctx,x,y,w,h,fill,edge='#dfd2ba',r=20){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=1;ctx.stroke();
}
function text(ctx,t,x,y,n=25,color='#352b1f'){
 ctx.fillStyle=color;ctx.font=n+'px Milk,sans-serif';ctx.textAlign='left';ctx.fillText(t,x,y);
}
export class SettingsView {
 constructor(inMatch=false){this.inMatch=inMatch;this.preview=new Audio('assets/laugh.mp3');this.lastVolume={master:1,music:.7,sfx:.8};}
 draw(ctx){
  ctx.fillStyle='#fff8ed';ctx.fillRect(0,0,720,1280);
  text(ctx,this.inMatch?'对局设置':'设置',36,72,42);
  text(ctx,'即时生效 · 自动保存',36,115,20,'#766044');
  box(ctx,24,134,672,430,'#fffdf5');text(ctx,'声音',58,186,30);
  for(const [i,key] of ['master','music','sfx'].entries()){
   const y=218+i*64,v=profile[key];
   text(ctx,['总音量','背景音乐','游戏音效'][i],58,y+30,23);
   box(ctx,214,y+19,252,12,'#e8dcc0','#c9bfa7',6);
   if(v>0)box(ctx,214,y+19,252*v,12,'#527363','#527363',6);
   ctx.beginPath();ctx.arc(214+252*v,y+25,14,0,Math.PI*2);ctx.fillStyle='#527363';ctx.fill();
   text(ctx,Math.round(v*100)+'%',476,y+30,22);
   box(ctx,562,y-2,100,52,'#fff7df');text(ctx,v?'静音':'恢复',582,y+30,19);
  }
  box(ctx,58,414,604,60,'#fffdf6');text(ctx,'输出设备 · 跟随系统',76,452,23);
  box(ctx,58,488,296,58,'#f5dfaa');text(ctx,'试听大笑',140,525,23);
  box(ctx,366,488,296,58,'#fffdf6');text(ctx,'恢复默认音量',420,525,23);
  box(ctx,24,586,672,235,'#fffdf5');text(ctx,'画面与网络',58,636,30);
  text(ctx,'动画与特效',58,694,25);this.toggle(ctx,656,profile.motion,'开启','关闭');
  text(ctx,'联机延迟信息',58,772,25);this.toggle(ctx,734,profile.network,'显示','隐藏');
  box(ctx,24,826,672,72,'#fffdf5');text(ctx,'制作组',58,872,22,'#766044');text(ctx,'温理AIGC社团奶娃部',210,872,26);
  if(this.inMatch){box(ctx,118,904,484,76,'#427c65','#527363');text(ctx,'返回对局',311,954,25,'#fff9ea');}
 }
 toggle(ctx,y,on,yes,no){
  text(ctx,on?yes:no,448,y+36,22);
  box(ctx,565,y+7,90,42,on?'#527363':'#d9d2c7',on?'#527363':'#d9d2c7',21);
  ctx.beginPath();ctx.arc(on?633:587,y+28,16,0,Math.PI*2);ctx.fillStyle='#fffdf6';ctx.fill();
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
