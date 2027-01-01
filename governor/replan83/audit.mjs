// Supplementary paired comparisons on the locked test, no policy changes.
// Keep both intervals for a generated case together. No inference about the NNS.
import assert from 'node:assert/strict';
import {inspect,names} from './model.mjs';
import {groups} from './grade.mjs';
import {save} from './io.mjs';
import results from './report.json' with {type:'json'};
const alternatives=results.blind.both.policies;
const [, ,blind]=groups(results.code,results.lock);
const average=a=>a.reduce((s,x)=>s+x,0)/a.length;
const output=[];
for(let i=1;i<names.length;i++){
 const pairs=blind.map(c=>{
  let diff=0,stops=0;
  for(const h of [1,6]){
   const {plans}=inspect([[2,h],...c.packet]);
   const lead=plans[0],peer=plans[i];
   const collision=p=>Number(c.event[0]/60000000000<=60*h*(p.ops.length-1));
   diff+=lead.score-peer.score;
   stops+=collision(lead)-collision(peer);
  }
  return {cost:diff/2,stops:stops/2};
 });
 const gaps=pairs.map(x=>x.cost+20000*x.stops),mean=average(gaps);
 const se=Math.sqrt(average(gaps.map(x=>(x-mean)**2))/(gaps.length-1));
 const stopDiff=average(pairs.map(x=>x.stops)),unpenalized=average(pairs.map(x=>x.cost));
 const cross=stopDiff?-unpenalized/stopDiff:null;
 assert.ok(Math.abs(mean-(alternatives[0].cost[1]-alternatives[i].cost[1]))<1e-7);
 assert.equal(stopDiff*2048,alternatives[0].stopped-alternatives[i].stopped);
 output.push({versus:names[i],lower:gaps.filter(x=>x<0).length,tied:gaps.filter(x=>!x).length,
  higher:gaps.filter(x=>x>0).length,mean,pairedSE:se,approximate95:[mean-1.96*se,mean+1.96*se],breakEven:cross});
}
console.log(output);save('paired',output);
