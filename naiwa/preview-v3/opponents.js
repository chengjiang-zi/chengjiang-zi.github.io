export const opponents=[
  {id:'mouse',name:'奶鼠',image:'family_03',level:0},
  {id:'frog',name:'奶娃',image:'family_00',level:1},
  {id:'egg',name:'奶蛋',image:'family_02',level:2}
];
export function opponentFor(id){return opponents.find(item=>item.id===id)||opponents[0];}
