/* Browser host for the unmodified WeChat game bundle. */
(function () {
  const canvas = document.getElementById('game-canvas');
  window.canvas = canvas;
  window.GameGlobal = window;
  // The bundle includes its own mini-game DOM adapter. A browser already has one.
  GameGlobal.__isAdapterInjected = true;
  const modules = {};
  window.define = (name, factory) => { modules[name] = { factory, exports: {}, loaded: false }; };
  window.require = name => { const m = modules[name]; if (!m) throw Error('Missing module: ' + name); if (!m.loaded) { m.loaded = true; m.factory(window.require, m, m.exports); } return m.exports; };
  const noop = () => {};
  const done = (o, result = {}) => { if (o && o.success) setTimeout(() => o.success(result), 0); };
  const prefix = 'weapp-jump:';
  function audio() {
    const a = new Audio();
    window.jumpAudio.register(a);
    a.onCanplay = fn => a.addEventListener('canplay', fn);
    a.onPlay = fn => a.addEventListener('play', fn);
    a.onEnded = fn => a.addEventListener('ended', fn);
    a.onError = fn => a.addEventListener('error', fn);
    a.seek = t => { try { a.currentTime = t; } catch (_) {} };
    a.stop = () => { a.pause(); a.seek(0); };
    a.destroy = () => { window.jumpAudio.unregister(a); a.pause(); a.removeAttribute('src'); a.load(); };
    const play = a.play.bind(a); a.play = () => { const p = play(); if (p && p.catch) p.catch(noop); };
    return a;
  }
  const listeners = {start:[], move:[], end:[], cancel:[]};
  function emit(type, ev) {
    const rect = canvas.getBoundingClientRect();
    const point = { identifier: ev.pointerId || 0, clientX: ev.clientX - rect.left, clientY: ev.clientY - rect.top, pageX: ev.clientX - rect.left, pageY: ev.clientY - rect.top };
    const ended = type === 'end' || type === 'cancel';
    const e = { touches: ended ? [] : [point], changedTouches: [point], timeStamp: ev.timeStamp };
    listeners[type].forEach(fn => fn(e));
  }
  function mouseTouch(type, e) {
    if (e.pointerType !== 'mouse') return;
    try {
      const point = new Touch({identifier: 1, target: canvas, clientX: e.clientX, clientY: e.clientY, pageX: e.pageX, pageY: e.pageY});
      const end = type === 'touchend' || type === 'touchcancel';
      canvas.dispatchEvent(new TouchEvent(type, {bubbles:true, cancelable:true, touches:end ? [] : [point], targetTouches:end ? [] : [point], changedTouches:[point]}));
    } catch (_) { /* WX listeners were already notified by emit(). */ }
  }
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); emit('start',e); mouseTouch('touchstart',e); });
  canvas.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') { emit('move',e); mouseTouch('touchmove',e); } });
  canvas.addEventListener('pointerup', e => { emit('end',e); mouseTouch('touchend',e); });
  canvas.addEventListener('pointercancel', e => { emit('cancel',e); mouseTouch('touchcancel',e); });
  window.wx = {
    getSystemInfoSync: () => ({ screenWidth: Math.min(innerWidth, innerHeight), screenHeight: Math.max(innerWidth, innerHeight), windowWidth: innerWidth, windowHeight: innerHeight, devicePixelRatio: Math.min(devicePixelRatio || 1, 2), platform:'browser', model:'Browser', system:'Browser', version:'1.0', SDKVersion:'2.0', benchmarkLevel: 10 }),
    getLaunchOptionsSync: () => ({scene: 1001, query: {}}),
    createCanvas: () => Object.create(Object.create({})), createImage: () => new Image(), createInnerAudioContext: audio,
    loadFont: path => { const font = new FontFace('jump-numbers', `url(${path})`); font.load().then(f => document.fonts.add(f)).catch(noop); return 'jump-numbers'; },
    onTouchStart: f => listeners.start.push(f), onTouchMove: f => listeners.move.push(f), onTouchEnd: f => listeners.end.push(f), onTouchCancel: f => listeners.cancel.push(f),
    onShow: noop, onHide: noop, onError: noop, onAudioInterruptionBegin: noop,
    getStorageSync: key => { try { return JSON.parse(localStorage.getItem(prefix + key)); } catch (_) { return ''; } },
    setStorageSync: (key, value) => localStorage.setItem(prefix + key, JSON.stringify(value)),
    setStorage: o => { wx.setStorageSync(o.key, o.data); done(o); },
    removeStorageSync: key => localStorage.removeItem(prefix + key), removeStorage: o => { wx.removeStorageSync(o.key); done(o); },
    clearStorageSync: () => Object.keys(localStorage).filter(k => k.startsWith(prefix)).forEach(k => localStorage.removeItem(k)),
    getStorageInfoSync: () => ({keys: Object.keys(localStorage).filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length)), currentSize:0, limitSize: 10240}),
    login: o => done(o, {code:'local-browser-session'}),
    request: o => { setTimeout(() => { if (/wxagame_settlement/.test(o.url)) { const result = {statusCode:200, data:{base_resp:{errcode:0}}}; if (o.success) o.success(result); if (o.complete) o.complete(result); } else { const result = {errMsg:'request:fail offline browser mode'}; if (o.fail) o.fail(result); if (o.complete) o.complete(result); } },0); return {abort:noop}; },
    getNetworkType: o => done(o,{networkType:'none'}),
    showModal: o => done(o,{confirm:true,cancel:false}), showLoading: noop, hideLoading: noop, setKeepScreenOn: noop, triggerGC: noop,
    updateShareMenu: o => done(o), shareAppMessage: noop, getShareInfo: o => { if (o.fail) o.fail({errMsg:'unavailable'}); },
    connectSocket: noop, sendSocketMessage: noop, closeSocket: noop, onSocketOpen: noop, onSocketClose: noop, onSocketMessage: noop, onSocketError: noop, exitMiniProgram: noop
  };
})();
