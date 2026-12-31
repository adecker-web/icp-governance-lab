// The planner has no access to the label, the learned answer or the simulated source.
// A state records every distinct formal table consistent with at most one bad report.
const valid=m=>Number.isInteger(m)&&m>=0&&m<65536;
export function start(tables){
 if(!Array.isArray(tables)||!tables.every(valid))return [];
 return [...new Set(tables)].map(m=>[m,0]);
}
export function agree(live){
 return live.length===1?live[0][0]:null;
}
export const weight=live=>live.reduce((s,[m,d])=>s+2-d,0);
export function ask(live){
 if(live.length<2)return null;
 let best=null,balance=-1,tiebreak=-1;
 for(let j=0;j<16;j++){
  let yes=0,y=0,n=0;
  for(const [m,d] of live)if(m>>j&1){yes++;y+=d;}else n+=d;
  const gain=Math.min(yes,live.length-yes);
  if(gain>balance||gain===balance&&Math.min(n,y)>tiebreak){
   best=j;balance=gain;tiebreak=Math.min(n,y);
  }
 }
 if(balance<1)throw Error('No distinguishing question');
 return best;
}
export function update(live,j,bit){
 if(!Number.isInteger(j)||j<0||j>=16||![0,1].includes(bit))throw Error('Malformed answer');
 const next=[];
 for(const [m,d] of live){
  const errors=d+(((m>>j)&1)^bit);
  if(errors<=1)next.push([m,errors]);
 }
 return next;
}
// A complete transcript is checked even if a prefix once had a single survivor.
export function replay(tables,transcript){
 let live=start(tables);
 for(const [j,b] of transcript)live=update(live,j,b);
 return live;
}
export function simulate(tables,truth,wrong=-1){
 let live=start(tables);
 if(!valid(truth)||!live.some(([m])=>m===truth))throw Error('Truth is outside the vocabulary');
 const steps=[];
 while(live.length>1){
  const j=ask(live),bit=((truth>>>j)&1)^Number(steps.length===wrong);
  const next=update(live,j,bit);
  if(weight(next)>=weight(live))throw Error('Question did not make progress');
  steps.push([j,bit,next.length]);live=next;
 }
 return {steps,answer:agree(live)};
}
