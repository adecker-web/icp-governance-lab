import {labels as five,summarize as previous,edge,bp,num} from '../rollback/metrics.mjs';
export {edge,bp,num};
export const labels=[...five,'Regression governor'];
export function summarize(rows){
 const xs=rows.filter(x=>x.ready);
 if(xs.some(x=>x.prob.length!==6))throw Error('Six forecasts required');
 // Reuse the Phase 11 scorer for identical timing and denominator rules.
 const t=previous(xs.map(x=>({...x,prob:x.prob.slice(0,5),times:[...x.times.slice(0,5),x.times[4]]})));
 const F=previous(xs.map(x=>({...x,prob:[...x.prob.slice(0,4),x.prob[5]],times:[...x.times.slice(0,4),x.times[5],x.times[4]]}))).results[4];
 const watch=xs.filter(x=>x.action==='Watch');
 return {n:t.n,releases:t.releases,incidents:t.incidents,events:t.events,results:[...t.results,{...F,label:labels[5]}],
   rules:t.rules,watch:watch.length,suppressed:watch.filter(x=>x.prob[4]>=edge&&x.prob[5]<edge).length,
   lost:watch.filter(x=>x.y&&x.prob[4]>=edge&&x.prob[5]<edge).length,
   forced:xs.filter(x=>x.plan?.forced).length,regressions:xs.filter(x=>x.action==='Regression').length};
}
