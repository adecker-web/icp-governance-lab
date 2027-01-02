// Exploratory, after scoring. Conditions on the frozen Phase 108 forecasts.
// Every experiment keeps the same 46 targets and their original timestamps.
import assert from 'node:assert/strict';
import {fit,predict} from './model.mjs';
import {measure} from './grade.mjs';
import {save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import report from './report.json' with {type:'json'};
import records from './records.json' with {type:'json'};
const rows=report.rows.map(v=>({...v,p:v.base,q:v.forecast,x:records.find(r=>r.id===v.id&&r.j===v.j).x}));
const base=report.all.baseline.loss;
const ids=[...new Set(rows.map(v=>v.id))];
const train=data.train.map(v=>v.id),split=data.train[34].code[0];
const refit=id=>fit(data.train.filter(v=>v.id!==id).map(v=>v.code),data.archive,split);
const test=(m,omit)=>rows.map(v=>predict(m,v.x,{omit})[2]);
const runs=[],teams=[];
for(const id of [0,...train]){
 const m=id?refit(id):fixed.model;
 const v=m.slice(1,3).map(r=>r.slice(1,1+r[0]));
 teams.push({id,masks:v});
 for(const omit of [0,...ids]){
  const values=test(m,omit);
  const metrics=measure(rows.map((v,k)=>({...v,q:values[k]})));
  if(!id&&!omit)assert.deepEqual(metrics,report.all.phase110);
  if(!id&&omit)assert.equal(report.omissions.find(v=>v.id===omit).loss,metrics.loss);
  if(id&&!omit)assert.equal(report.refits.find(v=>v.id===id).loss,metrics.loss);
  runs.push({id,omit,values,...metrics});
 }
}
const paired=runs.filter(r=>r.id&&r.omit);
const count=f=>paired.filter(f).length;
const changes=rows.map((v,k)=>{
 const arr=paired.map(r=>r.values[k]).sort((a,b)=>a-b);
 const n=arr.length;
 return {id:v.id,j:v.j,min:arr[0],max:arr.at(-1),median:Math.floor((arr[n/2-1]+arr[n/2])/2),
  reversals:arr.filter(q=>(q>=5000)!==(v.p>=5000)).length};
});
const summary={tests:paired.length,benefit:count(r=>r.loss<base),netFix:count(r=>r.fixes>r.harms),
  harms:count(r=>r.harms>0),both:count(r=>r.loss<base&&r.fixes>r.harms&&!r.harms),
  worst:paired.reduce((a,b)=>a.loss>b.loss?a:b),best:paired.reduce((a,b)=>a.loss<b.loss?a:b)};
const median=measure(rows.map((v,i)=>({...v,q:changes[i].median})));
const held=measure(rows.map((v,i)=>{
 const {min,max}=changes[i];
 return {...v,q:min<5000&&max>=5000?v.p:v.q};
}));
const atRisk=report.refits.filter(v=>v.loss>=base).map(v=>{
 const result=runs.find(c=>c.id===v.id&&!c.omit),m=teams.find(c=>c.id===v.id);
 return {...m,loss:result.loss,changed:rows.filter((r,k)=>r.q!==result.values[k]).length};
});
// Deleting a target from the score is different from withholding it as a lesson.
const influence=ids.map(id=>{
 const others=rows.filter(r=>r.id!==id);
 const reduced=others.map(r=>({...r,q:predict(fixed.model,r.x,{omit:id})[2]}));
 return {id,original:measure(others,r=>r.p).loss,scoreOnly:measure(others).loss,alsoOmit:measure(reduced).loss};
});
assert.equal(paired.length,1196);
const result={exploratory:true,live:false,summary,changes,median,held,atRisk,influence,teams};
save('stress',result);
console.log(summary.tests,summary.benefit,summary.netFix,summary.harms,summary.both,summary.best.loss,summary.worst.loss);
console.log(median,held,changes.filter(v=>v.reversals),atRisk,influence.filter(v=>v.alsoOmit>=v.original));
