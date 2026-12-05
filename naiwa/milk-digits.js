(() => {
 let atlas;
 function texture(T){
  if(atlas)return atlas;
  const canvas=document.createElement('canvas');canvas.width=1408;canvas.height=176;
  const ctx=canvas.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.font='900 132px system-ui,sans-serif';
  for(let i=0;i<11;i++){
   const x=i*128+64, digit=i===10?'+':String(i);
   ctx.strokeStyle='#76502d';ctx.lineWidth=12;ctx.strokeText(digit,x,96);
   ctx.fillStyle='#ffd35b';ctx.fillText(digit,x,96);
   if(i!==10){
    for(const dx of [-12,12]){ctx.beginPath();ctx.arc(x+dx,24,8,0,Math.PI*2);ctx.fillStyle='#7ab46b';ctx.fill();ctx.beginPath();ctx.arc(x+dx,24,4.6,0,Math.PI*2);ctx.fillStyle='#1b2d22';ctx.fill();}
   }
  }
  atlas=new T.Texture(canvas);atlas.needsUpdate=true;return atlas;
 }
 function geometry(T,digit){
  const g=new T.PlaneGeometry(2.4,3.25);g.translate(1.2,1.6,0);
  for(const face of g.faceVertexUvs[0])for(const uv of face)uv.x=(digit+uv.x)/11;
  g.uvsNeedUpdate=true;return g;
 }
 window.milkDigits={texture,geometry};
})();
