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
  const display=field('strong');display.textContent='';
  if(finished){const canvas=document.createElement('canvas');canvas.width=520;canvas.height=150;canvas.className='result-digits';canvas.setAttribute('aria-label',score+' 分');const text=String(score),h=Math.min(140,500/(text.length*128/176));milkDigits.drawNumber(canvas.getContext('2d'),text,260,0,h);display.append(canvas);}
  field('p').textContent = finished ? '本机最佳 '+Math.max(best || 0, score)+' 分' : '按住蓄力，松手跳跃。';
  if(target !== null) field('p').textContent += '　好友成绩 '+target+' 分';
  field('.play').textContent = finished ? '再跳一局' : '开始跳跃';
  field('.play').onclick = () => { milkPanel.hidden = true; if(!finished && window.loadLaughClip)window.loadLaughClip(); play(); };
  field('.share').hidden = !finished;
  field('small').textContent = '';
  field('.share').onclick = () => {
    const url=new URL('score-card.html',location.href);
    url.searchParams.set('score',String(score));url.searchParams.set('best',String(Math.max(best||0,score)));url.searchParams.set('face',previousFace);
    try{window.top.location.href=url.href;}catch(_){location.href=url.href;}
  };
}
window.milkMenu = {start:play=>{openMilkMenu(null,0,play);window.jumpLoader.gameReady();},result:openMilkMenu};

