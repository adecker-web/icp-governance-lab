import {DAY,WEEK,unit,names,arms,score,exitScenario} from './kernel.mjs';
import spec from './model.json' with {type:'json'};
import meta from './manifest.json' with {type:'json'};
const iso=t=>new Date(t*1000).toISOString();
export function ledgerCSV(rows){
 const lines=[['kind','issue_utc','start_utc','end_exclusive_utc','cutoff_utc','target',
  'gen2','p10','p90','pooled','no_language','prior_period','observed','read_utc','loss_type','gen2_loss','model']];
 for(const {index,issued,result,actual} of rows){
  const start=spec.dates[index][0];
  for(const [i,name] of names.entries()){
   const [point,base,ablated,prior]=result.forecast.map(v=>i<2?v[i]/unit:v[i]);
   const observed=actual?.y[i];
   lines.push(['prospective',iso(issued),iso(start),iso(start+WEEK),iso(start-3*DAY),name,
    point,...(result.ranges[i]??['','']),base,ablated,prior,observed??'pending',actual?iso(actual.seen):'',
    i<2?'Brier':'absolute',actual?(i<2?(point-observed)**2:Math.abs(point-observed)):'',meta.model]);
  }
 }
 return lines.map(r=>r.join(',')).join('\n')+'\n';
}
export const scores=rows=>score(rows.filter(r=>r.actual).map(r=>({result:r.result,y:r.actual.y})));
export function scoreCSV(rows){
 const {n,errors,coverage,events}=scores(rows);
 const lines=[['kind','target','weeks','events','loss_type',...arms,'within_p10_p90']];
 for(const [i,name] of names.entries())
  lines.push(['prospective',name,n,events[i]??'',i<2?'Brier':'MAE',...errors.map(a=>a[i]),coverage[i]]);
 return lines.map(r=>r.join(',')).join('\n')+'\n';
}
export function scenarios(point){
 const rows=[['kind','removed_pct','extra_issuance_icp','burn_change_pct','avoided_icp','issued_icp',
  'burned_icp','net_icp','break_even_pct','extra_burn_needed_icp']];
 for(const share of [0,25,50,75,90,95,100])for(const cost of [0,5000,20000])for(const delta of [-50,0,50,100]){
  const s=exitScenario(point,share*100,cost,delta*100);
  rows.push(['hypothetical',share,cost,delta,s.avoided,s.issued,s.burn,s.net,
   s.required===null?'unreachable':s.required/100,s.shortfall]);
 }
 return rows.map(r=>r.join(',')).join('\n')+'\n';
}
