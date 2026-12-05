/* Host validates and orders all game actions. Peers replay the same commits. */
export class OnlineMatch {
  constructor(mode, count, game, onChange) {
    this.mode=mode;
    this.count=count;
    this.game=game;
    this.onChange=onChange;
    this.seat=0;
    this.connected=new Set();
    this.sequence=0;
    this.started=false;
    this.waiting=false;
    this.closed=false;
    this.message='正在寻找附近的棋手…';
    this.timer=null;
    if(typeof RTCPeerConnection!=='function'){
      this.message='当前浏览器不支持联机，请使用系统浏览器';
      return;
    }
    window.peerReady.then(()=>{
      if(this.closed)return;
      this.timer=setInterval(()=>this.poll(),60);
      return window.NaiqiMatch.start('web-port-'+mode,count);
    }).catch(()=>{if(!this.closed)this.fail('连接匹配服务失败');});
  }
  send(target, data) {
    window.NaiqiMatch.send(target,0,0,JSON.stringify(data));
  }
  fail(message) {
    this.message=message;
    this.started=false;
    this.waiting=false;
    clearInterval(this.timer);
    window.NaiqiMatch.close();
    this.onChange();
  }
  poll() {
    if(this.closed)return;
    this.seat=window.NaiqiMatch.identity();
    if(this.seat<0){this.fail('匹配失败，请返回大厅重试');return;}
    const events=JSON.parse(window.NaiqiMatch.drain()||'[]');
    for(const [kind,id,channel,delivery,body] of events){
      if(kind==='left'){this.fail('对方已离开，本局已结束');return;}
      if(kind==='join'&&this.seat===1){
        this.connected.add(id);
        if(this.connected.size===this.count-1){
          this.started=true;
          this.message='对局开始';
          this.send(0,{type:'start'});
          this.onChange();
        }
      }
      if(kind!=='packet'||channel!==0||delivery!==0)continue;
      let data;
      try{data=JSON.parse(body);}catch{continue;}
      if(!data||typeof data!=='object')continue;
      if(this.started&&data.type==='emote'){
        if(this.seat===1&&this.connected.has(id)&&typeof data.start==='boolean'&&typeof data.extended==='boolean'){
          this.game.emotes.apply(id,data.start,data.extended);
          this.send(0,{type:'emote-relay',seat:id,start:data.start,extended:data.extended});
        }
      }else if(this.started&&id===1&&data.type==='emote-relay'&&Number.isInteger(data.seat)&&data.seat>=1&&data.seat<=this.count&&typeof data.start==='boolean'&&typeof data.extended==='boolean'){
        this.game.emotes.apply(data.seat,data.start,data.extended);
      }else if(id===1&&data.type==='start'&&!this.started){
        this.started=true;
        this.message='对局开始';
        this.onChange();
      }else if(this.seat===1&&data.type==='request'&&this.connected.has(id)){
        this.commit(id,data.sequence,data.action);
      }else if(id===1&&data.type==='commit'&&this.seat!==1){
        if(!this.started||data.sequence!==this.sequence||!this.game.apply(data.action)){
          this.fail('对局状态不同步，请重新匹配');
          return;
        }
        this.sequence++;
        this.waiting=false;
        this.onChange();
      }else if(id===1&&data.type==='reject'&&this.seat!==1){
        this.waiting=false;
        this.message='操作未被接受，请重试';
        this.onChange();
      }
    }
  }
  emote(start,extended){
    if(!this.started||!this.seat)return;
    if(this.seat===1){
      this.game.emotes.apply(1,start,extended);
      this.send(0,{type:'emote-relay',seat:1,start,extended});
    }else this.send(1,{type:'emote',start,extended});
  }
  request(action) {
    if(!this.started||this.waiting||this.game.turn()!==this.seat||this.game.winner())return false;
    if(this.seat===1)return this.commit(1,this.sequence,action);
    this.waiting=true;
    this.send(1,{type:'request',sequence:this.sequence,action});
    return true;
  }
  commit(player, sequence, action) {
    if(!this.started||sequence!==this.sequence||this.game.turn()!==player||
       !action||typeof action!=='object'||this.game.winner()){
      if(player!==1)this.send(player,{type:'reject'});
      return false;
    }
    const authoritative={...action};
    if(this.mode==='ludo'&&action.type==='roll')authoritative.roll=1+Math.floor(Math.random()*6);
    if(!this.game.apply(authoritative)){
      if(player!==1)this.send(player,{type:'reject'});
      return false;
    }
    this.send(0,{type:'commit',sequence:this.sequence,action:authoritative});
    this.sequence++;
    this.onChange();
    return true;
  }
  close() {
    if(this.closed)return;
    this.closed=true;
    clearInterval(this.timer);
    window.NaiqiMatch.close();
  }
}
