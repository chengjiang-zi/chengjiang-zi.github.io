(() => {
 const image = new Image();
 const ready = new Promise((resolve, reject) => {
   image.onload = resolve;
   image.onerror = () => reject(new Error('数字图集加载失败'));
 });
 image.src = 'model-preview/score-atlas-v1.webp';
 let atlas;
 function texture(T) {
   if (atlas) return atlas;
   atlas = new T.Texture(image);
   atlas.minFilter = atlas.magFilter = T.LinearFilter;
   atlas.generateMipmaps = false;
   ready.then(() => { atlas.needsUpdate = true; }, () => {});
   return atlas;
 }
 function drawNumber(ctx,value,cx,top,height) {
   const digits = String(value).replace(/[^0-9]/g,'');
   const width = height * 128 / 176;
   let left = cx - digits.length * width / 2;
   for (const digit of digits) {
     ctx.drawImage(image,(digit % 4)*512,Math.floor(digit/4)*512,512,512,left,top,width,height);
     left += width;
   }
 }
 function geometry(T,digit){const g=new T.PlaneGeometry(2.4,3.25);g.translate(1.2,1.6,0);for(const face of g.faceVertexUvs[0])for(const uv of face){uv.x=(digit%4+uv.x)/4;uv.y=1-(Math.floor(digit/4)+1)/4+uv.y/4;}g.uvsNeedUpdate=true;return g;}
 window.milkDigits={texture,geometry,drawNumber,ready};
})();
