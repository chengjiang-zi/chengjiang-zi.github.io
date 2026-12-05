const find = s => document.querySelector(s);
const statusLine = find('#status'), canvas = find('canvas'), ctx = canvas.getContext('2d');
const room = location.hash.slice(1);
let host = !room;
const moves = [];
const grid = new Uint8Array(225);
let peer, channel, ready = false, outcome = '', timer, polling, send;
function draw() {
  ctx.clearRect(0,0,720,720);
  ctx.strokeStyle='#97764a';
  for(let i=0;i<15;i++){
    const v=24+i*48;
    ctx.beginPath();ctx.moveTo(24,v);ctx.lineTo(696,v);ctx.moveTo(v,24);ctx.lineTo(v,696);ctx.stroke();
  }
  moves.forEach((cell,n)=>{
    const x=24+(cell%15)*48,y=24+Math.floor(cell/15)*48;
    ctx.beginPath();ctx.arc(x,y,19,0,Math.PI*2);ctx.fillStyle=n%2?'#fff9e8':'#332c27';ctx.fill();ctx.stroke();
    if(n===moves.length-1){ctx.fillStyle='#d76d41';ctx.fillRect(x-3,y-3,6,6);}
  });
}
function move(cell) {
  const color=1+moves.length%2;
  grid[cell]=color;moves.push(cell);
  const x=cell%15,y=Math.floor(cell/15);
  for(const [dx,dy] of [[0,1],[1,0],[1,1],[1,-1]]){
    let count=1;
    for(const step of [-1,1]){
      let a=x+step*dx,b=y+step*dy;
      while(a>=0&&a<15&&b>=0&&b<15&&grid[b*15+a]===color){count++;a+=step*dx;b+=step*dy;}
    }
    if(count>=5)outcome=color===1?'黑棋胜':'白棋胜';
  }
  if(!outcome && moves.length===225)outcome='和棋';
  render();
}
function render(){
  const mine=(moves.length%2===0)===host;
  statusLine.textContent=outcome || ('你执'+(host?'黑':'白')+' · '+(mine?'轮到你落子':'等待对手落子'));
  draw();
}

function receive(msg){
  if(!ready || outcome || !msg || msg.turn!==moves.length || (moves.length%2===0)===host)return;
  if(!Number.isInteger(msg.cell) || msg.cell<0 || msg.cell>=225 || grid[msg.cell])return;
  move(msg.cell);
}
function connected(){
  clearTimeout(timer);
  ready=true;
  find('#invite').hidden=true;
  find('#private').hidden=true;
  render();
}
function fail(message){
  clearTimeout(timer);
  clearInterval(polling);
  ready=false;
  statusLine.textContent=message;
  find('#invite').hidden=true;
  find('#private').hidden=true;
  find('#start').hidden=false;
  find('#start').textContent='重新匹配';
  find('#start').onclick=()=>{
    if(room)history.replaceState(null,'',location.href.split('#')[0]);
    location.reload();
  };
}
function attach(c){
  if(channel){c.close();return;}
  channel=c;
  send=msg=>channel.send(msg);
  c.on('open',connected);
  c.on('data',receive);
  c.on('close',()=>fail(outcome || '对方已离开房间'));
  c.on('error',()=>fail('连接中断，请重新匹配'));
}
function privateRoom(){
  clearInterval(polling);
  NaiqiMatch.close();
  host=!room;
  find('#private').hidden=true;
  statusLine.textContent='连接房间中…';
  peer=new Peer();
  timer=setTimeout(()=>fail('连接超时，请检查网络后重试'),25000);
  peer.on('error',()=>fail('房间不可用，请重新匹配'));
  peer.on('open',id=>{
    if(!host){attach(peer.connect(room,{reliable:true}));return;}
    clearTimeout(timer);
    const url=new URL(location.href);url.hash=id;
    find('input').value=url.href;find('#invite').hidden=false;statusLine.textContent='把邀请链接发给朋友，保持此页打开。';
  });
  peer.on('connection',c=>{if(host)attach(c);else c.close();});
}
function autoMatch(){
  statusLine.textContent='正在匹配同一 Wi-Fi 的玩家…';
  send=msg=>NaiqiMatch.send(0,0,0,JSON.stringify(msg));
  NaiqiMatch.start('gomoku-lite',2).catch(()=>fail('无法连接匹配服务，请检查网络'));
  polling=setInterval(()=>{
    if(NaiqiMatch.identity() < 0){fail('匹配服务未连通，请重试');return;}
    const events=NaiqiMatch.drain();
    if(!events)return;
    for(const [type, id, stream, mode, body] of JSON.parse(events)){
      if(type==='join'){
        host=NaiqiMatch.identity()===1;
        connected();
      }else if(type==='packet' && stream===0 && mode===0){
        try{receive(JSON.parse(body));}catch{}
      }else if(type==='left'){
        fail(outcome || '对方已离开');
        return;
      }
    }
  },80);
}
find('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(find('input').value);find('#copy').textContent='链接已复制';}catch{find('input').hidden=false;find('input').select();}};
canvas.onclick=e=>{
  if(!ready||outcome||(moves.length%2===0)!==host)return;
  const rect=canvas.getBoundingClientRect();
  const x=Math.round(((e.clientX-rect.left)*720/rect.width-24)/48);
  const y=Math.round(((e.clientY-rect.top)*720/rect.height-24)/48);
  const cell=15*y+x;if(x<0||x>=15||y<0||y>=15||grid[cell])return;
  send({cell,turn:moves.length});move(cell);
};
find('#private').onclick=privateRoom;
window.addEventListener('pagehide',()=>{
  clearInterval(polling);
  NaiqiMatch.close();
  if(peer)peer.destroy();
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
draw();
if(room)privateRoom();
else autoMatch();
