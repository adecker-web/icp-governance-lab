import assert from 'node:assert/strict';
import {hash,save} from './io.mjs';
import {propose,interruption,penalties} from './model.mjs';
import {certify} from './check.mjs';
import {dense,labels} from '../adaptive81/model.mjs';
import {step,types} from '../paths80/model.mjs';
import {atDelay} from '../adaptive81/replay.mjs';
import cases from '../adaptive81/cases.json' with {type:'json'};
const sum=(a,f)=>a.reduce((s,x)=>s+Number(f(x)),0);
const tally=a=>Object.fromEntries(Object.entries(Object.groupBy(a,v=>v)).map(([k,v])=>[k,v.length]));
const delays=[0,...dense];
export const input=(c,h,policy=0)=>[...(h?atDelay(c,h).packet:c.packet),[policy]];
export const packets=()=>cases.flatMap(c=>delays.map(h=>input(c,h)));
const digest=x=>hash(JSON.stringify(x));
function inspect(c,h,policy=0){
 const x=input(c,h,policy),out=propose(x);
 const d=certify(x,out),w=d.winner,valid=d.drafts.filter(a=>!a.fail);
 const fast=valid.toSorted((a,b)=>a.ops.length-b.ops.length)[0];
 assert.equal(d.guard,2);
 if(w){
  const end=w.ops.reduce(step,x[3]);
  if(!h)assert.deepEqual(end,c.observed);
  assert.ok(w.score<=fast.score&&w.peak<=fast.peak);
 }
 return {id:c.id,out,why:labels[d.why],plans:d.drafts.length-1,valid:valid.length,
  original:d.drafts[1]?.fail===0,stages:w?.ops.length??0,minimum:fast?.ops.length??0,
  peak:w?.peak??0,baseline:fast?.peak??0,
  one:h?null:interruption(c,w,1),six:h?null:interruption(c,w,6)};
}
function metrics(rows){
 const ok=rows.filter(x=>x.stages);
 return {n:rows.length,submitted:sum(rows,x=>x.original),drafts:sum(rows,x=>x.plans),eligible:sum(rows,x=>x.valid),
  proposed:ok.length,withheld:rows.length-ok.length,competing:sum(rows,x=>x.valid>=2),
  singlePossible:sum(ok,x=>x.minimum===1),requiresStages:sum(ok,x=>x.minimum>1),chosenStaged:sum(ok,x=>x.stages>1),
  totalStages:sum(ok,x=>x.stages),fewestStages:sum(ok,x=>x.minimum),lowerPeak:sum(ok,x=>x.peak<x.baseline),
  peakBpSum:sum(ok,x=>x.peak),fewestPeakBpSum:sum(ok,x=>x.baseline),
  choices:tally(ok.map(x=>x.stages)),reasons:tally(rows.map(x=>x.why))};
}
function conflict(rows,key){
 const affected=rows.filter(x=>x[key]>0);
 return {affected:affected.length,omitted:sum(affected,x=>x[key]),ids:affected.map(x=>x.id)};
}
function report(group){
 const rows=group.map(r=>r.tests[0]);
 const subset=f=>metrics(group.filter(x=>f(x.c)).map(x=>x.tests[0]));
 return {observed:metrics(rows),byType:Object.fromEntries(types.map((name,i)=>[name,subset(c=>c.k===i)])),
  direct:subset(c=>c.direct),archive:subset(c=>!c.direct),oneHour:conflict(rows,'one'),sixHours:conflict(rows,'six'),
  alternatives:penalties.slice(1).map((penalty,j)=>{
   const alt=group.map(x=>inspect(x.c,0,j+1));
   return {penalty,revised:sum(alt,(x)=>x.stages!==rows.find(y=>y.id===x.id).stages),
    ...metrics(alt),oneHour:conflict(alt,'one'),sixHours:conflict(alt,'six')};
  }),
  delayed:dense.map((hours,i)=>({hours,...metrics(group.map(x=>x.tests[i+1]))}))};
}
if(import.meta.main){
 const all=cases.map(c=>({c,tests:delays.map(h=>inspect(c,h))}));
 const outputs=all.flatMap(r=>r.tests.map(x=>x.out));
 const result={casesDigest:digest(cases),inputsDigest:digest(packets()),outputsDigest:digest(outputs),
  samples:outputs.length,primary:report(all.filter(x=>x.c.id<=145000)),replay:report(all.filter(x=>x.c.id>145000))};
 assert.equal(result.primary.observed.n,487);assert.equal(result.replay.observed.n,210);
 save('report',result);
 for(const r of [result.primary,result.replay])console.log(r.observed,r.oneHour.affected,r.sixHours.affected);
}
