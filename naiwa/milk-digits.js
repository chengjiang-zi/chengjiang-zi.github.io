(() => {
 let atlas;
 const paths=[
 'M64 43 C38 43 31 64 31 94 C31 125 39 145 64 145 C89 145 97 125 97 94 C97 64 89 43 64 43 Z',
 'M41 65 L64 43 L64 145 M45 145 L84 145',
 'M31 66 C34 49 47 42 65 42 C86 42 98 53 97 70 C96 83 86 93 73 104 L33 145 L97 145',
 'M34 54 C44 45 54 42 67 42 C88 42 97 53 97 67 C97 80 88 89 73 93 C90 94 100 104 100 118 C100 135 87 145 65 145 C50 145 39 140 31 132',
 'M80 145 L80 42 L29 109 L102 109',
 'M95 43 L39 43 L34 90 C43 84 54 81 66 81 C88 81 99 93 99 112 C99 133 86 145 64 145 C50 145 39 140 31 133',
 'M92 49 C84 44 76 42 68 42 C44 42 31 62 31 100 C31 128 43 145 65 145 C86 145 99 132 99 113 C99 95 87 84 68 84 C51 84 39 92 32 102',
 'M31 43 L99 43 L53 145',
 'M65 43 C45 43 35 54 35 68 C35 81 44 89 65 94 C85 89 95 81 95 68 C95 54 85 43 65 43 Z M65 94 C42 99 31 109 31 121 C31 136 44 145 65 145 C86 145 99 136 99 121 C99 109 88 99 65 94 Z',
 'M97 84 C90 94 78 102 61 102 C42 102 30 91 30 73 C30 54 43 42 64 42 C86 42 98 59 98 87 C98 125 85 145 61 145 C53 145 45 143 37 138',
 'M64 56 L64 132 M27 94 L101 94'
 ];
 const faces=[['wide',64,0],['look',64,1],['happy',61,2],['wink',66,1],['wide',80,2],['look',61,0],['happy',67,1],['wink',64,2],['wide',65,1],['look',64,2]];
 function drawGlyph(ctx,i){
  ctx.lineCap='round';ctx.lineJoin='round';const path=new Path2D(paths[i]);
  ctx.lineWidth=34;ctx.strokeStyle='#684326';ctx.stroke(path);
  ctx.lineWidth=26;ctx.strokeStyle='#ffce52';ctx.stroke(path);
  ctx.lineWidth=3;ctx.strokeStyle='rgba(255,244,179,.55)';ctx.stroke(path);
  if(i===10)return;
  const [kind,x,hands]=faces[i],y=25;
  for(let j=0;j<2;j++){
   const ex=x+(j?12:-12);
   if(kind==='wink'&&j===1){ctx.strokeStyle='#493625';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ex-6,y+1);ctx.quadraticCurveTo(ex,y-4,ex+6,y+1);ctx.stroke();continue;}
   ctx.fillStyle='#80b878';ctx.beginPath();ctx.ellipse(ex,y,7.5,8,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#17251c';ctx.beginPath();ctx.ellipse(ex+(kind==='look'?1.5:0),y+1,4,5,0,0,Math.PI*2);ctx.fill();
   if(kind==='wide'){ctx.fillStyle='#fff8df';ctx.beginPath();ctx.arc(ex-1,y-2,1.5,0,Math.PI*2);ctx.fill();}
  }
  if(hands){ctx.strokeStyle='#815a31';ctx.lineWidth=4;ctx.beginPath();if(hands===1){ctx.moveTo(16,105);ctx.quadraticCurveTo(7,98,11,88);}else{ctx.moveTo(112,112);ctx.quadraticCurveTo(123,104,117,93);}ctx.stroke();ctx.fillStyle='#5b4a31';ctx.beginPath();ctx.arc(hands===1?11:117,hands===1?87:92,4.5,0,Math.PI*2);ctx.fill();}
  if(kind==='happy'){ctx.strokeStyle='#7d4a2e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-5,y+12);ctx.quadraticCurveTo(x,y+16,x+5,y+12);ctx.stroke();}
 }
 function drawNumber(ctx,value,cx,top,height){
  const digits=String(value).replace(/[^0-9]/g,'');if(!digits)return;
  const w=height*128/176,total=w*digits.length;ctx.save();ctx.translate(cx-total/2,top);ctx.scale(w/128,height/176);
  for(const digit of digits){drawGlyph(ctx,Number(digit));ctx.translate(128,0);}ctx.restore();
 }
 function texture(T){
  if(atlas)return atlas;const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=2048;const ctx=canvas.getContext('2d');
  for(let i=0;i<11;i++){ctx.save();ctx.translate((i%4)*512,Math.floor(i/4)*512);ctx.scale(4,512/176);drawGlyph(ctx,i);ctx.restore();}
  atlas=new T.Texture(canvas);atlas.minFilter=T.LinearFilter;atlas.magFilter=T.LinearFilter;atlas.generateMipmaps=false;atlas.needsUpdate=true;return atlas;
 }
 function geometry(T,digit){const g=new T.PlaneGeometry(2.4,3.25);g.translate(1.2,1.6,0);for(const face of g.faceVertexUvs[0])for(const uv of face){uv.x=(digit%4+uv.x)/4;uv.y=1-(Math.floor(digit/4)+1)/4+uv.y/4;}g.uvsNeedUpdate=true;return g;}
 window.milkDigits={texture,geometry,drawNumber};
})();
