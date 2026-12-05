/* Local ICE candidates only. Rendezvous slots are grouped by game and player count. */
window.NaiqiMatch = (() => {
  let generation=0, signal, seat=0, capacity=2, queue=[], links=new Map(), timer;
  const options={config:{iceServers:[]}};
  function close(){
    generation++;
    clearTimeout(timer);
    if(signal)signal.destroy();
    signal=null;seat=0;queue=[];links=new Map();
  }
  function track(c,id,host,epoch){
    if (links.has(id)) { c.close(); return; }
    links.set(id,c);
    let established=false;
    const timeout=setTimeout(()=>{if(!c.open && links.get(id)===c){links.delete(id);c.close();}},6500);
    c.on('open',()=>{
      clearTimeout(timeout);
      established=true;
      if(epoch!==generation)return;
      if(host){
        c.send({seat:id});
        queue.push(['join',id]);
        if([...links.values()].filter(link=>link.open).length===capacity-1)signal.disconnect();
      }
    });
    c.on('data',msg=>{
      if(epoch!==generation || links.get(id)!==c || !msg)return;
      if(!host && !seat && Number.isInteger(msg.seat) && msg.seat>=2){
        clearTimeout(timer);seat=msg.seat;queue.push(['join',1]);return;
      }
      if(Array.isArray(msg) && msg.length===3 && Number.isInteger(msg[0]) && Number.isInteger(msg[1]) && typeof msg[2]==='string' && msg[2].length<=90000)
        queue.push(['packet',id,...msg]);
    });
    c.on('close',()=>{
      if(epoch!==generation || links.get(id)!==c)return;
      links.delete(id);if(seat && established)queue.push(['left',id]);
    });
  }
  async function start(mode,count){
    close();const epoch=generation;capacity=count;
    const error=()=>{if(epoch===generation){close();seat=-1;}};
    timer=setTimeout(error,35000);
    // Each mode has rendezvous slots. A host-only ICE path must succeed
    // before a slot can be joined; unreachable slots belong to other networks.
    let attempt=0, probeTimer;
    function trySlot(slot){
      if(epoch!==generation)return;
      const serial=++attempt;
      const active=()=>epoch===generation && serial===attempt;
      const advance=()=>{
        if(!active() || seat)return;
        attempt++;clearTimeout(probeTimer);
        signal.destroy();links.clear();queue=[];
        if(slot>=15){error();return;}
        trySlot(slot+1);
      };
      const room='naiqi-lan-v2-'+mode+'-'+count+'-'+slot;
      signal=new Peer(room,options);
      signal.on('open',()=>{if(epoch===generation){clearTimeout(timer);seat=1;}});
      signal.on('connection',c=>{
        if(epoch!==generation || links.size>=capacity-1){c.close();return;}
        let id=2;
        while(links.has(id)&&id<=capacity)id++;
        if(id>capacity){c.close();return;}
        track(c,id,true,epoch);
      });
      signal.on('error',e=>{
        if(epoch!==generation)return;
        if(e.type!=='unavailable-id'){error();return;}
        signal.destroy();signal=new Peer(options);
        signal.on('error',advance);
        signal.on('open',()=>{if(epoch===generation){track(signal.connect(room,{reliable:true}),1,false,epoch);probeTimer=setTimeout(advance,4500);}});
      });
    }
    trySlot(0);
  }
  async function startPrivate(mode,count,code,create){
    close();const epoch=generation;capacity=count;
    const room='naiqi-private-v1-'+mode+'-'+count+'-'+code;
    const fail=()=>{if(epoch===generation){close();seat=-1;}};
    timer=setTimeout(fail,35000);
    if(create){
      signal=new Peer(room,options);
      signal.on('open',()=>{if(epoch===generation){clearTimeout(timer);seat=1;}});
      signal.on('connection',c=>{
        if(epoch!==generation||links.size>=capacity-1){c.close();return;}
        let id=2;while(links.has(id)&&id<=capacity)id++;
        if(id>capacity){c.close();return;}
        track(c,id,true,epoch);
      });
      signal.on('error',fail);
    }else{
      signal=new Peer(options);
      signal.on('error',fail);
      signal.on('open',()=>{
        if(epoch!==generation)return;
        const c=signal.connect(room,{reliable:true});
        track(c,1,false,epoch);
        c.on('error',fail);
      });
    }
  }
  return {start,startPrivate,close,identity:()=>seat,drain:()=>queue.length?JSON.stringify(queue.splice(0)): '',
    send(target,channel,mode,body){
      for(const [id,c] of links)if(c.open && (target===0 || target===id || (target<0 && id!==-target)))c.send([channel,mode,body]);
    },drop(id){links.get(id)?.close();}};
})();
