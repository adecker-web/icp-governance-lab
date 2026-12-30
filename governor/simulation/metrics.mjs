import {labels as earlier,summarize as prior,bp,num,edge} from '../learning/metrics.mjs';
import {summarize as six} from '../regression/metrics.mjs';
import {actions} from './model.mjs';
export {bp,num,edge};
export const labels=[...earlier,'Governance simulation'];
export function decisions(xs){
 const sims=xs.map(x=>x.simulation).filter(Boolean);
 return {n:sims.length,actions:actions.map((_,i)=>sims.filter(s=>s.choice===i).length),
   disagreements:sims.filter(s=>new Set(s.votes).size>1).length,
   sensitive:sims.filter(s=>new Set(s.trials).size>1).length};
}
export function summarize(rows){
 const xs=rows.filter(r=>r.ready);
 if(xs.some(x=>x.prob.length!==12||x.prob[11]!==x.simulation?.chance))throw Error('Missing matched simulation');
 const t=prior(xs.map(x=>({...x,prob:x.prob.slice(0,11),times:x.times.slice(0,11)})));
 const l=six(xs.map(x=>({...x,prob:[...x.prob.slice(0,5),x.prob[11]],times:[...x.times.slice(0,5),x.times[11]]}))).results[5];
 const gained=xs.filter(x=>x.prob[10]<edge&&x.prob[11]>=edge),lost=xs.filter(x=>x.prob[10]>=edge&&x.prob[11]<edge);
 return {n:t.n,releases:t.releases,incidents:t.incidents,events:t.events,results:[...t.results,{...l,label:labels[11]}],
   policies:decisions(xs),extra:gained.filter(x=>x.y).length,lost:lost.filter(x=>x.y).length,
   added:gained.filter(x=>!x.y).length,avoided:lost.filter(x=>!x.y).length,
   delta:l.brier==null?null:Number((l.brier-t.results[10].brier).toFixed(8))};
}
