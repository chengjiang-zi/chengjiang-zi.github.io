const validFaces=['0005','0053','0204','0590','1136','1165','1168','1318','1567','6a040e71f9b2','8b65f3ff8b38'];
async function loadScoreImage(path){const im=new Image();im.src=path;await im.decode();return im;}
async function buildScoreCard(score,best,face){
 await milkDigits.ready;
 if(!validFaces.includes(face))face='1136';
 const [mascot,qr]=await Promise.all([loadScoreImage('model-preview/emotes/'+face+'.webp'),loadScoreImage('model-preview/play-qr.png')]);
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1040;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#fff3d8';ctx.fillRect(0,0,720,1040);ctx.fillStyle='#ffcc58';ctx.beginPath();ctx.arc(360,245,173,0,Math.PI*2);ctx.fill();ctx.drawImage(mascot,177,62,366,366);
 ctx.textAlign='center';ctx.fillStyle='#453220';ctx.font='bold 52px system-ui,sans-serif';ctx.fillText('奶娃跳一跳',360,495);
 const str=String(score),h=Math.min(140,490/(str.length*128/176));milkDigits.drawNumber(ctx,str,360,540,h);
 ctx.fillStyle='#674e37';ctx.font='34px system-ui,sans-serif';ctx.fillText('本机最佳  '+best+' 分',360,725);
 ctx.fillStyle='#efdcaf';ctx.fillRect(64,781,592,2);ctx.drawImage(qr,450,795);ctx.textAlign='left';ctx.font='bold 36px system-ui,sans-serif';ctx.fillStyle='#453220';ctx.fillText('长按识码，一起跳',64,903);ctx.font='27px system-ui,sans-serif';ctx.fillText('chengjiangzi.cn/naiwa/',64,953);
 return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('图片生成失败')),'image/png'));
}
window.buildScoreCard=buildScoreCard;
window.scoreCardFaces=validFaces;
