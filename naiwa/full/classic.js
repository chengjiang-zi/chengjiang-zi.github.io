(() => {
  const $ = id => document.getElementById(id);
  const names = {gomoku:'五子棋',go:'围棋',xiangqi:'象棋',ludo:'飞行棋'};
  let mode='gomoku', game, online=false, active=false, seat=0, turnNumber=0, picked=null, timer, count=2;
  const seats=new Set();
  function gomoku(){
    const cells=Array(225).fill(0);
    return {width:15,height:15,cells,turn:1,winner:0,act({cell}){
      if(!Number.isInteger(cell)||cell<0||cell>=225||cells[cell]||this.winner)return false;
      cells[cell]=this.turn;
      for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
        let n=1;
        for(const sign of [-1,1]){
          let x=cell%15+dx*sign,y=Math.floor(cell/15)+dy*sign;
          while(x>=0&&x<15&&y>=0&&y<15&&cells[y*15+x]===this.turn){n++;x+=dx*sign;y+=dy*sign;}
        }
        if(n>=5)this.winner=this.turn;
      }
      if(!this.winner&&cells.every(Boolean))this.winner=3;
      this.turn=3-this.turn;return true;
    }};
  }
  function select(key){
    mode=key;
    for(const b of $('modes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===key));
    $('counts').hidden=key!=='ludo';
  }
  for(const [key,name] of Object.entries(names)){
    const b=document.createElement('button');b.textContent=name;b.dataset.mode=key;b.onclick=()=>select(key);$('modes').append(b);
  }
  select(mode);
  const side=n=>mode==='ludo'?('棋手 '+n):mode==='xiangqi'?['','红方','黑方'][n]:['','黑棋','白棋'][n];
  function draw(){
    $('status').textContent=(online?'你是'+side(seat)+' · ':'')+(game.winner?(mode!=='ludo'&&game.winner===3?'和棋':side(game.winner)+'获胜'):'轮到'+side(game.turn));
    const board=$('board');board.replaceChildren();board.className='';
    $('pass').hidden=mode!=='go'||!!game.winner;
    if(mode==='ludo'){game.render(board,request);return;}
    board.className='grid';board.style.gridTemplateColumns='repeat('+game.width+',1fr)';
    for(let i=0;i<game.cells.length;i++){
      const b=document.createElement('button'),v=game.cells[i];
      b.textContent=mode==='xiangqi'?game.label(i):(v?'●':'');
      b.className=mode==='xiangqi'?(game.side(i)===1?'red':''):(v===2?'white':'');
      if(i===picked)b.classList.add('selected');
      b.setAttribute('aria-label',(1+i%game.width)+' 列 '+(1+Math.floor(i/game.width))+' 行 '+b.textContent);
      b.onclick=()=>{
        if(!active||game.winner||(online&&seat!==game.turn))return;
        if(mode==='xiangqi'&&game.side(i)===game.turn){picked=picked===i?null:i;draw();return;}
        request(mode==='xiangqi'?{from:picked,cell:i}:{cell:i});
      };
      board.append(b);
    }
  }
  function packet(target,msg){NaiqiMatch.send(target,0,0,JSON.stringify(msg));}
  function submit(player,action){
    if(!active||!action||typeof action!=='object'||game.turn!==player||game.winner)return;
    if(mode==='ludo'&&'roll' in action)action={roll:1+Math.floor(Math.random()*6)};
    if(!game.act(action))return;
    if(online)packet(0,{kind:'move',n:turnNumber,action});
    turnNumber++;picked=null;draw();
  }
  function request(action){
    if(!active||(online&&seat!==game.turn))return;
    if(online&&seat!==1)packet(1,{kind:'request',n:turnNumber,action});
    else submit(game.turn,action);
  }
  $('pass').onclick=()=>request({pass:true});
  function stop(message){
    clearInterval(timer);NaiqiMatch.close();active=false;online=false;
    $('status').textContent=message;
  }
  function poll(){
    seat=NaiqiMatch.identity();
    if(seat<0){stop('连接失败，请返回选棋后重试');return;}
    for(const [event,id,,,body] of JSON.parse(NaiqiMatch.drain()||'[]')){
      if(event==='left'){stop('对手已离开，本局结束');return;}
      if(event==='join'&&seat===1){
        seats.add(id);
        if(seats.size+1===count){active=true;packet(0,{kind:'start'});draw();}
      }
      if(event!=='packet')continue;
      let msg;try{msg=JSON.parse(body);}catch{continue;}
      if(!msg||typeof msg!=='object')continue;
      if(id===1&&msg.kind==='start'&&!active){active=true;draw();}
      else if(msg.n===turnNumber&&msg.kind==='request'&&seat===1&&seats.has(id))submit(id,msg.action);
      else if(msg.n===turnNumber&&id===1&&msg.kind==='move'&&active&&game.act(msg.action)){turnNumber++;picked=null;draw();}
    }
  }
  function start(network){
    if(network && mode==='gomoku'){
      location.assign('../hall/gomoku/');
      return;
    }
    count=mode==='ludo'?Number($('counts').querySelector('select').value):2;
    game=mode==='gomoku'?gomoku():mode==='ludo'?createLudo(count):ClassicRules[mode]();
    online=network;active=!network;seat=0;turnNumber=0;picked=null;seats.clear();
    $('setup').hidden=true;$('back').hidden=false;document.querySelector('h1').textContent=names[mode];
    if(!network){draw();return;}
    $('status').textContent='正在匹配同一 Wi-Fi 下的玩家…';
    NaiqiMatch.start('classic-'+mode,count);timer=setInterval(poll,60);
  }
  $('play').onclick=()=>start(true);$('local').onclick=()=>start(false);
  $('back').onclick=()=>{stop('');$('setup').hidden=false;$('back').hidden=true;$('pass').hidden=true;$('board').replaceChildren();$('board').className='';document.querySelector('h1').textContent='棋类大厅';};
  window.addEventListener('pagehide',()=>{clearInterval(timer);NaiqiMatch.close();});
})();
