(() => {
  const assets=["res/0.png","res/1.png","res/2.png","res/3.png","res/4.png","res/5.png","res/6.png","res/7.png","res/8.png","res/9.png","res/ava.png","res/ava_b.png","res/ava_big1.png","res/ava_lookers.png","res/ava_rank.png","res/bag.png","res/bottom.png","res/box_bottom.png","res/box_middle.png","res/box_top.png","res/btn.png","res/btn_bg_g.png","res/btn_bg_h.png","res/btn_iplay.png","res/changlle_share.png","res/clock.png","res/close.png","res/combo1.mp3","res/combo2.mp3","res/combo3.mp3","res/combo4.mp3","res/combo5.mp3","res/combo6.mp3","res/combo7.mp3","res/combo8.mp3","res/cylinder_shadow.png","res/desk_shadow.png","res/dict.png","res/disk.png","res/disk_dark.png","res/disk_light.png","res/door.png","res/emotion.png","res/express.png","res/fail.png","res/fall.mp3","res/fall_2.mp3","res/flower.png","res/flower_small.png","res/game.png","res/gift.png","res/glow_bag.png","res/gold.png","res/golf_bottom.png","res/golf_top.png","res/gray.png","res/green.png","res/green_face.png","res/head.png","res/high_rank.png","res/high_score.png","res/high_score_week.png","res/i.png","res/icon.mp3","res/indoor.png","res/l_arr.png","res/medicine.png","res/money.png","res/music_icon.png","res/music_icon_two.png","res/new.png","res/noplay.png","res/num.ttf","res/number.png","res/observShare.png","res/paper_bottom.png","res/paper_top.png","res/papper_bottom.png","res/perfect.mp3","res/play.png","res/point.png","res/pop.mp3","res/pure_share.png","res/r_arr.png","res/r_arr1.png","res/rank.png","res/record.png","res/replay.png","res/right_arr_g.png","res/scale_intro.mp3","res/scale_loop.mp3","res/second_door.png","res/shadow.png","res/sing.mp3","res/sing.png","res/start.mp3","res/stool.png","res/stool_shadow.png","res/store.mp3","res/store_bottom.png","res/store_top.png","res/stripe.png","res/suc.png","res/success.mp3","res/tired.png","res/tit.png","res/title.png","res/top.png","res/water.mp3","res/well.png","res/westore.png","res/westore_desk.png","res/white.png","res/white_face.png","model-preview/blank-stare.glb","model-preview/heart-hug.glb","model-preview/surprised.glb","model-preview/laugh-full.mp3","model-preview/play-qr.png","model-preview/emotes/0005.webp","model-preview/emotes/0053.webp","model-preview/emotes/0204.webp","model-preview/emotes/0590.webp","model-preview/emotes/0734.webp","model-preview/emotes/1069.webp","model-preview/emotes/1089.webp","model-preview/emotes/1136.webp","model-preview/emotes/1165.webp","model-preview/emotes/1168.webp","model-preview/emotes/1194.webp","model-preview/emotes/1318.webp","model-preview/emotes/1567.webp","model-preview/emotes/6a040e71f9b2.webp","model-preview/emotes/8b65f3ff8b38.webp","model-preview/naiwa-digits-ai.png","model-preview/laugh-button-ready.mp3","model-preview/laugh-charge-ready.mp3"];
  const overlay=document.getElementById('jump-loading'), bar=overlay.querySelector('progress'), text=overlay.querySelector('[data-status]'), detail=overlay.querySelector('[data-detail]'), retry=overlay.querySelector('[data-retry]');
  const digitImage=new Image();
  window.milkDigitReady=new Promise((resolve,reject)=>{digitImage.onload=()=>resolve(digitImage);digitImage.onerror=()=>reject(new Error('数字素材加载失败'));});
  window.milkDigitReady.catch(()=>{});
  digitImage.src='model-preview/naiwa-digits-ai.png';
  let complete=0, engineReady=false, failed=false, next=0;
  const total=assets.length+1;
  function update(){bar.value=complete;bar.max=total;text.textContent='正在加载 '+complete+' / '+total;}
  function fail(){if(failed)return;failed=true;text.textContent='加载失败';detail.textContent='请检查网络后重试';retry.hidden=false;}
  function finish(){if(!failed&&engineReady&&complete===total){overlay.hidden=true;document.querySelector('#milk-menu .play').disabled=false;}}
  window.jumpLoader={gameReady(){if(engineReady)return;engineReady=true;complete++;update();finish();}};
  retry.onclick=()=>location.reload();
  window.addEventListener('error',event=>{if(event.target instanceof HTMLScriptElement || event.error)fail();},true);
  window.addEventListener('unhandledrejection',fail);
  async function worker(){
    while(!failed){
      const i=next++;if(i>=assets.length)return;
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),30000);
      try{if(assets[i]==='model-preview/naiwa-digits-ai.png'){await Promise.race([window.milkDigitReady,new Promise((_,reject)=>controller.signal.addEventListener('abort',()=>reject(new Error('timeout')),{once:true}))]);}else{const response=await fetch(assets[i],{signal:controller.signal});if(!response.ok)throw Error('HTTP '+response.status);await response.arrayBuffer();}complete++;update();finish();}
      catch(_){fail();return;}finally{clearTimeout(timeout);}
    }
  }
  update();detail.textContent='资源准备完成后即可开始';
  for(let i=0;i<8;i++)worker();
})();
