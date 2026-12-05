/* Deterministic actions let every seat replay the same roll and move. */
(() => {
  const trackLength = 52, finish = 57;
  const colors = ['#a94532', '#326979', '#47704e', '#78558e'];
  const teamNames = ['赤', '蓝', '绿', '紫'];
  const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  function nextPosition(current, roll) {
    if (current < 0) return roll === 6 ? 0 : -1;
    let next = current + roll;
    if (next > finish) next = 2 * finish - next;
    if (next > 0 && next < 48 && next % 4 === 0) next += 4;
    return next === 18 ? 30 : next;
  }
  function rotate(x, y, quarterTurns) {
    for (let i = 0; i < quarterTurns; i++) [x,y] = [15-y,x];
    return [x,y];
  }
  function trackPoint(index) {
    return rotate(1+index%13,1,Math.floor(index/13));
  }
  function svgElement(name, attrs, value) {
    const el = document.createElementNS('http://www.w3.org/2000/svg',name);
    Object.entries(attrs).forEach(([key,val])=>el.setAttribute(key,val));
    if (value !== undefined) el.textContent = value;
    return el;
  }
  window.createLudo = function(count=4) {
    const players = Number.isInteger(count) ? Math.min(4, Math.max(2,count)) : 4;
    const pieces = Array.from({length:players},()=>[-1,-1,-1,-1]);
    let turn=1, winner=0, dice=0, lastRoll=0;
    const slot = side => players === 2 ? (side-1)*2 : side-1;
    const globalIndex = (side,position) => (slot(side)*13+position)%trackLength;
    const movable = token => Number.isInteger(token) && token>=0 && token<4 && dice>0 &&
      pieces[turn-1][token]!==finish && nextPosition(pieces[turn-1][token],dice)>=0;
    function advance(){
      if (dice!==6) turn=turn%players+1;
      dice=0;
    }
    function act(action){
      if (winner || !action || typeof action!=='object') return false;
      if ('roll' in action) {
        if ('token' in action || dice || !Number.isInteger(action.roll) || action.roll<1 || action.roll>6) return false;
        dice=lastRoll=action.roll;
        if (![0,1,2,3].some(movable)) advance();
        return true;
      }
      if (!movable(action.token)) return false;
      const pos = nextPosition(pieces[turn-1][action.token],dice);
      pieces[turn-1][action.token]=pos;
      if (pos<trackLength) {
        const dest=globalIndex(turn,pos);
        pieces.forEach((fleet,sideIndex)=>{
          if (sideIndex===turn-1) return;
          fleet.forEach((other,i)=>{
            if (other>=0 && other<trackLength && globalIndex(sideIndex+1,other)===dest) fleet[i]=-1;
          });
        });
      }
      if (pieces[turn-1].every(n=>n===finish)) {winner=turn; dice=0;} else advance();
      return true;
    }
    function point(side, token) {
      const n=pieces[side-1][token], corner=slot(side);
      if (n<0) return rotate(6+(token%2)*1.25,2.6+Math.floor(token/2)*1.25,corner);
      if (n<trackLength) return trackPoint(globalIndex(side,n));
      return rotate(n-50,n-50,corner);
    }
    function render(container,send) {
      const root=document.createElement('div');
      const board=svgElement('svg',{viewBox:'0 0 15 15',role:'img','aria-label':'飞行棋棋盘'});
      board.style.cssText='display:block;width:100%;max-width:65vh;margin:auto;background:#fff6e1;border-radius:16px';
      const circle=(x,y,r,fill)=>board.appendChild(svgElement('circle',{cx:x,cy:y,r,fill}));
      const text=(x,y,size,fill,value)=>board.appendChild(svgElement('text',{x,y,fill,'font-size':size,'font-weight':700,'text-anchor':'middle','dominant-baseline':'central'},value));
      for (let i=0;i<trackLength;i++){
        const [x,y]=trackPoint(i);
        board.appendChild(svgElement('rect',{x:x-.44,y:y-.44,width:.88,height:.88,rx:.18,fill:i%13===0?colors[Math.floor(i/13)]:'#e3cda8'}));
        if(i%13===0)text(x,y,.58,'white',['→','↓','←','↑'][Math.floor(i/13)]);
      }
      for(let side=1;side<=players;side++){
        const corner=slot(side);
        for(let k=2;k<=7;k++){
          const [x,y]=rotate(k,k,corner);
          circle(x,y,.31,colors[corner]).setAttribute('opacity','.3');
        }
        const [x,y]=rotate(6.6,4.8,corner);
        text(x,y,.48,colors[corner],teamNames[corner]+'队');
      }
      const groups=new Map();
      pieces.forEach((fleet,idx)=>fleet.forEach((_,token)=>{
        const [x,y]=point(idx+1,token);
        const key=x+','+y;
        if(!groups.has(key))groups.set(key,[]);
        groups.get(key).push({x,y,side:idx+1,token});
      }));
      for(const group of groups.values()) group.forEach(({x,y,side,token},index)=>{
        const stacked=group.length>1;
        if (stacked) {x+=index%2*.48-.24; y+=Math.floor(index/2)*.48-.24;}
        const disc=circle(x,y,stacked?.28:.48,colors[slot(side)]);
        disc.setAttribute('stroke','#fff9e7'); disc.setAttribute('stroke-width','.07');
        text(x,y,stacked?.35:.56,'white',String(token+1));
      });
      root.appendChild(board);
      const status=document.createElement('p');
      status.textContent=winner?teamNames[slot(winner)]+'队获胜':(lastRoll?'上次 '+lastRoll+' 点 · ':'')+teamNames[slot(turn)]+'队'+(dice?'选择飞机':'掷骰');
      root.appendChild(status);
      function button(label,action) {
        const b=document.createElement('button');b.type='button';b.textContent=label;
        b.style.cssText='background:'+colors[slot(turn)]+';color:white;border:0;border-radius:10px;padding:10px 14px;margin:0 6px 6px 0;cursor:pointer';
        b.addEventListener('click',action);root.appendChild(b);
      }
      if (!winner && !dice) button((lastRoll?faces[lastRoll-1]+'  ':'')+'掷骰子',()=>send({roll:1+Math.floor(Math.random()*6)}));
      if (!winner && dice) pieces[turn-1].forEach((pos,i)=>{
        if(movable(i))button((i+1)+' 号'+(pos<0?'起飞':'移动'),()=>send({token:i}));
      });
      container.replaceChildren(root);
    }
    return {get turn(){return turn;}, get winner(){return winner;}, get dice(){return dice;},
      get pieces(){return pieces.map(fleet=>fleet.slice());}, canMove:movable, destination:nextPosition, slot, globalIndex, act, render};
  };
})();
