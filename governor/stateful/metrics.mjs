// Compare every method on exactly the same eligible rollout stages.
import {labels as eight,summarize as prior,edge,bp,num} from '../adaptive/metrics.mjs';
import {summarize as six} from '../regression/metrics.mjs';
export {bp,num,edge};
export const labels=[...eight,'State-aware governor'];
export function summarize(rows){
 const xs=rows.filter(x=>x.ready);
 if(xs.some(x=>x.prob.length!==9||!x.stateful||!x.adaptive||!x.lab))throw Error('Missing matched sequence evidence');
 const base=prior(xs.map(x=>({...x,prob:x.prob.slice(0,8)})));
 function method(label,p){
   const t=six(xs.map(x=>({...x,prob:[...x.prob.slice(0,5),p(x)],times:[...x.times.slice(0,5),x.times[8]]})));
   return {...t.results[5],label};
 }
 const additional=xs.filter(x=>x.prob[7]<edge&&x.prob[8]>=edge);
 const sequences=xs.filter(x=>x.stateful.flags&&!x.standard);
 return {n:base.n,releases:base.releases,incidents:base.incidents,events:base.events,
   results:[...base.results,method(labels[8],x=>x.prob[8])],rules:base.rules,
   allOnly:base.allOnly,ordered:base.ordered,guard:method('Fixed with state setup',x=>x.guard),
   missedFromPrior:xs.filter(x=>x.prob[7]>=edge&&x.prob[8]<edge&&x.y).length,
   extraCoverage:additional.filter(x=>x.standard).length,
   sequenceOnly:sequences.length,exclusive:sequences.filter(x=>!x.stateful.control).length,
   newlyCaught:additional.filter(x=>x.y).length,newFalseAlarms:additional.filter(x=>!x.y).length};
}
