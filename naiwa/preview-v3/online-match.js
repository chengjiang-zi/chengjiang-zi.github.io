import {profile} from './profile.js?v=cleanup19';
import {skinNames,stoneNames,familyNames} from './appearance.js?v=cleanup19';
/* Host validates and orders all game actions. Peers replay the same commits. */
export class OnlineMatch {
  constructor(mode, count, game, onChange, room=null) {
    this.mode=mode;
    this.count=count;
    this.game=game;
    this.onChange=onChange;
    this.seat=0;
    this.connected=new Set();
    this.roster={1:this.localAppearance()};
    this.helloSent=false;
    this.sequence=0;
    this.round=1;
    this.rematchVotes=new Set();
    this.rematchRequested=false;
    this.started=false;
    this.waiting=false;
    this.requestTimer=null;
    this.closed=false;
    this.failed=false;
    this.latencies=new Map();
    this.pendingPings=new Map();
    this.lastPing=0;
    this.pingNonce=0;
    this.message=room?(room.create?'房间码 '+room.code+' · 等待加入':'正在加入房间 '+room.code+'…'):'正在寻找附近的棋手…';
    this.timer=null;
    if(typeof RTCPeerConnection!=='function'){
      this.failed=true;
      this.message='当前浏览器不支持联机，请使用系统浏览器';
      return;
    }
    window.loadPeer().then(()=>{
      if(this.closed)return;
      this.timer=setInterval(()=>this.poll(),60);
      return room
        ? window.NaiqiMatch.startPrivate('web-port-'+mode,count,room.code,room.create)
        : window.NaiqiMatch.start('web-port-'+mode,count);
    }).catch(()=>{if(!this.closed)this.fail('连接匹配服务失败');});
  }
  localAppearance() {
    return {skin:profile.skin,stone:profile.stone};
  }
  validAppearance(value) {
    if(!value||typeof value!=='object'||!Object.prototype.hasOwnProperty.call(skinNames,value.skin))return null;
    const family=/^family_(\d{2})$/.exec(value.stone);
    if(!Object.prototype.hasOwnProperty.call(stoneNames,value.stone)&&!(family&&Number(family[1])<familyNames.length))return null;
    return {skin:value.skin,stone:value.stone};
  }
  maybeStart() {
    if(this.started||this.connected.size!==this.count-1)return;
    for(const id of this.connected)if(!this.roster[id])return;
    this.started=true;
    this.message='对局开始';
    this.game.setRoster(this.roster);
    this.send(0,{type:'start',roster:this.roster});
    this.onChange();
  }
  send(target, data) {
    window.NaiqiMatch.send(target,0,0,JSON.stringify(data));
  }
  fail(message) {
    this.message=message;
    this.failed=true;
    this.started=false;
    this.waiting=false;
    clearTimeout(this.requestTimer);
    clearInterval(this.timer);
    window.NaiqiMatch.close();
    this.onChange();
  }
  poll() {
    if(this.closed)return;
    this.seat=window.NaiqiMatch.identity();
    if(this.seat<0){this.fail('匹配失败，请返回大厅重试');return;}
    const now=performance.now();
    if(this.started&&now-this.lastPing>=3000){
      this.lastPing=now;
      const peers=this.seat===1?[...this.connected]:[1];
      for(const peer of peers){
        const nonce=++this.pingNonce;
        this.pendingPings.set(peer,{nonce,at:now});
        this.send(peer,{type:'ping',nonce});
      }
    }
    const events=JSON.parse(window.NaiqiMatch.drain()||'[]');
    for(const [kind,id,channel,delivery,body] of events){
      if(kind==='left'){this.fail('对方已离开，本局已结束');return;}
      if(kind==='join'){
        if(this.seat===1){this.connected.add(id);this.maybeStart();}
        else if(id===1&&!this.helloSent){
          this.helloSent=true;
          this.send(1,{type:'hello',appearance:this.localAppearance()});
        }
      }
      if(kind!=='packet'||channel!==0||delivery!==0)continue;
      let data;
      try{data=JSON.parse(body);}catch{continue;}
      if(!data||typeof data!=='object')continue;
      if(this.started&&(this.seat===1?this.connected.has(id):id===1)&&Number.isSafeInteger(data.nonce)){
        if(data.type==='ping'){this.send(id,{type:'pong',nonce:data.nonce});continue;}
        if(data.type==='pong'){
          const pending=this.pendingPings.get(id);
          if(pending&&pending.nonce===data.nonce){this.latencies.set(id,{ms:performance.now()-pending.at,at:performance.now()});this.pendingPings.delete(id);}
          continue;
        }
      }
      if(!this.started&&this.seat===1&&data.type==='hello'&&this.connected.has(id)){
        const appearance=this.validAppearance(data.appearance);
        if(appearance){this.roster[id]=appearance;this.maybeStart();}
      }else if(this.started&&data.type==='emote'){
        if(this.seat===1&&this.connected.has(id)&&typeof data.start==='boolean'&&typeof data.extended==='boolean'){
          this.game.emotes.apply(id,data.start,data.extended);
          this.send(0,{type:'emote-relay',seat:id,start:data.start,extended:data.extended});
        }
      }else if(this.started&&id===1&&data.type==='emote-relay'&&Number.isInteger(data.seat)&&data.seat>=1&&data.seat<=this.count&&typeof data.start==='boolean'&&typeof data.extended==='boolean'){
        this.game.emotes.apply(data.seat,data.start,data.extended);
      }else if(id===1&&data.type==='start'&&!this.started){
        const roster={};
        for(let seat=1;seat<=this.count;seat++){
          const appearance=this.validAppearance(data.roster?.[seat]);
          if(!appearance){this.fail('棋手信息同步失败，请重试');return;}
          roster[seat]=appearance;
        }
        this.roster=roster;
        this.game.setRoster(roster);
        this.started=true;
        this.message='对局开始';
        this.onChange();
      }else if(this.seat===1&&data.type==='rematch'&&this.connected.has(id)){
        this.acceptRematch(id,data.round);
      }else if(id===1&&data.type==='new-round'&&this.seat!==1){
        if(!this.started||!this.game.winner()||data.round!==this.round+1||data.sequence!==this.sequence){
          this.fail('新一局同步失败，请重新匹配');return;
        }
        this.game.reset();
        this.round=data.round;
        this.rematchRequested=false;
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
        clearTimeout(this.requestTimer);
        this.onChange();
      }else if(id===1&&data.type==='reject'&&this.seat!==1){
        this.waiting=false;
        clearTimeout(this.requestTimer);
        this.message='操作未被接受，请重试';
        this.onChange();
      }
    }
  }
  latencyText(){
    const now=performance.now();
    const values=[...this.latencies.values()].filter(item=>now-item.at<10000).map(item=>item.ms);
    return values.length?'延迟 '+Math.round(Math.max(...values))+' ms':'延迟测量中';
  }
  rematch(){
    if(!this.started||!this.game.winner()||this.rematchRequested)return false;
    this.rematchRequested=true;
    this.message='等待其他棋手';
    if(this.seat===1)this.acceptRematch(1,this.round);
    else this.send(1,{type:'rematch',round:this.round});
    this.onChange();
    return true;
  }
  acceptRematch(seat,round){
    if(!this.started||!this.game.winner()||round!==this.round)return;
    this.rematchVotes.add(seat);
    if(this.rematchVotes.size!==this.count)return;
    this.game.reset();
    this.round++;
    this.rematchVotes.clear();
    this.rematchRequested=false;
    this.message='对局开始';
    this.send(0,{type:'new-round',round:this.round,sequence:this.sequence});
    this.onChange();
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
    this.requestTimer=setTimeout(()=>{
      if(this.closed||!this.waiting)return;
      // Drain a reply that arrived while the browser was backgrounded first.
      this.poll();
      if(!this.closed&&this.waiting)this.fail('操作确认超时，请返回大厅重新匹配');
    },15000);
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
    clearTimeout(this.requestTimer);
    window.NaiqiMatch.close();
  }
}
