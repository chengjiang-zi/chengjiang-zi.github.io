import {profile,saveProfile} from './profile.js?v=ui31';
import {skinNames,stoneNames,familyNames,themes,portrait,drawStone,boardTheme} from './appearance.js?v=ui31';
import {playMusic} from './sound.js?v=ui31';
import {C,rr,sticker,dot,t,chip,ghost,ticket} from './ui.js?v=ui31';
function pick(ctx,x,y,w,h,on,fill=C.honey,r=18){
 if(on)sticker(ctx,x,y-4,w,h,r,fill,{lift:4});
 else sticker(ctx,x,y,w,h,r,C.paper,{lift:0,edge:C.line,lw:2});
}
export class Wardrobe {
 constructor(images){this.images=images;this.family=false;}
 draw(ctx){
  if(this.family){this.drawFamily(ctx);return;}
  t(ctx,'衣柜',28,62,44);chip(ctx,'所有外观免费解锁',510,49,C.mint,C.matchaDeep,19,'center');
  dot(ctx,147,198,104,C.honey,{lift:6,lw:3});
  portrait(ctx,this.images,profile.skin,48,96,198,198);
  const theme=boardTheme(profile.board);
  sticker(ctx,308,121,350,150,16,'#f5e1b5',{lift:6});
  ctx.strokeStyle=theme[5];ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(408,139);ctx.lineTo(408,251);ctx.moveTo(568,139);ctx.lineTo(568,251);ctx.moveTo(336,194);ctx.lineTo(630,194);ctx.stroke();
  drawStone(ctx,this.images,408,194,1,profile.stone,43);drawStone(ctx,this.images,568,194,2,profile.stone,43);
  chip(ctx,'当前棋手',147,320,C.paper,C.soft,18,'center');chip(ctx,'棋子预览',405,309,C.paper,C.soft,18,'center');
  t(ctx,'棋手',28,378,31);
  Object.entries(skinNames).forEach(([id,name],i)=>{
   const x=28+i*134,on=id===profile.skin,oy=on?-4:0;
   pick(ctx,x,397,128,166,on);
   portrait(ctx,this.images,id,x+7,405+oy,114,112);
   t(ctx,name,x+64,548+oy,17,C.ink,'center');
  });
  t(ctx,'棋子',28,620,31);ghost(ctx,374,580,318,52,26);t(ctx,'奶氏家族 ›',533,614,22,C.matchaDeep,'center');
  Object.entries(stoneNames).forEach(([id,name],i)=>{
   const x=28+(i%4)*168,y=642+Math.floor(i/4)*65,on=id===profile.stone,oy=on?-4:0;
   pick(ctx,x,y,160,58,on,C.honey,22);
   drawStone(ctx,this.images,x+25,y+29+oy,1,id,20);t(ctx,name,x+54,y+37+oy,22);
  });
  sticker(ctx,28,781,664,58,20,C.paper,{lift:0,edge:C.line,lw:2});t(ctx,'棋盘 · '+theme[1],48,818,23);t(ctx,'切换 ›',672,818,20,C.soft,'right');
  t(ctx,'音乐',28,879,26);
  ticket(ctx,382,845,310,48,profile.musicRandom?C.matcha:C.paper,{lift:4});t(ctx,'随机音乐：'+(profile.musicRandom?'开启':'关闭'),522,878,21,profile.musicRandom?C.milk:C.ink,'center');
  sticker(ctx,28,904,326,65,20,C.paper,{lift:0,edge:C.line,lw:2});sticker(ctx,366,904,326,65,20,C.paper,{lift:0,edge:C.line,lw:2});
  t(ctx,'大厅 · '+(profile.musicMenu==='lobby_1'?'小镇晨曲':'市集日'),46,945,22);
  t(ctx,'对局 · '+(profile.musicBattle==='battle_1'?'战鼓':'鏖战'),384,945,22);
 }
 drawFamily(ctx){
  t(ctx,'奶氏家族 · 棋子',32,60,34);
  sticker(ctx,544,16,144,58,20,C.paper,{lift:4});t(ctx,'返回',616,54,23,C.ink,'center');
  familyNames.forEach((name,i)=>{
   const x=32+(i%3)*222,y=96+Math.floor(i/3)*142,id='family_'+String(i).padStart(2,'0'),on=id===profile.stone,oy=on?-4:0;
   pick(ctx,x,y,212,132,on,C.honey,22);
   const im=this.images[id];if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,x+66,y+4+oy,80,88);
   t(ctx,name,x+106,y+119+oy,20,C.ink,'center');
  });
 }
 click(x,y){
  if(this.family){
   if(x>=544&&y>=16&&y<=78){this.family=false;return;}
   if(y>=96&&y<948){
    const col=Math.floor((x-32)/222),row=Math.floor((y-96)/142),i=row*3+col;
    if(col>=0&&col<3&&i>=0&&i<familyNames.length){profile.stone='family_'+String(i).padStart(2,'0');saveProfile();}
   }
   return;
  }
  if(y>=397&&y<563){
   const i=Math.floor((x-28)/134),id=Object.keys(skinNames)[i];
   if(id){profile.skin=id;saveProfile();}
  }else if(y>=580&&y<=632&&x>=374)this.family=true;
  else if(y>=642&&y<772){
   const col=Math.floor((x-28)/168),row=Math.floor((y-642)/65),id=Object.keys(stoneNames)[row*4+col];
   if(col>=0&&col<4&&id){profile.stone=id;saveProfile();}
  }else if(y>=781&&y<=839){
   const i=themes.findIndex(t=>t[0]===profile.board);profile.board=themes[(i+1)%themes.length][0];saveProfile();
  }else if(y>=845&&y<=893&&x>=382){profile.musicRandom=!profile.musicRandom;saveProfile();}
  else if(y>=904&&y<=969){
   if(x<354)profile.musicMenu=profile.musicMenu==='lobby_1'?'lobby_2':'lobby_1';
   else if(x>=366)profile.musicBattle=profile.musicBattle==='battle_1'?'battle_2':'battle_1';
   saveProfile();playMusic('menu');
  }
 }
}
