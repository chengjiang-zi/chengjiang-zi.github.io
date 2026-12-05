import {drawFrogFrame} from './frog-emote.js?v=ui29';
// 奶棋 UI 套件：奶油纸底 + 贴纸描边 + 硬阴影。所有界面共用，保证视觉统一。
export const C={
 ink:'#4a3423',soft:'#8a6a4a',faint:'#b89c7a',
 cream:'#fff3df',paper:'#fffaf0',line:'#ecd9b8',dot:'#f6e4c4',
 honey:'#f7c75a',honeyDeep:'#d9992f',
 matcha:'#62a274',matchaDeep:'#3e7454',mint:'#dcefd8',
 berry:'#f08b7b',berryDeep:'#c95d4e',sky:'#92c6ea',skyDeep:'#4f8fbf',
 milk:'#ffffff'
};
export function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
// 贴纸块：硬阴影 + 粗描边
export function sticker(ctx,x,y,w,h,r,fill,o={}){
 const lift=o.lift??6,edge=o.edge??C.ink,lw=o.lw??3;
 if(lift){rr(ctx,x,y+lift,w,h,r);ctx.fillStyle=o.shadow||edge;ctx.fill();}
 rr(ctx,x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
 if(lw){ctx.lineWidth=lw;ctx.strokeStyle=edge;ctx.stroke();}
}
// 平面卡片：浅描边，无硬阴影
export function card(ctx,x,y,w,h,r=26,fill=C.paper,edge=C.line){
 rr(ctx,x,y+4,w,h,r);ctx.fillStyle='rgba(120,80,30,.08)';ctx.fill();
 rr(ctx,x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=edge;ctx.stroke();
}
export function dot(ctx,x,y,r,fill,o={}){
 const lift=o.lift??0,edge=o.edge??C.ink,lw=o.lw??0;
 if(lift){ctx.beginPath();ctx.arc(x,y+lift,r,0,Math.PI*2);ctx.fillStyle=o.shadow||edge;ctx.fill();}
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
 if(lw){ctx.lineWidth=lw;ctx.strokeStyle=edge;ctx.stroke();}
}
export function t(ctx,s,x,y,size=24,color=C.ink,align='left'){
 ctx.font=size+'px Milk, sans-serif';ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(s,x,y);ctx.textAlign='left';
}
// 票根形按钮：两侧半圆缺口
export function ticket(ctx,x,y,w,h,fill,o={}){
 const n=h*.22,path=(oy)=>{ctx.beginPath();ctx.moveTo(x+14,y+oy);ctx.lineTo(x+w-14,y+oy);ctx.quadraticCurveTo(x+w,y+oy,x+w,y+oy+14);
  ctx.lineTo(x+w,y+oy+h/2-n);ctx.arc(x+w,y+oy+h/2,n,-Math.PI/2,Math.PI/2,true);ctx.lineTo(x+w,y+oy+h-14);ctx.quadraticCurveTo(x+w,y+oy+h,x+w-14,y+oy+h);
  ctx.lineTo(x+14,y+oy+h);ctx.quadraticCurveTo(x,y+oy+h,x,y+oy+h-14);ctx.lineTo(x,y+oy+h/2+n);ctx.arc(x,y+oy+h/2,n,Math.PI/2,-Math.PI/2,true);
  ctx.lineTo(x,y+oy+14);ctx.quadraticCurveTo(x,y+oy,x+14,y+oy);ctx.closePath();};
 path(o.lift??5);ctx.fillStyle=C.ink;ctx.fill();
 path(0);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=C.ink;ctx.stroke();
 ctx.setLineDash([5,6]);ctx.lineWidth=2;ctx.strokeStyle='rgba(74,52,35,.35)';ctx.beginPath();ctx.moveTo(x+w-h*.9,y+8);ctx.lineTo(x+w-h*.9,y+h-8);ctx.stroke();ctx.setLineDash([]);
}
// 虚线幽灵按钮
export function ghost(ctx,x,y,w,h,r,edge=C.matchaDeep,fill='rgba(255,255,255,.55)'){
 rr(ctx,x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.setLineDash([10,7]);ctx.lineWidth=3;ctx.strokeStyle=edge;ctx.stroke();ctx.setLineDash([]);
}
// 小标签
export function chip(ctx,s,x,y,fill,color=C.ink,size=19,align='left'){
 ctx.font=size+'px Milk, sans-serif';const w=ctx.measureText(s).width+size*1.3,h=size+16;
 const left=align==='center'?x-w/2:align==='right'?x-w:x;
 rr(ctx,left,y-h/2,w,h,h/2);ctx.fillStyle=fill;ctx.fill();t(ctx,s,left+w/2,y+size*.36,size,color,'center');return w;
}
let pattern=null;
export function paperBg(ctx,x=0,y=0,w=720,h=1280){
 if(!pattern){
  const c=document.createElement('canvas');c.width=c.height=56;const g=c.getContext('2d');
  g.fillStyle=C.cream;g.fillRect(0,0,56,56);g.fillStyle=C.dot;
  for(const [px,py] of [[14,14],[42,42]]){g.beginPath();g.arc(px,py,3.2,0,Math.PI*2);g.fill();}
  pattern=ctx.createPattern(c,'repeat');
 }
 ctx.fillStyle=pattern||C.cream;ctx.fillRect(x,y,w,h);
}
export function img(ctx,im,x,y,w,h){if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,x,y,w,h);}
// 对局页顶栏：图标徽章 + 名称 + 设置按钮（设置点击区 550–695 × 20–85，由 lobby.js 处理）
export function matchHeader(ctx,images,icon,title,sub){
 paperBg(ctx);
 dot(ctx,62,54,38,C.honey,{lift:5,lw:3});img(ctx,images[icon],32,24,60,60);
 t(ctx,title,116,62,36);if(sub)t(ctx,sub,118,92,18,C.soft);
 sticker(ctx,556,26,136,56,28,C.paper,{lift:5});
 gear(ctx,594,54,12);t(ctx,'设置',614,63,23);
}
export function gear(ctx,x,y,r,color=C.ink){
 ctx.save();ctx.translate(x,y);ctx.fillStyle=color;
 for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.fillRect(-r*.2,-r*1.15,r*.4,r*.5);}
 ctx.beginPath();ctx.arc(0,0,r*.8,0,Math.PI*2);ctx.fill();ctx.fillStyle=C.paper;ctx.beginPath();ctx.arc(0,0,r*.34,0,Math.PI*2);ctx.fill();ctx.restore();
}
// 底部操作按钮的几种形状
export function backBtn(ctx,x,y,w,h){
 sticker(ctx,x,y,w,h,h/2,C.paper,{lift:5});
 ctx.strokeStyle=C.ink;ctx.lineWidth=4;ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(x+36,y+h/2-10);ctx.lineTo(x+26,y+h/2);ctx.lineTo(x+36,y+h/2+10);ctx.stroke();ctx.lineCap='butt';
 t(ctx,'大厅',x+w/2+12,y+h/2+9,24,C.ink,'center');
}
export function laughBtn(ctx,images,x,y,w,h,pressed){
 const lift=pressed?1:6;
 sticker(ctx,x,y+(6-lift),w,h,22,C.honey,{lift});
 const at=images.laugh;if(at&&at.complete&&at.naturalWidth)drawFrogFrame(ctx,at,0,x+6,y+(6-lift)+h*.08,h*.84,h*.84);
 t(ctx,'大笑',x+w*.62,y+(6-lift)+h/2-2,24,C.ink,'center');t(ctx,'长按更久',x+w*.62,y+(6-lift)+h/2+20,15,C.soft,'center');
}
export function turnBadge(ctx,x,y,s,fill=C.matcha,color=C.milk){return chip(ctx,s,x,y,fill,color,19);}
