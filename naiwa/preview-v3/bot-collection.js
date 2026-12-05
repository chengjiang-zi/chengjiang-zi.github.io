/* Move priorities follow game/bot_brain.gd. Rules remain the legality authority. */
const values=[0,100000,22,23,44,90,46,12];
const stars=new Set([3+3*19,15+3*19,3+15*19,15+15*19,9+9*19]);
function pick(candidates,level){
  candidates.sort((a,b)=>b.score-a.score||a.order-b.order);
  if(!candidates.length)return null;
  const limit=Math.min(candidates.length,[8,3,1][Math.max(0,Math.min(2,level))]||1);
  return candidates[Math.floor(Math.random()*limit)].action;
}

function goMove(rules,level){
  const side=rules.turn;
  const choices=[];let bestScore=-Infinity;
  for(let y=0;y<19;y++)for(let x=0;x<19;x++){
    const cell=y*19+x;
    if(rules.cells[cell])continue;
    const trial=rules.simulate(cell,side);
    if(!trial)continue;
    let score=trial.removed*40+Math.min(5,trial.liberties)*2;
    let adjacent=0;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const xx=x+dx,yy=y+dy;
      if(xx<0||xx>=19||yy<0||yy>=19)continue;
      const v=rules.cells[yy*19+xx];
      if(v===3-side){score+=3;adjacent++;}
      else if(v===side){score++;adjacent++;}
    }
    if(trial.liberties===1)score-=16;
    const edge=Math.min(x,18-x,y,18-y);
    score+=Math.max(0,7-Math.abs(edge-3)*2);
    if(adjacent===0)score+=2;
    if(rules.moves<16&&stars.has(cell))score+=12;
    if(rules.passes>0&&rules.moves>=140&&!trial.removed&&adjacent>=3)score-=18;
    bestScore=Math.max(bestScore,score);choices.push({score,order:cell,action:{type:'place',cell}});
  }
  if(rules.passes>0&&rules.moves>=140&&bestScore<14)return {type:'pass'};
  return pick(choices,level)||{type:'pass'};
}

function xiangqiMove(rules,level){
  const side=rules.turn;
  const choices=[];
  for(let from=0;from<90;from++){
    if(rules.side(from)!==side)continue;
    for(let cell=0;cell<90;cell++){
      const move=rules.analyze(from,cell,side);
      if(!move)continue;
      let score=values[Math.abs(move.captured)]*1.2;
      if(move.check)score+=18;
      if(move.threatened)score-=values[Math.abs(move.piece)]*.88;
      score+=(Math.abs(from%9-4)-Math.abs(cell%9-4))*1.1;
      if(Math.abs(move.piece)===7)score+=2.5;
      if(cell===rules.lastFrom)score-=2;
      score+=((from*31+cell*17+rules.moves*13)%19)*.025;
      choices.push({score,order:from*90+cell,action:{type:'move',from,cell}});
    }
  }
  return pick(choices,level);
}

function ludoMove(rules,level){
  if(!rules.dice)return {type:'roll'};
  const pieces=rules.pieces,side=rules.turn;
  const choices=[];
  for(let token=0;token<4;token++){
    if(!rules.canMove(token))continue;
    const old=pieces[side-1][token],dest=rules.destination(old,rules.dice);
    let score=dest-old+dest*.12;
    if(old<0)score+=13;
    if(dest===57)score+=55;
    if(dest<52){
      const tile=rules.globalIndex(side,dest);
      for(let other=1;other<=pieces.length;other++){
        if(other===side)continue;
        for(const progress of pieces[other-1]){
          if(progress>=0&&progress<52&&rules.globalIndex(other,progress)===tile)score+=30;
        }
      }
    }
    choices.push({score,order:token,action:{type:'token',token}});
  }
  return pick(choices,level);
}
export function chooseBotMove(mode,rules,level=2){
  if(mode==='go')return goMove(rules,level);
  if(mode==='xiangqi')return xiangqiMove(rules,level);
  if(mode==='ludo')return ludoMove(rules,level);
  return null;
}
