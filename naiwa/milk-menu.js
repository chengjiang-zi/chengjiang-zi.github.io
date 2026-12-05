const milkPanel = document.createElement('section');
milkPanel.id = 'milk-menu';
milkPanel.hidden = true;
milkPanel.innerHTML = '<article><img src="model-preview/emotes/1136.webp" alt=""><h1></h1><strong></strong><p></p><button class="play"></button><button class="share">分享成绩</button><input aria-label="成绩链接" readonly hidden><small role="status"></small></article>';
document.body.append(milkPanel);
const field = selector => milkPanel.querySelector(selector);
const rawTarget = new URLSearchParams(location.search).get('score');
const target = /^\d{1,9}$/.test(rawTarget) ? Number(rawTarget) : null;
function openMilkMenu(score, best, play) {
  const finished = score !== null;
  milkPanel.hidden = false;
  field('h1').textContent = finished ? '奶娃的跳跃成绩单' : '奶娃跳一跳';
  field('strong').textContent = finished ? score + ' 分' : '';
  field('p').textContent = finished ? '本机最佳 '+Math.max(best || 0, score)+' 分' : '按住蓄力，松手跳跃。';
  if(target !== null) field('p').textContent += '　好友成绩 '+target+' 分';
  field('.play').textContent = finished ? '再跳一局' : '开始跳跃';
  field('.play').onclick = () => { milkPanel.hidden = true; play(); };
  field('.share').hidden = !finished;
  field('small').textContent = '';
  field('input').hidden = true;
  field('.share').onclick = async () => {
    const url = new URL('index.html',location.href);
    url.searchParams.set('score',score);
    try {
      if(navigator.share) {
        await navigator.share({title:'奶娃跳一跳',text:'我跳出了 '+score+' 分，你来试试？',url:url.href});
        return;
      }
    } catch(error) { if(error.name === 'AbortError') return; }
    try {
      await navigator.clipboard.writeText(url.href);
      field('small').textContent = '成绩链接已复制';
    } catch {
      const input = field('input');
      input.value = url.href; input.hidden = false; input.select();
      field('small').textContent = '复制链接发给好友';
    }
  };
}
window.milkMenu = {start:play=>openMilkMenu(null,0,play),result:openMilkMenu};
