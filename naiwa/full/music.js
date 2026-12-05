window.MilkMusic = (() => {
  let context, gain, source, selected, level = 0.2, revision = 0;
  const decoded = new Map();
  function volume(value) {
    level = value;
    if (gain) gain.gain.setTargetAtTime(value,context.currentTime,.04);
  }
  async function play() {
    const ticket = ++revision, name = selected;
    if (!name || !context || context.state !== 'running') return;
    try {
      if (!decoded.has(name)) decoded.set(name,fetch('music/'+name+'.mp3')
        .then(r=>{if(!r.ok) throw Error('music '+r.status);return r.arrayBuffer();})
        .then(bytes=>context.decodeAudioData(bytes)));
      const buffer = await decoded.get(name);
      if (ticket !== revision || name !== selected) return;
      if (source) source.stop();
      source = context.createBufferSource();
      source.buffer=buffer; source.loop=true; source.connect(gain); source.start();
    } catch {decoded.delete(name);}
  }
  function unlock() {
    if (!context) {
      context = new (window.AudioContext || window.webkitAudioContext)();
      gain = context.createGain();gain.gain.value=level;gain.connect(context.destination);
    }
    if(context.state !== 'running') context.resume().then(()=>{if(!source)play();}).catch(()=>{});
    else if(!source) play();
  }
  for(const event of ['pointerdown','pointerup','keydown']) document.addEventListener(event,unlock,true);
  return {volume,track(name,value){selected=name;volume(value);play();},stop(seconds){
    selected=null;revision++;
    if(source){gain.gain.setTargetAtTime(0,context.currentTime,Math.max(.01,seconds/4));source.stop(context.currentTime+seconds);source=null;}
  }};
})();
