(function () {
  const button = document.getElementById("laugh");
  const sound = new Audio("model-preview/laugh-button-ready.mp3");
  window.jumpAudio.register(sound);
  const clip=document.createElement('video');
  clip.id='laugh-original-clip';clip.muted=true;clip.playsInline=true;clip.setAttribute('playsinline','');clip.preload='none';clip.hidden=true;
  document.body.appendChild(clip);
  let clipRequested=false;
  // This optional, full-resolution clip is requested only after the player starts.
  window.loadLaughClip=function(){if(clipRequested)return;clipRequested=true;clip.src='model-preview/laugh-original.mp4';clip.preload='auto';clip.load();};
  function showClip(){
    if(!clipRequested || clip.readyState<2 || button.getAttribute('aria-pressed')!=='true')return;
    try{clip.currentTime=Math.min((sound.currentTime||0)+.82,Number.isFinite(clip.duration)?Math.max(.82,clip.duration-.1):Infinity);clip.hidden=false;const result=clip.play();if(result&&result.catch)result.catch(()=>{clip.hidden=true;});}catch(_){clip.hidden=true;}
  }
  clip.addEventListener('canplay',()=>{if(clip.hidden&&!sound.paused)showClip();});
  // Capture the browser clock before the game installs its timestamp-free frame queue.
  const requestLaughFrame = window.requestAnimationFrame.bind(window);
  const cancelLaughFrame = window.cancelAnimationFrame.bind(window);
  sound.preload = "auto";
  sound.load();
  sound.addEventListener("ended",stop);
  let avatar, character, frame, idleFrame;
  function idle(now) {
    if (avatar && character && button.getAttribute("aria-pressed") !== "true") {
      if (character.status === "stop") {
        const t = now / 1000, phase = t % 12;
        if (phase < 6) { const breath = Math.sin(t * 2.2); avatar.rotation.x = .025 * breath; avatar.rotation.z = 0; avatar.rotation.y = 0; avatar.scale.set(1 + .012 * breath, 1 - .018 * breath, 1 + .012 * breath); }
        else { const sway = Math.sin((phase - 6) * 1.5); avatar.rotation.x = 0; avatar.rotation.z = .055 * sway; avatar.rotation.y = .12 * sway; avatar.scale.set(1, 1, 1); }
      } else { avatar.rotation.set(0, 0, 0); avatar.scale.set(1, 1, 1); }
    }
    idleFrame = requestLaughFrame(idle);
  }
  function stop() {
    cancelLaughFrame(frame);
    sound.pause();
    clip.pause();clip.hidden=true;
    if (avatar) { avatar.rotation.x = 0; avatar.scale.set(1,1,1); }
    button.textContent = "大笑";
    button.setAttribute("aria-pressed","false");
  }
  window.bindLaughAvatar = function (mesh, owner) { stop(); avatar = mesh; character = owner; button.disabled = false; if (!idleFrame) idleFrame = requestLaughFrame(idle); };
  function toggleLaugh() {
    if (button.getAttribute("aria-pressed")==="true") { stop(); return; }
    button.textContent="停下"; button.setAttribute("aria-pressed","true");
    sound.currentTime = 0;
    showClip();
    sound.play().catch(error => { if (error.name !== "AbortError") stop(); });
    function animate() {
      const t = sound.currentTime;
      const remaining = Number.isFinite(sound.duration) ? sound.duration - t : Infinity;
      const envelope = Math.max(0, Math.min(1,t*6,remaining*5));
      const bounce = Math.abs(Math.sin(t*11))*envelope;
      avatar.rotation.x=(0.18*envelope+0.25*bounce);
      avatar.scale.set(1+0.035*bounce,1-0.12*bounce,1+0.04*bounce);
      frame=requestLaughFrame(animate);
    }
    animate();
  }
  button.addEventListener("pointerdown",event => {
    if (event.isPrimary && event.button === 0) toggleLaugh();
  });
  button.addEventListener("click",event => {
    if (event.detail === 0) toggleLaugh();
  });
  for(const name of ["pointerdown","pointerup","mousedown","mouseup","touchstart","touchend","click"]) button.addEventListener(name,e=>e.stopPropagation());
  let serial = 0, cubeCount = 0;
  const prints = new Map();
  function printEmote(T, face, entry) {
    let map = prints.get(entry.id);
    if (!map) {
      map = new T.TextureLoader().load("model-preview/emotes/" + entry.id + ".webp");
      map.repeat.set(1 / entry.cols, 1 / entry.rows);
      prints.set(entry.id, map);
    }
    const ink = new T.MeshBasicMaterial({map, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1});
    const print = new T.Mesh(new T.PlaneGeometry(.84,.84), ink);
    print.rotation.order = "YXZ";
    print.rotation.y = 0;
    print.rotation.x = -Math.PI/2;
    print.position.y = .002;
    if (entry.ends.length > 1) print.onBeforeRender = function () {
      const elapsed = performance.now() % entry.ends[entry.ends.length - 1];
      const frame = entry.ends.findIndex(end => elapsed < end);
      map.offset.set(frame % entry.cols / entry.cols, 1 - (1 + Math.floor(frame / entry.cols)) / entry.rows);
    };
    face.add(print);
  }
  let roundShadowMaterial;
  function fitFigureShadow(T, pad, diameter, x, z, bottom) {
    if (!roundShadowMaterial) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 128;
      const ctx = canvas.getContext("2d");
      const shade = ctx.createRadialGradient(64,64,0,64,64,63);
      shade.addColorStop(0,"rgba(58,53,53,0.35)");
      shade.addColorStop(.72,"rgba(58,53,53,0.24)");
      shade.addColorStop(1,"rgba(58,53,53,0)");
      ctx.fillStyle = shade;
      ctx.fillRect(0,0,128,128);
      const texture = new T.Texture(canvas);
      texture.needsUpdate = true;
      roundShadowMaterial = new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
    }
    const shadow = pad.shadow;
    shadow.geometry = new T.PlaneGeometry(diameter*1.16,diameter*.97);
    shadow.material = roundShadowMaterial;
    shadow.scale.set(1,1,1);
    shadow.position.set(x-diameter*.07,Math.min(shadow.position.y,bottom-.025),z-diameter*.06);
    shadow.initScale = 1;
    shadow.initZ = shadow.position.z;
    shadow.updateMatrix();
  }
  window.decorateMilkPad = function (T, pad) {
    const bounds = new T.Box3().setFromObject(pad.hitObj);
    const width = bounds.max.x - bounds.min.x, depth = bounds.max.z - bounds.min.z;
    if (!(width > 0 && depth > 0)) return;
    const shell = new T.Object3D(), face = new T.Object3D();
    shell.position.set((bounds.max.x+bounds.min.x)/2,bounds.max.y,(bounds.max.z+bounds.min.z)/2);
    // Use one horizontal diameter even when the underlying landing block is rectangular.
    const diameter = Math.min(width, depth);
    shell.scale.set(diameter, diameter * .65, diameter);
    face.rotation.y = -Math.PI/4;
    shell.add(face);
    function mesh(geo,color) {
      const m = new T.Mesh(geo,new T.MeshLambertMaterial({color:color}));
      face.add(m); return m;
    }
    function oval(x,y,z,a,b,c,color) {
      const m=mesh(new T.SphereGeometry(1,20,12),color);
      m.position.set(x,y,z); m.scale.set(a,b,c); return m;
    }
    function turn(profile,color) {
      const g=new T.Geometry(), steps=40;
      profile.forEach(([radius,y],j)=>{
        for(let i=0;i<steps;i++){
          const t=i*Math.PI*2/steps;
          g.vertices.push(new T.Vector3(radius*Math.cos(t),y,radius*Math.sin(t)));
          if(j>0){
            const a=(j-1)*steps+i,b=(j-1)*steps+(i+1)%steps;
            g.faces.push(new T.Face3(a,a+steps,b),new T.Face3(b,a+steps,b+steps));
          }
        }
      });
      g.computeFaceNormals();g.computeVertexNormals();return mesh(g,color);
    }
    function stroke(points,r,color) {
      points.forEach((p,i)=>{
        oval(...p,r,r,r,color);
        if(!i)return;
        const a=new T.Vector3(...points[i-1]),b=new T.Vector3(...p),axis=b.clone().sub(a);
        const link=mesh(new T.CylinderGeometry(r,r,axis.length(),12),color);
        link.position.copy(a.add(b).multiplyScalar(.5));
        link.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
      });
    }
    const slot=serial++ % 8, yellow=0xffc64d;
    const hideOld=()=>pad.obj.traverse(node=>{if(node instanceof T.Mesh && node!==pad.shadow)node.layers.set(31);});
    if ([0,2,4].includes(slot)) {
      const name=["blank-stare","surprised","heart-hug"][slot/2];
      window.loadMilkFigure(T,name).then(figure=>{
        const bounds=new T.Box3().setFromObject(figure);
        const size=bounds.max.clone().sub(bounds.min);
        const factor=.94/Math.max(size.x,size.z);
        figure.scale.set(factor,factor/.65,factor);
        figure.position.y=-bounds.max.y*factor/.65;
        face.add(figure);hideOld();pad.body.add(shell);
        const figureBottom = pad.body.position.y + shell.position.y - size.y*factor*diameter;
        fitFigureShadow(T,pad,diameter,shell.position.x,shell.position.z,figureBottom);
      }).catch(console.error);
      return;
    }
    if ([1,3,5].includes(slot)) {
      // Read the same local vertices used by getVertices() for landing tests.
      const source = pad.geometry || pad.hitObj.geometry;
      const ids = pad.radiusSegments === 4 ? [0,1,4,5] :
        Array.from({length:pad.radiusSegments}, (_, i) => i);
      const rim = ids.map(i => source.vertices[i]);
      const center = rim.reduce((sum,v) => sum.add(v),new T.Vector3()).multiplyScalar(1/rim.length);
      rim.sort((a,b) => Math.atan2(a.z-center.z,a.x-center.x) - Math.atan2(b.z-center.z,b.x-center.x));
      const top = Math.max(...rim.map(v => v.y));
      const floor = Math.min(top-.01,pad.shadow.position.y-pad.body.position.y+.025);
      const solid = new T.Geometry(), count = rim.length;
      for (const y of [top,floor]) for (const v of rim) solid.vertices.push(new T.Vector3(v.x,y,v.z));
      for (let i=0;i<count;i++) {
        const j=(i+1)%count;
        if(i>0 && i<count-1) solid.faces.push(new T.Face3(0,j,i),new T.Face3(count,count+i,count+j));
        solid.faces.push(new T.Face3(i,j,count+i),new T.Face3(j,count+j,count+i));
      }
      solid.computeFaceNormals();
      const palette = [0x86cfbc,0xeaa4af,0x9dbbe7,0xc9afe6,0xf4b48c,0xf2ce72,0xa8cf90];
      const index = cubeCount++;
      const block = new T.Mesh(solid,new T.MeshLambertMaterial({color:palette[index % palette.length]}));
      const edge = rim[1].clone().sub(rim[0]);
      const size = count === 4 ? Math.min(Math.hypot(edge.x,edge.z), Math.hypot(rim[2].x-rim[1].x,rim[2].z-rim[1].z)) :
        Math.min(...rim.map(v => Math.hypot(v.x-center.x,v.z-center.z))) * Math.SQRT2;
      const decal = new T.Object3D();
      decal.position.set(center.x,top+.002,center.z);
      decal.scale.set(size,1,size);
      if(count===4) decal.rotation.y = -Math.atan2(edge.z,edge.x);
      // Keep the print upright along the nearest top edge in the fixed camera view.
      if(count===4) decal.rotation.y -= Math.round(decal.rotation.y/(Math.PI/2))*Math.PI/2;
      printEmote(T,decal,milkEmotes[index % milkEmotes.length]);
      block.add(decal);
      hideOld();pad.hitObj.add(block);return;
    }
    const cup=slot===6;
    fitFigureShadow(T,pad,diameter,shell.position.x,shell.position.z,
      pad.body.position.y+shell.position.y-shell.scale.y*(cup?1.06:1));
    if(cup) {
      turn([[.01,-.83],[.27,-.83],[.37,-.76],[.43,-.58],[.46,-.29],[.47,-.07],[.465,-.025],[.45,0],[.42,0],[.405,-.025],[.398,-.11]],yellow);
      oval(0,-.075,0,.405,.026,.405,0x986136);
      for(let i=0;i<9;i++) {
        const theta=i*2.4, radius=.12+.026*(i%7);
        oval(Math.cos(theta)*radius,-.05,Math.sin(theta)*radius,.045,.009,.019,0x6e783a).rotation.y=theta;
      }
      for(const side of [-1,1]) {
        oval(side*.20,-.89,.06,.105,.14,.115,0xe8ad46);
        oval(side*.20,-.99,.12,.12,.065,.14,0x514231);
        stroke([[side*.40,-.39,.12],[side*.42,-.49,.21],[side*.31,-.58,.34],[side*.16,-.59,.414]],.062,yellow);
        oval(side*.13,-.59,.419,.09,.068,.06,0x564530);
      }
      oval(0,-.43,.451,.095,.079,.019,0x5d3528);
    } else {
      turn([[.01,-1],[.25,-.99],[.40,-.90],[.48,-.74],[.50,-.56],[.48,-.39],[.43,-.24],[.35,-.11],[.26,-.036],[.17,0],[.01,0]],0xffce58);
      stroke([[-.09,-.46,.486],[0,-.477,.499],[.09,-.46,.486]],.009,0x704327);
    }
    for(const side of [-1,1]) {
      const x=side*.143, y=cup?-.245:-.31, z=cup?.437:.425;
      const iris=oval(x,y,z,.075,.095,.035,0x91bf61);
      iris.rotation.x=-.27;
      oval(x,y-.004,z+.030,.041,.057,.018,0x171c12);
    }
    pad.obj.traverse(function(node) { if (node instanceof T.Mesh && node !== pad.shadow) node.layers.set(31); });
    pad.hitObj.visible=false;
    pad.body.add(shell);
  };
})();



