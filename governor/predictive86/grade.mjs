import assert from 'node:assert/strict';
import {save} from './io.mjs';
import {methods,forecast} from './model.mjs';
import m from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import inputs from './inputs.json' with {type:'json'};
import {lock,digest} from './lock.mjs';
import {readFileSync} from 'node:fs';
import old from '../world85/archive.json' with {type:'json'};
import models from '../world85/model.json' with {type:'json'};

const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
const avg=(a,f)=>mean(a.map(f));
const count=(a,f)=>a.filter(f).length;
const squared=(p,y)=>(p-y)**2;
const probability=v=>1-v[0]/10000;
function metrics(rows,j){
 const a=rows.map(r=>{
  const p=r.pred[j],any=probability(p),y=r.y;
  return {p:any,hit:Number(y!==0),loss:squared(any,Number(y!==0)),
   joint:[0,1,2,3].reduce((s,k)=>s+squared(p[k]/10000,Number(k===y)),0),
   covered:Number(!!(p[4]&(1<<y))),width:[1,2,4,8].filter(v=>p[4]&v).length};
 });
 const bins=Array.from({length:5},(_,k)=>{
  const b=a.filter(x=>Math.min(4,Math.floor(x.p*5))===k);
  return {n:b.length,forecast:avg(b,x=>x.p),observed:avg(b,x=>x.hit)};
 });
 return {name:methods[j],n:a.length,brier:avg(a,x=>x.loss),joint:avg(a,x=>x.joint),
  coverage:avg(a,x=>x.covered),size:avg(a,x=>x.width),mean:avg(a,x=>x.p),
  calibration:bins.reduce((s,b)=>s+b.n*Math.abs(b.forecast-b.observed),0)/a.length,bins};
}
export function score(rows){
 assert.ok(rows.length);
 const metricsByMethod=methods.map((_,i)=>metrics(rows,i));
 const weeks=Object.entries(Object.groupBy(rows,r=>Math.floor((r.start-4*86400)/604800)))
  .map(([k,items])=>({monday:Number(k)*604800+4*86400,n:items.length,loss:methods.map((_,j)=>
   avg(items,r=>squared(probability(r.pred[j]),Number(!!r.y))))}));
 const base=metricsByMethod[0];
 const changed=(a,b)=>count(rows,r=>r.pred[a].slice(0,4).some((n,k)=>n!==r.pred[b][k]));
 return {n:rows.length,counts:[0,1,2,3].map(k=>count(rows,r=>r.y===k)),metrics:metricsByMethod,weeks,
  beatsFrequencies:[2,3,4].every(j=>base.n===metricsByMethod[j].n&&base.brier<metricsByMethod[j].brier),
  textChanges:changed(0,1),headChanges:changed(6,7),
  weeksBetter:count(weeks,w=>w.loss[0]<w.loss[2]),weekDelta:avg(weeks,w=>w.loss[0]-w.loss[2])};
}
export function contrast({rows,excluded}){
 if(!rows.length)return {supported:0,excluded};
 const treated=avg(rows,r=>r[1]),comparison=avg(rows,r=>avg(r[3],s=>s[1])),diff=treated-comparison;
 const peers=rows.flatMap(r=>r[3].map(c=>c[0]));
 return {supported:rows.length,excluded,treated,comparison,diff,totalMatches:peers.length,uniquePeers:new Set(peers).size,
  previous:avg(rows,r=>r[2]-avg(r[3],c=>c[2])),crossover:avg(rows,r=>avg(r[3],c=>c[3])),
  sensitivity:[Math.max(-1,diff-.05),Math.min(1,diff+.05)],bounds:[treated-1,treated]};
}
if(import.meta.main){
 assert.deepEqual(lock(),fixed);
 let test,matched;
 if(process.argv[2]==='--offline'){
  const o=JSON.parse(readFileSync('predictive86/outcomes.json'));
  assert.equal(o.labels.length,inputs.test.length);
  assert.ok(o.labels.every(y=>Number.isInteger(y)&&y>=0&&y<4));
  test=inputs.test.map((r,i)=>[...r,o.labels[i]]);matched=o.matched;
 }else{
  const panel=await import('./panel.mjs');
  test=panel.collect(true).splits[3];
  assert.deepEqual(test.map(r=>r.slice(0,6)),inputs.test);
  matched=panel.comparators();
 }
 const predictions=inputs.test.map(r=>forecast(m,[0,0,...r[5]]));
 assert.equal(digest(predictions),fixed.archivedHash);
 const rows=test.map((r,i)=>({start:r[1],id:r[2],x:r[5],y:r[6],pred:predictions[i].slice(1)}));
 const writes=rows.filter(r=>r.id),panel=rows.filter(r=>!r.id);
 const lookup=new Map(old.mature.map(r=>[r[0],r]));
 const prior=writes.map(r=>{
  const [,u,y]=lookup.get(r.id);assert.equal(y,Number(r.y>0));
  return models[0][u].slice(4,8).map(p=>squared(p/10000,y));
 });
 const effect=contrast(matched);
 const labels=rows.map(r=>r.y);
 save('outcomes',{labels,matched});
 const report={lock:digest(fixed),outcomes:digest({labels,matched}),post:score(writes),weekly:score(panel),
  phase85:[0,1,2,3].map(j=>avg(prior,r=>r[j])),effect};
 save('report',report);
 for(const key of ['post','weekly']){
  const r=report[key];console.log(key,r.n,r.counts,r.beatsFrequencies,r.textChanges,r.headChanges);
  for(const f of r.metrics)console.log(f.name,...[f.brier,f.joint,f.coverage,f.size,f.calibration].map(n=>n.toFixed(6)));
 }
 console.log('Original Phase 85',report.phase85,'matched comparison',effect);
}
