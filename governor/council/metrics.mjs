// Compare every method on exactly the same eligible rollout stages.
import {labels as nine,summarize as prior,edge,bp,num} from '../stateful/metrics.mjs';
import {summarize as six} from '../regression/metrics.mjs';
export {bp,num,edge};
export const labels=[...nine,'Peer-reviewed governors'];
export function summarize(rows){
 const xs=rows.filter(x=>x.ready);
 if(xs.some(x=>x.prob.length!==10||!x.council||!x.stateful||!x.adaptive||!x.lab))throw Error('Missing matched sequence evidence');
 const base=prior(xs.map(x=>({...x,prob:x.prob.slice(0,9)})));
 function method(label,p){
   const t=six(xs.map(x=>({...x,prob:[...x.prob.slice(0,5),p(x)],times:[...x.times.slice(0,5),x.times[9]]})));
   return {...t.results[5],label};
 }
 const additional=xs.filter(x=>x.prob[8]<edge&&x.prob[9]>=edge);
 const sequences=xs.filter(x=>(x.council.flags||x.council.control)&&!x.standard);
 return {n:base.n,releases:base.releases,incidents:base.incidents,events:base.events,
   results:[...base.results,method(labels[9],x=>x.prob[9])],rules:base.rules,
   allOnly:base.allOnly,ordered:base.ordered,guard:base.guard,
   lexOnly:method('Lexical test alone',x=>x.lexOnly),triOnly:method('Trigram test alone',x=>x.triOnly),
   revised:xs.filter(x=>x.council.plan.revised).length,
   missedFromPrior:xs.filter(x=>x.prob[8]>=edge&&x.prob[9]<edge&&x.y).length,
   extraCoverage:additional.filter(x=>x.standard).length,
   sequenceOnly:sequences.length,exclusive:sequences.filter(x=>!x.stateful.flags&&!x.stateful.control).length,
   newlyCaught:additional.filter(x=>x.y).length,newFalseAlarms:additional.filter(x=>!x.y).length};
}