window.bindChargeSounds = function(intro, loop) {
  const toggle = document.getElementById('laugh-mode');
  const normal = [intro.src, loop.src];
  const originalPlay = intro.play.bind(intro);
  const originalStop = intro.stop.bind(intro);
  let enabled = false, chargeTimer, pendingSeek;
  function endCharge() {
    clearInterval(chargeTimer);
    chargeTimer = undefined;
    if (pendingSeek) intro.removeEventListener('loadedmetadata', pendingSeek);
    pendingSeek = undefined;
  }
  intro.stop = function() { endCharge(); return originalStop(); };
  intro.play = function() {
    endCharge();
    if (enabled) {
      // The original recording lasts about 16.5 s after its silent lead-in.
      // Pick a fresh starting point for each charge instead of repeating its opening.
      const position = Math.random();
      const seek = () => {
        pendingSeek = undefined;
        const length = Number.isFinite(intro.duration) ? intro.duration : 16.5;
        try { intro.currentTime = position * Math.max(0, length - 0.5); } catch (_) {}
      };
      if (intro.readyState >= 1) seek();
      else { pendingSeek = seek; intro.addEventListener('loadedmetadata', seek, {once:true}); }
      // One roll per press: surprise variations occur about 2/3 of the time.
      const surprise = Math.random() < 2 / 3;
      const kind = surprise ? Math.floor(Math.random() * 4) : -1;
      const rate = kind === 0 ? 0.5 : kind === 1 ? 2 : kind === 2 ? 0.75 : kind === 3 ? 1.3 : 1;
      const speedOnly = kind >= 2;
      intro.preservesPitch = speedOnly;
      intro.mozPreservesPitch = speedOnly;
      intro.webkitPreservesPitch = speedOnly;
      intro.volume = 1;
      const start = performance.now();
      const update = () => {
        const strength = Math.min((performance.now() - start) / 1800, 1);
        intro.playbackRate = rate * (1 + 0.06 * strength);
      };
      update();
      chargeTimer = setInterval(update, 100);
    } else {
      intro.playbackRate = 1;
      intro.volume = 1;
      intro.preservesPitch = true;
    }
    return originalPlay();
  };
  function change(enabled) {
    [intro,loop].forEach((audio,index) => {
      audio.stop();
      audio.preload = 'auto';
      audio.src = enabled ? 'model-preview/laugh-charge-ready.mp3' : normal[index];
      audio.load();
    });
    intro.loop = enabled;
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.textContent = '大笑模式 · ' + (enabled ? '开' : '关');
  }
  try { enabled = localStorage.getItem('milk-laugh-charge') === '1'; } catch {}
  change(enabled);
  toggle.onclick = () => {
    enabled = !enabled;
    change(enabled);
    try { localStorage.setItem('milk-laugh-charge',enabled ? '1' : '0'); } catch {}
  };
};
