// Compare every method on exactly the same eligible rollout stages.
import {labels as seven,summarize as prior,edge,bp,num} from '../differential/metrics.mjs';
import {summarize as six} from '../regression/metrics.mjs';
export {bp,num,edge};
export const labels=[...seven,'Adaptive governor'];
export function summarize(rows){
 const xs=rows.filter(x=>x.ready);
 if(xs.some(x=>x.prob.length!==8||!x.adaptive||!x.lab))throw Error('Missing matched sequence evidence');
 const base=prior(xs.map(x=>({...x,prob:x.prob.slice(0,7)})));
 function method(label,p){
   const t=six(xs.map(x=>({...x,prob:[...x.prob.slice(0,5),p(x)],times:[...x.times.slice(0,5),x.times[7]]})));
   return {...t.results[5],label};
 }
 const additional=xs.filter(x=>x.prob[6]<edge&&x.prob[7]>=edge);
 const sequences=xs.filter(x=>x.adaptive.flags&&!x.standard);
 return {n:base.n,releases:base.releases,incidents:base.incidents,events:base.events,
   results:[...base.results,method(labels[7],x=>x.prob[7])],rules:base.rules,
   allOnly:method('Six checks alone',x=>x.allOnly),ordered:method('Fixed order',x=>x.ordered),
   extraCoverage:additional.filter(x=>x.standard).length,
   sequenceOnly:sequences.length,exclusive:sequences.filter(x=>!x.adaptive.control).length,
   newlyCaught:additional.filter(x=>x.y).length,newFalseAlarms:additional.filter(x=>!x.y).length};
}
