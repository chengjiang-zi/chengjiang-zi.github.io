const milkPanel = document.createElement('section');
milkPanel.id = 'milk-menu';
milkPanel.hidden = true;
milkPanel.innerHTML = '<article><img src="model-preview/emotes/1136.webp" alt=""><h1></h1><strong></strong><p></p><button class="play"></button><button class="share">分享成绩</button><a class="hall" href="hall/" target="_top">游戏厅 · 奶棋</a><small role="status"></small></article>';
document.body.append(milkPanel);
const field = selector => milkPanel.querySelector(selector);
const rawTarget = new URLSearchParams(location.search).get('score');
const target = /^\d{1,9}$/.test(rawTarget) ? Number(rawTarget) : null;
const resultFaces = ['0005','0053','0204','0590','1136','1165','1168','1318','1567','6a040e71f9b2','8b65f3ff8b38'];
let remainingFaces = [];
let previousFace = '1136';
function nextResultFace() {
  if (!remainingFaces.length) remainingFaces = resultFaces.slice();
  const choices = remainingFaces.filter(id => id !== previousFace);
  const face = choices[Math.floor(Math.random() * choices.length)];
  remainingFaces.splice(remainingFaces.indexOf(face),1);
  previousFace = face;
  return face;
}
function openMilkMenu(score, best, play) {
  const finished = score !== null;
  if (finished) field('article > img').src = 'model-preview/emotes/' + nextResultFace() + '.webp';
  milkPanel.hidden = false;
  if(!finished)field('.play').disabled=true;
  field('h1').textContent = finished ? '奶娃的跳跃成绩单' : '奶娃跳一跳';
  field('strong').textContent = finished ? score + ' 分' : '';
  field('p').textContent = finished ? '本机最佳 '+Math.max(best || 0, score)+' 分' : '按住蓄力，松手跳跃。';
  if(target !== null) field('p').textContent += '　好友成绩 '+target+' 分';
  field('.play').textContent = finished ? '再跳一局' : '开始跳跃';
  field('.play').onclick = () => { milkPanel.hidden = true; if(!finished && window.loadLaughClip)window.loadLaughClip(); play(); };
  field('.share').hidden = !finished;
  field('small').textContent = '';
  field('.share').onclick = async () => {
    try { await openScoreCard(score, Math.max(best || 0,score)); }
    catch { field('small').textContent = '图片生成失败，请再试一次'; }
  };
}
window.milkMenu = {start:play=>{openMilkMenu(null,0,play);window.jumpLoader.gameReady();},result:openMilkMenu};

const scoreDialog = document.createElement('dialog');
scoreDialog.id = 'score-picture';
scoreDialog.setAttribute('aria-label','分享成绩图片');
scoreDialog.innerHTML = '<img alt="奶娃跳一跳成绩卡"><p>也可以长按图片保存</p><div><a download>保存图片</a><button class="send" hidden>分享图片</button><button class="close">返回</button></div>';
document.body.append(scoreDialog);
let scoreUrl;
scoreDialog.querySelector('.close').onclick = () => scoreDialog.close();
scoreDialog.onclose = () => { URL.revokeObjectURL(scoreUrl); };
async function openScoreCard(score,best) {
  const mascot = field('article > img');
  const qr = new Image();
  qr.src = 'model-preview/play-qr.png';
  await Promise.all([mascot.decode(),qr.decode()]);
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1040;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff3d8';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#ffcc58';
  ctx.beginPath();
  ctx.arc(360,245,173,0,Math.PI*2);
  ctx.fill();
  ctx.drawImage(mascot,177,62,366,366);
  ctx.textAlign = 'center';
  function line(text,y,font,color) {
    ctx.fillStyle = color;
    ctx.font = font+' system-ui,sans-serif';
    ctx.fillText(text,360,y,640);
  }
  line('奶娃跳一跳',495,'bold 52px','#453220');
  line(score+' 分',651,'bold 126px','#30291e');
  line('本机最佳  '+best+' 分',725,'34px','#674e37');
  ctx.fillStyle = '#efdcaf';
  ctx.fillRect(64,781,592,2);
  ctx.drawImage(qr,450,795);
  ctx.textAlign = 'left';
  ctx.font = 'bold 36px system-ui,sans-serif';
  ctx.fillStyle = '#453220';
  ctx.fillText('长按识码，一起跳',64,903);
  ctx.font = '27px system-ui,sans-serif';
  ctx.fillText('chengjiangzi.cn/naiwa/',64,953);
  const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/png'));
  if (!blob) throw Error('PNG export failed');
  scoreUrl = URL.createObjectURL(blob);
  const save = scoreDialog.querySelector('a');
  save.href = scoreUrl;
  save.download = '奶娃跳一跳-'+score+'分.png';
  scoreDialog.querySelector('img').src = scoreUrl;
  const send = scoreDialog.querySelector('.send');
  const payload = {files:[new File([blob],save.download,{type:'image/png'})]};
  send.hidden = !navigator.canShare?.(payload);
  send.onclick = async () => {
    try { await navigator.share(payload); }
    catch(error) { if(error.name !== 'AbortError') scoreDialog.querySelector('p').textContent = '请保存图片后分享'; }
  };
  scoreDialog.querySelector('p').textContent = '也可以长按图片保存';
  scoreDialog.showModal();
}
