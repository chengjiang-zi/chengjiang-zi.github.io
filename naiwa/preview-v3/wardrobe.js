import {profile,saveProfile} from './profile.js?v=profile15';
import {skinNames,stoneNames,familyNames,themes,portrait,drawStone,boardTheme} from './appearance.js?v=profile15';
import {playMusic} from './sound.js?v=profile15';
function box(ctx,x,y,w,h,fill,edge='#dfd2ba',r=14){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.stroke();
}
function text(ctx,value,x,y,size=25,color='#352b1f',center=false){
 ctx.font=size+'px Milk,sans-serif';ctx.fillStyle=color;ctx.textAlign=center?'center':'left';ctx.fillText(value,x,y);ctx.textAlign='left';
}
export class Wardrobe {
 constructor(images){this.images=images;this.family=false;}
 draw(ctx){
  if(this.family){this.drawFamily(ctx);return;}
  text(ctx,'衣柜',28,62,44);text(ctx,'所有外观免费解锁',510,57,22,'#766044',true);
  ctx.beginPath();ctx.arc(147,198,104,0,Math.PI*2);ctx.fillStyle='#f5d996';ctx.fill();
  portrait(ctx,this.images,profile.skin,48,96,198,198);
  const theme=boardTheme(profile.board);
  box(ctx,308,121,350,150,'#f5e1b5','#ac7836',12);
  ctx.strokeStyle=theme[5];ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(408,139);ctx.lineTo(408,251);ctx.moveTo(568,139);ctx.lineTo(568,251);ctx.moveTo(336,194);ctx.lineTo(630,194);ctx.stroke();
  drawStone(ctx,this.images,408,194,1,profile.stone,43);drawStone(ctx,this.images,568,194,2,profile.stone,43);
  text(ctx,'当前棋手',90,320,20);text(ctx,'棋子预览',363,309,20);
  text(ctx,'棋手',28,378,31);
  Object.entries(skinNames).forEach(([id,name],i)=>{
   const x=28+i*134;
   box(ctx,x,397,128,166,id===profile.skin?'#f5deb0':'#fffdf5',id===profile.skin?'#ad7432':'#dfd2ba');
   portrait(ctx,this.images,id,x+7,405,114,112);
   text(ctx,name,x+64,548,17,'#352b1f',true);
  });
  text(ctx,'棋子',28,620,31);box(ctx,374,580,318,52,'#fffdf5');text(ctx,'奶氏家族',533,614,22,'#527363',true);
  Object.entries(stoneNames).forEach(([id,name],i)=>{
   const x=28+(i%4)*168,y=642+Math.floor(i/4)*65;
   if(id===profile.stone)box(ctx,x,y,160,58,'#f5deb0','#d2ac62',20);
   drawStone(ctx,this.images,x+25,y+29,1,id,20);text(ctx,name,x+54,y+37,22);
  });
  box(ctx,28,781,664,58,'#fffdf5');text(ctx,'棋盘 · '+theme[1],48,818,23);
  text(ctx,'音乐',28,879,26);
  box(ctx,382,845,310,48,'#fff8e5');text(ctx,'随机音乐：'+(profile.musicRandom?'开启':'关闭'),537,878,21,'#352b1f',true);
  box(ctx,28,904,326,65,'#fffdf5');box(ctx,366,904,326,65,'#fffdf5');
  text(ctx,'大厅 · '+(profile.musicMenu==='lobby_1'?'小镇晨曲':'市集日'),46,945,22);
  text(ctx,'对局 · '+(profile.musicBattle==='battle_1'?'战鼓':'鏖战'),384,945,22);
 }
 drawFamily(ctx){
  text(ctx,'奶氏家族 · 棋子',32,60,34);
  box(ctx,544,16,144,62,'#fffdf5');text(ctx,'返回',616,56,23,'#352b1f',true);
  familyNames.forEach((name,i)=>{
   const x=32+(i%3)*222,y=96+Math.floor(i/3)*142,id='family_'+String(i).padStart(2,'0');
   box(ctx,x,y,212,132,id===profile.stone?'#f5deb0':'#fffdf5',id===profile.stone?'#ad7432':'#dfd2ba');
   const im=this.images[id];if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,x+66,y+4,80,88);
   text(ctx,name,x+106,y+119,20,'#352b1f',true);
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
