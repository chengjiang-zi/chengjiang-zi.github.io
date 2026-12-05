(() => {
 let atlas;
 function texture(T){
  if(atlas)return atlas;
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=2048;
  const ctx=canvas.getContext('2d');
  atlas=new T.Texture(canvas);
  atlas.minFilter=T.LinearFilter;atlas.magFilter=T.LinearFilter;atlas.generateMipmaps=false;
  window.milkDigitReady.then(image=>{
   const w=image.naturalWidth/5,h=image.naturalHeight/2;
   for(let i=0;i<10;i++)ctx.drawImage(image,(i%5)*w,Math.floor(i/5)*h,w,h,(i%4)*512,Math.floor(i/4)*512,512,512);
   ctx.save();ctx.translate(2*512,2*512);ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#81512e';ctx.lineWidth=68;ctx.beginPath();ctx.moveTo(256,116);ctx.lineTo(256,396);ctx.moveTo(116,256);ctx.lineTo(396,256);ctx.stroke();ctx.strokeStyle='#ffd15a';ctx.lineWidth=48;ctx.stroke();ctx.restore();
   atlas.needsUpdate=true;
  }).catch(()=>{});
  return atlas;
 }
 function geometry(T,digit){
  const g=new T.PlaneGeometry(2.4,3.25);g.translate(1.2,1.6,0);
  for(const face of g.faceVertexUvs[0])for(const uv of face){uv.x=(digit%4+uv.x)/4;uv.y=1-(Math.floor(digit/4)+1)/4+uv.y/4;}
  g.uvsNeedUpdate=true;return g;
 }
 window.milkDigits={texture,geometry};
})();
