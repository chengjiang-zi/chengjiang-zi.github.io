import {drawFrogFrame} from './frog-emote.js?v=profile15';
export const skinNames={classic:'经典棋手',laugh:'笑哈哈',jade:'青玉棋手',royal:'金冠棋手',mascot:'社团吉祥物'};
export const stoneNames={classic:'经典',jade:'翡翠',gold:'金纹',star:'星辉',crimson:'赤纹',frost:'霜晶',violet:'紫晶',obsidian:'玄曜'};
export const familyNames=['奶蛙','小奶蛙','奶蛋','奶鼠','奶粉','奶狗','奶豆','奶屎','豆奶','奶鸡','奶格玛','奶猫','奶鱼','大耳奶兜','奶神','奶天使','奶跳蛙'];
export const themes=[
 ['default','经典木纹','#d8b681','#9b704d','#382b29','#5b432d'],
 ['snow','雪原','#d8d6ce','#9fadc1','#8c99ad','#545c68'],
 ['lava','熔岩','#ac9988','#6c3b1d','#3d211a','#25140f'],
 ['night','夜战','#9c9893','#3f4860','#1a1c2e','#0f111c'],
 ['jungle','丛林','#9ea88c','#41653c','#293826','#182219'],
 ['desert','沙漠','#d8c7a0','#836a3e','#5c472e','#372b1b'],
 ['void','虚空','#9f9497','#402a5c','#140f29','#0c0919'],
 ['frostcave','冰窟','#acb7b5','#3d5f73','#243347','#152133'],
 ['thunder','雷暴','#a29e97','#4f5562','#212431','#141522'],
 ['aurora','极光','#9ca399','#2d5657','#172138','#0e1222']
];
const accents={classic:'#c4c9ce',jade:'#59c9a3',gold:'#dfa944',star:'#89b6f4',crimson:'#d65a42',frost:'#4ba9c9',violet:'#b577e7',obsidian:'#98a5b9'};
function circle(ctx,x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();}
function polygon(ctx,pts,color){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
export function portrait(ctx,images,id,x,y,w,h,frame=0){
 if(id==='laugh'){
  const atlas=images.laugh;if(atlas.complete&&atlas.naturalWidth)drawFrogFrame(ctx,atlas,frame,x,y,w,h);
  return;
 }
 if(id==='mascot'){
  const im=images.mascot;
  if(im.complete&&im.naturalWidth){
   const sx=h<200?190:0,sw=h<200?665:1024,sh=h<200?820:1536,k=Math.min(w/sw,h/sh);
   ctx.drawImage(im,sx,0,sw,sh,x+(w-sw*k)/2,y+(h-sh*k)/2,sw*k,sh*k);
  }
  return;
 }
 const jade=id==='jade',royal=id==='royal';
 const shadow=jade?'#17302d':royal?'#463319':'#202b3a';
 const mid=jade?'#468d76':royal?'#b78738':'#74859b';
 const light=jade?'#acdfba':royal?'#f6d884':'#d6e1e6';
 const glint=jade?'#e3f6cf':royal?'#fff2c7':'#f5f8f4';
 ctx.save();ctx.translate(x+w/2,y+h/2);ctx.scale(Math.min(w,h)/100,Math.min(w,h)/100);
 circle(ctx,0,0,46,shadow);
 polygon(ctx,[[-30,23],[-19,13],[19,13],[30,23],[25,33],[-25,33]],shadow);
 polygon(ctx,[[-30,23],[-19,13],[19,13],[30,23],[22,26],[-22,26]],mid);
 if(royal){
  polygon(ctx,[[-26,-10],[-33,-31],[-13,-17],[0,-39],[13,-17],[33,-31],[26,-10],[19,14],[-19,14]],mid);
  polygon(ctx,[[-33,-31],[-13,-17],[0,-39],[0,-8],[-26,-10]],light);
  polygon(ctx,[[-26,-10],[0,-8],[26,-10],[19,6],[-19,6]],light);
  polygon(ctx,[[0,-19],[8,-7],[0,1],[-8,-7]],glint);
 }else if(jade){
  polygon(ctx,[[0,-39],[24,-18],[19,11],[0,19],[-19,11],[-24,-18]],mid);
  polygon(ctx,[[0,-39],[-24,-18],[-9,-12],[0,19]],light);
  polygon(ctx,[[0,-39],[-9,-12],[9,-12]],glint);
 }else{
  polygon(ctx,[[0,-38],[18,-28],[22,-8],[12,6],[-12,6],[-22,-8],[-18,-28]],mid);
  polygon(ctx,[[0,-38],[-18,-28],[-22,-8],[0,-5]],light);
  polygon(ctx,[[-13,6],[13,6],[23,16],[-23,16]],light);
 }
 ctx.restore();
}
export function drawStone(ctx,images,x,y,owner,id,r){
 circle(ctx,x+2*r/19,y+4*r/19,r*1.04,'rgba(0,0,0,.18)');
 const family=id.startsWith('family_');
 const gradient=ctx.createRadialGradient(x-r*.2,y-r*.3,1,x,y,r);
 gradient.addColorStop(0,owner===1?'#697277':'#fffefa');
 gradient.addColorStop(1,owner===1?'#22292d':'#e5dacc');
 circle(ctx,x,y,r,gradient);
 if(family){
  const img=images[id];if(img&&img.complete&&img.naturalWidth)ctx.drawImage(img,x-r*.82,y-r*.82,r*1.64,r*1.64);
 }else if(id!=='classic'){
  ctx.beginPath();ctx.arc(x,y,r*.83,0,Math.PI*2);ctx.lineWidth=Math.max(1,r*.1);ctx.strokeStyle=accents[id]||accents.classic;ctx.stroke();
 }
}
export function boardTheme(id){return themes.find(t=>t[0]===id)||themes[0];}
