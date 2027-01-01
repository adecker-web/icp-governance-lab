import assert from 'node:assert/strict';
import {save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import scores from './independent.json' with {type:'json'};
import panel from './panel.json' with {type:'json'};
import oldTruth from '../forecast87/outcomes.json' with {type:'json'};
import oldInput from '../forecast87/input.json' with {type:'json'};
import {evaluate} from './grade.mjs';
const brier=(a,k)=>a.reduce((s,r)=>s+r[k],0)/a.length/1e8;
function paired(group){
 const releases=panel[group],names=group==='fresh'?fixed.daily.slice(0,5):fixed.daily;
 const rows=releases.map(r=>{
  const z=scores.labels.find(a=>a.id===r.id),p=fixed.rows.find(a=>a.id===r.id);
  if(group==='replay'){
   const old=oldInput.test.flatMap(([t,id,x],i)=>id===r.id&&x[0]===0?[oldTruth[i]]:[]);
   assert.deepEqual(old,z.daily);
  }
  const losses=names.map((k,i)=>p.days.reduce((sum,x,j)=>sum+(10000*z.daily[j]-x[i])**2,0));
  return {id:r.id,adopted:z.y,losses};
 });
 const series=rows.filter(r=>r.adopted).map(r=>r.losses);
 const route=names.indexOf('frozen'),against=names.indexOf(group==='fresh'?'calendar':'before87');
 const wins=rows.filter(r=>r.losses[route]<r.losses[against]).length;
 const all=rows.map(r=>r.losses),silent=rows.filter(r=>!r.adopted).map(r=>r.losses);
 const summary=a=>{
  const loss=i=>brier(a,i)/21;
  return {n:a.length,reference:loss(against),frozen:loss(route),reduction:1-loss(route)/loss(against)};
 };
 const omit=rows.map((_,j)=>summary(all.filter((v,i)=>i!==j)).reduction);
 const check=evaluate(group,scores);
 assert.ok(Math.abs(check.daily.brier.frozen-summary(all).frozen)<5.1e-9);
 return {reference:names[against],wins,all:summary(all),active:summary(series),inactive:summary(silent),
  omitOne:[Math.min(...omit),Math.max(...omit)],rows};
}
const report={fresh:paired('fresh'),replay:paired('replay')};
for(const [k,{rows,...r}] of Object.entries(report))console.log(k,r);
save('diagnostics',report);
