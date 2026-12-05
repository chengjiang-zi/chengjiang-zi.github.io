(() => {
 let atlas;
 function texture(T){
  if(atlas)return atlas;
  const canvas=document.createElement('canvas');canvas.width=11*256;canvas.height=256;
  const ctx=canvas.getContext('2d');
  atlas=new T.Texture(canvas);
  window.milkDigitReady.then(image=>{
   const w=image.naturalWidth/5,h=image.naturalHeight/2;
   for(let i=0;i<10;i++)ctx.drawImage(image,(i%5)*w,Math.floor(i/5)*h,w,h,i*256,0,256,256);
   ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#81512e';ctx.lineWidth=34;ctx.beginPath();ctx.moveTo(10*256+128,58);ctx.lineTo(10*256+128,198);ctx.moveTo(10*256+58,128);ctx.lineTo(10*256+198,128);ctx.stroke();ctx.strokeStyle='#ffd15a';ctx.lineWidth=24;ctx.stroke();
   atlas.needsUpdate=true;
  }).catch(()=>{});
  return atlas;
 }
 function geometry(T,digit){
  const g=new T.PlaneGeometry(2.4,3.25);g.translate(1.2,1.6,0);
  for(const face of g.faceVertexUvs[0])for(const uv of face)uv.x=(digit+uv.x)/11;
  g.uvsNeedUpdate=true;return g;
 }
 window.milkDigits={texture,geometry};
})();
