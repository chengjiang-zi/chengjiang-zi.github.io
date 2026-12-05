(() => {
  const assets=["res/0.png","res/1.png","res/2.png","res/3.png","res/4.png","res/5.png","res/6.png","res/7.png","res/8.png","res/9.png","res/ava.png","res/ava_b.png","res/ava_big1.png","res/ava_lookers.png","res/ava_rank.png","res/bag.png","res/bottom.png","res/box_bottom.png","res/box_middle.png","res/box_top.png","res/btn.png","res/btn_bg_g.png","res/btn_bg_h.png","res/btn_iplay.png","res/changlle_share.png","res/clock.png","res/close.png","res/combo1.mp3","res/combo2.mp3","res/combo3.mp3","res/combo4.mp3","res/combo5.mp3","res/combo6.mp3","res/combo7.mp3","res/combo8.mp3","res/cylinder_shadow.png","res/desk_shadow.png","res/dict.png","res/disk.png","res/disk_dark.png","res/disk_light.png","res/door.png","res/emotion.png","res/express.png","res/fail.png","res/fall.mp3","res/fall_2.mp3","res/flower.png","res/flower_small.png","res/game.png","res/gift.png","res/glow_bag.png","res/gold.png","res/golf_bottom.png","res/golf_top.png","res/gray.png","res/green.png","res/green_face.png","res/head.png","res/high_rank.png","res/high_score.png","res/high_score_week.png","res/i.png","res/icon.mp3","res/indoor.png","res/l_arr.png","res/medicine.png","res/money.png","res/music_icon.png","res/music_icon_two.png","res/new.png","res/noplay.png","res/num.ttf","res/number.png","res/observShare.png","res/paper_bottom.png","res/paper_top.png","res/papper_bottom.png","res/perfect.mp3","res/play.png","res/point.png","res/pop.mp3","res/pure_share.png","res/r_arr.png","res/r_arr1.png","res/rank.png","res/record.png","res/replay.png","res/right_arr_g.png","res/scale_intro.mp3","res/scale_loop.mp3","res/second_door.png","res/shadow.png","res/sing.mp3","res/sing.png","res/start.mp3","res/stool.png","res/stool_shadow.png","res/store.mp3","res/store_bottom.png","res/store_top.png","res/stripe.png","res/suc.png","res/success.mp3","res/tired.png","res/tit.png","res/title.png","res/top.png","res/water.mp3","res/well.png","res/westore.png","res/westore_desk.png","res/white.png","res/white_face.png","model-preview/blank-stare.glb","model-preview/heart-hug.glb","model-preview/surprised.glb","model-preview/emotes/0005.webp","model-preview/emotes/0053.webp","model-preview/emotes/0204.webp","model-preview/emotes/0590.webp","model-preview/emotes/0734.webp","model-preview/emotes/1069.webp","model-preview/emotes/1089.webp","model-preview/emotes/1136.webp","model-preview/emotes/1165.webp","model-preview/emotes/1168.webp","model-preview/emotes/1194.webp","model-preview/emotes/1318.webp","model-preview/emotes/1567.webp","model-preview/emotes/6a040e71f9b2.webp","model-preview/emotes/8b65f3ff8b38.webp","model-preview/laugh-button-ready.mp3","model-preview/laugh-charge-ready.mp3","model-preview/jump-loading-art.webp"];
  const overlay=document.getElementById('jump-loading'), bar=overlay.querySelector('progress'), text=overlay.querySelector('[data-status]'), detail=overlay.querySelector('[data-detail]'), retry=overlay.querySelector('[data-retry]');
  let complete=0, engineReady=false, failed=false, next=0;
  const total=assets.length+1;
  const pending = new Set(assets);
  let engineTimer;
  function reportPending() {
    if (failed) return;
    if (pending.size === 1) detail.textContent = '正在下载 ' + [...pending][0].split('/').pop();
    if (pending.size === 0 && complete < total) {
      detail.textContent = engineReady ? '正在准备数字图集' : '资源已下载，正在启动游戏';
      clearTimeout(engineTimer);
      engineTimer = setTimeout(() => {
        if (complete < total) fail('启动时间过长，请点重试重新进入');
      }, 30000);
    }
  }
  function update(){if(failed)return;bar.value=complete;bar.max=total;text.textContent='正在加载 '+complete+' / '+total;}
  function fail(message){if(failed)return;failed=true;text.textContent='加载失败';detail.textContent=typeof message==='string'?message:'请检查网络后重试';retry.hidden=false;}
  function finish(){if(!failed&&engineReady&&complete===total){clearTimeout(engineTimer);overlay.hidden=true;document.querySelector('#milk-menu .play').disabled=false;}}
  window.jumpLoader={gameReady(){if(engineReady)return;engineReady=true;setTimeout(checkRemaining,0);reportPending();window.milkDigits.ready.then(()=>{complete++;update();finish();},fail);}};
  retry.onclick=()=>location.reload();
  window.addEventListener('error',event=>{if(event.target instanceof HTMLScriptElement || event.error)fail();},true);
  window.addEventListener('unhandledrejection',fail);
  const pathsByURL = new Map(assets.map(path => [new URL(path, document.baseURI).href, path]));
  function settled(path) {
    if (!pending.delete(path)) return;
    complete++;
    update();
    reportPending();
    finish();
  }
  function record(entries) {
    for (const entry of entries) {
      const path = pathsByURL.get(entry.name);
      // Partial/range responses and entries without a verified success status
      // still pass through the ordinary HTTP-cache-backed verification.
      if (path && entry.responseStatus === 200 && entry.decodedBodySize > 0) settled(path);
    }
  }
  let observer;
  if (window.PerformanceObserver) {
    try {
      observer = new PerformanceObserver(list => record(list.getEntries()));
      observer.observe({entryTypes:['resource']});
    } catch (_) { observer = null; }
  }
  function collectCompleted() {
    if (window.performance && performance.getEntriesByType) record(performance.getEntriesByType('resource'));
  }
  // The verifier and the model parser share the same in-flight download.
  const models = new Map();
  window.loadJumpModelBytes = function(path) {
    if (!models.has(path)) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);
      const bytes = fetch(path, {signal:controller.signal}).then(response => {
        if (!response.ok) throw Error('HTTP ' + response.status);
        return response.arrayBuffer();
      }).then(buffer => {
        settled(path);
        return buffer;
      }).catch(error => {
        models.delete(path);
        throw error;
      }).finally(() => clearTimeout(timeout));
      models.set(path, bytes);
    }
    return models.get(path);
  };
  async function worker(){
    while(!failed){
      const path=assets[next++];
      if (!path) return;
      if (!pending.has(path)) continue;
      if (path.endsWith('.glb')) {
        try { await window.loadJumpModelBytes(path); } catch (_) { fail(); return; }
        continue;
      }
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),30000);
      try {
        const response=await fetch(path,{signal:controller.signal,cache:'force-cache'});
        if(!response.ok) throw Error('HTTP '+response.status);
        await response.arrayBuffer();
        settled(path);
      } catch(_) { fail();return; }
      finally {clearTimeout(timeout);}
    }
  }
  let checking=false;
  function checkRemaining(){
    if(checking)return;
    checking=true;
    collectCompleted();
    Promise.all(Array.from({length:6},worker)).finally(()=>observer && observer.disconnect());
  }
  update();
  detail.textContent='资源准备完成后即可开始';
  collectCompleted();
  // Give the game's own requests priority. The timer also covers engines
  // that must finish fetching assets before they can announce readiness.
  setTimeout(checkRemaining,3500);
})();
