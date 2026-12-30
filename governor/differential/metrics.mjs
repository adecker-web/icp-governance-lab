import {labels as six,summarize as previous,edge,bp,num} from '../regression/metrics.mjs';
export {edge,bp,num};
export const labels=[...six,'Differential governor'];
export function summarize(rows){
 const xs=rows.filter(x=>x.ready);
 if(xs.some(x=>x.prob.length!==7||!x.lab))throw Error('Seven methods and a paired test are required');
 const project=(p,t)=>previous(xs.map(x=>({...x,prob:[...x.prob.slice(0,5),p(x)],times:[...x.times.slice(0,5),t(x)]})));
 const first=project(x=>x.prob[5],x=>x.times[5]);
 const extra=(p,label)=>({...project(p,x=>x.times[6]).results[5],label});
 return {n:first.n,releases:first.releases,events:first.events,incidents:first.incidents,rules:first.rules,
   results:[...first.results,extra(x=>x.prob[6],labels[6])],fixed:extra(x=>x.fixed,'Fixed test selection'),
   elevated:xs.filter(x=>x.lab.flags).length,exclusive:xs.filter(x=>x.lab.flags&&!x.lab.control&&x.prob[5]<edge&&x.prob[6]>=edge).length,
   newlyCaught:xs.filter(x=>x.y&&x.prob[5]<edge&&x.prob[6]>=edge).length,
   newFalseAlarms:xs.filter(x=>!x.y&&x.prob[5]<edge&&x.prob[6]>=edge).length};
}
