// Retrospective design check ONLY. Never imported by forecasting, publication,
// deployment or review. Keep the registered test unchanged.
import assert from 'node:assert/strict';
import {save} from './io.mjs';
import {argument,evidence} from './policy.mjs';
import {day,forecast,loss,scale} from './model.mjs';
import {scenarios} from '../adaptive99/paths.mjs';
import model from './model.json' with {type:'json'};
import report from './report.json' with {type:'json'};

// A decision based on silence at 12 hours would still have made an error.
// Count releases that already arrived separately from the at-risk forecasts.
export function audit(rows){
 const waiting=[],arrived=[],reversals=[];
 for(const r of rows){
  const a=r.rows.find(v=>v.j===2);
  if(!a){arrived.push(r.id);continue}
  waiting.push(r.id);
  if((a.value[0]>=5000)!==(r.first[0]>=5000)){
   reversals.push({id:r.id,start:r.first[0],at12:a.value[0],deployed:r.active});
  }
 }
 return {arrived,waiting,reversals};
}
// Range for each release's next-day improvement, using only its T decision.
export function range(a){
 const states=new Map();
 const gains=scenarios(a.x[3]).map(path=>path.reduce((sum,[j,s,,z])=>{
  const key=2*j+s;
  if(!states.has(key))states.set(key,forecast(model,argument(a,j,s)));
  const [[,by,p],[,base]]=states.get(key);
  assert.ok(p<=by);
  return sum+(60/path.length)*(loss(base,z)-loss(p,z));
 },0));
 return [Math.min(...gains),Math.max(...gains)];
}
// Select all simultaneous origins as one batch. Ignore any new origins
// through the last next-day cutoff of the accepted batch. Bounds add even
// under arbitrary dependence and can be loose for mutually exclusive paths.
export function shortHorizon(rows){
 const groups=new Map();
 for(const r of rows.toSorted((a,b)=>a.t-b.t||a.id-b.id)){
  if(!groups.has(r.t))groups.set(r.t,[]);
  groups.get(r.t).push(r);
 }
 const batches=[],omitted=[];
 let until=-1;
 for(const [t,group] of groups){
  const ids=group.map(v=>v.id);
  if(t<=until){omitted.push(...ids);continue}
  until=t+4*day;
  const ranges=group.map(range);
  const limits=[0,1].map(j=>ranges.reduce((s,v)=>s+v[j],0));
  const bound=Math.max(-limits[0],limits[1]);
  const gain=-group.reduce((s,v)=>s+v.excess[1],0)||0;
  assert.ok(limits[0]<=gain&&gain<=limits[1]);
  batches.push({id:ids,h:until,bound,gain});
 }
 const n=rows.length-omitted.length;
 return {omitted,included:n,averageGain:n?batches.reduce((s,b)=>s+b.gain,0)/n/scale:null,...evidence(batches)};
}
if(import.meta.main){
 const {rows}=report;
 const study={exploratory:true,registered:false,live:false,at12:audit(rows),short:shortHorizon(rows)};
 save('diagnostic',study);
 console.log(study);
}
