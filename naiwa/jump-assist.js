(() => {
  const button = document.createElement('button');
  button.id = 'jump-assist';
  document.body.appendChild(button);
  let enabled = false;
  try { enabled = localStorage.getItem('naiwa-jump-assist') === 'on'; } catch {}
  function label() {
    button.setAttribute('aria-pressed', String(enabled));
    button.textContent = '落点辅助 · ' + (enabled ? '开' : '关');
  }
  label();
  button.onclick = () => {
    enabled = !enabled;
    label();
    try { localStorage.setItem('naiwa-jump-assist', enabled ? 'on' : 'off'); } catch {}
  };
  const layer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  layer.id = 'jump-guide';
  layer.setAttribute('aria-hidden','true');
  layer.innerHTML = '<path fill="none" stroke="#493523" stroke-width="4.5"/><path fill="none" stroke="#fff3bf" stroke-width="2.5" stroke-dasharray="5 4"/><ellipse rx="9" ry="5" fill="#ffe58b" stroke="#47331f" stroke-width="2"/>';
  document.body.appendChild(layer);
  let visible = false, last = 0;
  window.drawJumpGuide = function(game, T, rules, velocity, flightTime) {
    const show = enabled && game.stage === 'game' && game.bottle.status === 'prepare';
    if (visible !== show) { layer.style.display = show ? 'block' : 'none'; visible = show; }
    if (!show || performance.now() - last < 33) return;
    last = performance.now();
    const start = game.bottle.obj.position, target = game.nextBlock.obj.position;
    const direction = new T.Vector2(+(target.x-start.x).toFixed(2), +(target.z-start.z).toFixed(2)).normalize();
    const v = velocity((Date.now()-game.mouseDownTime)/1000);
    const end = flightTime(v.vy, +start.y.toFixed(2));
    if (!Number.isFinite(end)) { layer.style.visibility='hidden'; return; }
    layer.style.visibility='visible';
    const rect = game.renderer.domElement.getBoundingClientRect();
    const w = rect.width, h = rect.height, point = new T.Vector3();
    let path = '', x, y;
    for(let i=0;i<=20;i++) {
      const t = end*i/20;
      point.set(start.x+direction.x*v.vz*t, i===20 ? rules.BLOCK.height/2 : start.y+v.vy*t-rules.GAME.gravity*t*t/2, start.z+direction.y*v.vz*t).project(game.camera);
      x = (rect.left+(point.x+1)*w/2).toFixed(1); y = (rect.top+(1-point.y)*h/2).toFixed(1);
      path += (i ? 'L':'M')+x+' '+y;
    }
    layer.children[0].setAttribute('d',path);
    layer.children[1].setAttribute('d',path);
    layer.children[2].setAttribute('cx',x);
    layer.children[2].setAttribute('cy',y);
  };
})();
