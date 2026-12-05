(() => {
  const key='naiwa-jump-volume', mixKey='naiwa-jump-mix-v1';
  const levels={master:1,music:.7,sfx:.8};
  try {
    const old=localStorage.getItem(key), saved=JSON.parse(localStorage.getItem(mixKey)||'{}');
    if(old!==null && Number.isFinite(Number(old))) levels.master=Math.max(0,Math.min(1,Number(old)));
    for(const name of Object.keys(levels)) if(typeof saved[name]==='number' && Number.isFinite(saved[name])) levels[name]=Math.max(0,Math.min(2,saved[name]));
  } catch (_) {}
  const audios=new Map(), native=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'volume');
  let audioContext=null;
  function attach(audio,entry){if(!audioContext||entry.gain)return;try{const source=audioContext.createMediaElementSource(audio),gain=audioContext.createGain();source.connect(gain);gain.connect(audioContext.destination);entry.gain=gain;}catch(_){}}
  function apply(audio,entry){const value=entry.base*levels.master*levels[entry.channel];if(entry.gain){native.set.call(audio,1);entry.gain.gain.value=Math.max(0,Math.min(4,value));}else native.set.call(audio,Math.max(0,Math.min(1,value)));}
  function unlock(){if(!audioContext){try{const Context=window.AudioContext||window.webkitAudioContext;if(Context)audioContext=new Context();}catch(_){}}if(audioContext&&audioContext.state==='suspended')audioContext.resume().catch(()=>{});for(const [audio,entry] of audios){attach(audio,entry);apply(audio,entry);}}
  window.jumpAudio={
    register(audio,channel='sfx'){
      if(audios.has(audio))return audio;
      const entry={base:native.get.call(audio),channel:channel==='music'?'music':'sfx'};attach(audio,entry);
      Object.defineProperty(audio,'volume',{configurable:true,get:()=>entry.base,set:value=>{entry.base=Math.max(0,Math.min(1,Number(value)||0));apply(audio,entry);}});
      audios.set(audio,entry);apply(audio,entry);return audio;
    },
    unregister(audio){audios.delete(audio);},
    setLevel(name,value){if(!(name in levels))return;levels[name]=Math.max(0,Math.min(2,Number(value)||0));for(const [audio,entry] of audios)apply(audio,entry);try{localStorage.setItem(mixKey,JSON.stringify(levels));}catch(_){}},
    getLevel(name){return levels[name];},
    setVolume(value){this.setLevel('master',value);},getVolume(){return levels.master;}
  };
  const music=window.jumpAudio.register(new Audio('preview-v3/assets/lobby_2.mp3'),'music');
  music.loop=true;music.preload='none';
  function startMusic(){unlock();music.play().catch(()=>{});}
  document.addEventListener('pointerdown',startMusic,{once:true});
  document.addEventListener('keydown',startMusic,{once:true});
  const button=document.createElement('button');
  button.id='jump-settings-open';button.type='button';button.textContent='设置';button.setAttribute('aria-haspopup','dialog');
  const overlay=document.createElement('div');overlay.id='jump-settings-overlay';overlay.hidden=true;
  overlay.innerHTML='<section role="dialog" aria-modal="true" aria-labelledby="jump-settings-title"><header><div><h2 id="jump-settings-title">设置</h2><p>声音与辅助</p></div><button type="button" class="close" aria-label="关闭设置">关闭</button></header><div class="volume"><div class="volume-control"><div class="row"><label for="jump-master">总音量</label><output for="jump-master"></output></div><input id="jump-master" data-level="master" type="range" min="0" max="200" step="1"></div><div class="volume-control"><div class="row"><label for="jump-music">背景音乐</label><output for="jump-music"></output></div><input id="jump-music" data-level="music" type="range" min="0" max="200" step="1"></div><div class="volume-control"><div class="row"><label for="jump-sfx">游戏音效</label><output for="jump-sfx"></output></div><input id="jump-sfx" data-level="sfx" type="range" min="0" max="200" step="1"></div><p>手机的系统音量也会影响播放。</p></div><div class="settings-row"><div><strong>大笑模式</strong><p>蓄力时播放奶娃笑声</p></div><button type="button" data-option="laugh" aria-pressed="false">关闭</button></div><div class="settings-row"><div><strong>落点辅助</strong><p>蓄力时显示预计轨迹</p></div><button type="button" data-option="assist" aria-pressed="false">关闭</button></div><button type="button" class="done">返回游戏</button></section>';
  document.body.append(button,overlay);
  const sliders=overlay.querySelectorAll('[data-level]');
  const options={laugh:'#laugh-mode',assist:'#jump-assist'};
  function refresh(){
    for(const slider of sliders){slider.value=String(Math.round(levels[slider.dataset.level]*100));const output=overlay.querySelector('output[for="'+slider.id+'"]');output.value=slider.value+'%';output.textContent=output.value;}
    for(const [name,selector] of Object.entries(options)){
      const source=document.querySelector(selector), control=overlay.querySelector('[data-option="'+name+'"]');
      const on=source?.getAttribute('aria-pressed')==='true';control.disabled=!source;control.setAttribute('aria-pressed',String(on));control.textContent=on?'开启':'关闭';
    }
  }
  function close(){overlay.hidden=true;button.focus({preventScroll:true});}
  button.onclick=()=>{refresh();overlay.hidden=false;overlay.querySelector('.close').focus({preventScroll:true});};
  overlay.querySelector('.close').onclick=close;overlay.querySelector('.done').onclick=close;
  overlay.addEventListener('pointerdown',event=>{if(event.target===overlay)close();event.stopPropagation();});
  overlay.addEventListener('click',event=>event.stopPropagation());
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!overlay.hidden){event.preventDefault();close();}});
  for(const slider of sliders)slider.addEventListener('input',()=>{window.jumpAudio.setLevel(slider.dataset.level,Number(slider.value)/100);refresh();});
  for(const [name,selector] of Object.entries(options))overlay.querySelector('[data-option="'+name+'"]').onclick=()=>{document.querySelector(selector)?.click();refresh();};
})();
