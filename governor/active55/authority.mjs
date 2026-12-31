// This module is a synthetic authority and an evaluation key, separate from
// the model and planner. A query discloses one binary answer, never a label.
export function permits(m,x,y){
 switch(m){
  case 1:return x<y;
  case 2:return x===y;
  case 3:return x<=y;
  case 4:return x>y;
  case 5:return x!==y;
  case 6:return x>=y;
  default:throw Error('Invalid mandate');
 }
}
export function simulator(groups){
 const policy=new Map(Object.entries(groups).flatMap(([m,v])=>v.map(s=>[s,Number(m)])));
 return function respond(s,slot){
  if(!policy.has(s)||!Number.isInteger(slot)||slot<0||slot>6)throw Error('Unknown query');
  return (j,t)=>Number(permits(policy.get(s),99+j,100)!==(slot===t));
 };
}
