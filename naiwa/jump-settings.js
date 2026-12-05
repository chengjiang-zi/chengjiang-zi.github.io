(() => {
  const key='naiwa-jump-volume';
  let volume=1;
  try { const saved=localStorage.getItem(key); if(saved!==null && Number.isFinite(Number(saved)))volume=Math.max(0,Math.min(1,Number(saved))); } catch (_) {}
  const audios=new Map();
  const native=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'volume');
  function apply(audio,base){native.set.call(audio,Math.max(0,Math.min(1,base*volume)));}
  window.jumpAudio={
    register(audio){
      if(audios.has(audio))return audio;
      let base=native.get.call(audio);
      Object.defineProperty(audio,'volume',{configurable:true,get:()=>base,set:value=>{base=Math.max(0,Math.min(1,Number(value)||0));audios.set(audio,base);apply(audio,base);}});
      audios.set(audio,base);apply(audio,base);return audio;
    },
    unregister(audio){audios.delete(audio);},
    setVolume(value){volume=Math.max(0,Math.min(1,Number(value)||0));for(const [audio,base] of audios)apply(audio,base);try{localStorage.setItem(key,String(volume));}catch(_){}},
    getVolume(){return volume;}
  };
  const button=document.createElement('button');
  button.id='jump-settings-open';button.type='button';button.textContent='设置';button.setAttribute('aria-haspopup','dialog');
  const overlay=document.createElement('div');overlay.id='jump-settings-overlay';overlay.hidden=true;
  overlay.innerHTML='<section role="dialog" aria-modal="true" aria-labelledby="jump-settings-title"><header><div><h2 id="jump-settings-title">设置</h2><p>声音与辅助</p></div><button type="button" class="close" aria-label="关闭设置">关闭</button></header><div class="volume"><div class="row"><label for="jump-volume">游戏音量</label><output for="jump-volume"></output></div><input id="jump-volume" type="range" min="0" max="100" step="1"><p>手机的系统音量也会影响播放。</p></div><div class="settings-row"><div><strong>大笑模式</strong><p>蓄力时播放奶娃笑声</p></div><button type="button" data-option="laugh" aria-pressed="false">关闭</button></div><div class="settings-row"><div><strong>落点辅助</strong><p>蓄力时显示预计轨迹</p></div><button type="button" data-option="assist" aria-pressed="false">关闭</button></div><button type="button" class="done">返回游戏</button></section>';
  document.body.append(button,overlay);
  const slider=overlay.querySelector('#jump-volume'),output=overlay.querySelector('output');
  const options={laugh:'#laugh-mode',assist:'#jump-assist'};
  function refresh(){
    slider.value=String(Math.round(volume*100));output.value=slider.value+'%';output.textContent=output.value;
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
  slider.addEventListener('input',()=>{window.jumpAudio.setVolume(Number(slider.value)/100);refresh();});
  for(const [name,selector] of Object.entries(options))overlay.querySelector('[data-option="'+name+'"]').onclick=()=>{document.querySelector(selector)?.click();refresh();};
})();
