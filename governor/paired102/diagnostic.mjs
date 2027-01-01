// Post-hoc error attribution, explicitly outside the registered evaluation.
// Reuse only the frozen outputs. This module cannot change any live rule.
import assert from 'node:assert/strict';
import report from './report.json' with {type:'json'};
import inputs from './input.json' with {type:'json'};
import {summarize} from './grade.mjs';
import {save} from './io.mjs';

const roles=new Map([...inputs.fresh,...inputs.replay].map(r=>[r.id,r.e?.role??0]));
const full=report.rows;
function score(rows,mask,arm){
 const sample=rows.map(r=>({...r,tests:r.tests.map(t=>{
  const by=t.by.slice();
  by[4]=by[mask&roles.get(r.id)?arm:1];
  return {...t,by};
 })}));
 const s=summarize(sample),result=s.scores[4];
 return {releases:s.n,by:result.by,relativeTo101:result.by/s.scores[1].by-1,
  changed:s.changes,flips:s.flips,first:result.first,hour12:result.hour12};
}
const subsets={all:full};
for(const name of ['fresh','replay']){
 const ids=new Set(inputs[name].map(a=>a.id));
 subsets[name]=full.filter(r=>ids.has(r.id));
}
for(const [j,f] of report.families.entries())subsets['withoutGroup'+(j+1)]=full.filter(r=>!f.ids.includes(r.id));
const results={};
for(const [key,rows] of Object.entries(subsets)){
 const scores={};
 for(const [arm,name] of [[2,'early'],[3,'waiting'],[4,'paired']]){
  scores[name]=Object.fromEntries(['neither','parent','variant','both'].map((direction,k)=>[direction,score(rows,k,arm)]));
  const {neither,variant,parent,both}=scores[name];
  assert.ok(Math.abs(variant.by+parent.by-neither.by-both.by)<1e-14);
 }
 results[key]=scores;
}
assert.equal(results.all.paired.both.by,report.all.scores[4].by);
assert.equal(results.all.paired.neither.by,report.all.scores[1].by);
const differences=full.map(r=>({id:r.id,role:roles.get(r.id),lossChange:score([r],3,4).by-score([r],0,4).by}));
const flips=full.flatMap(r=>r.tests.filter(t=>(t.by[1]>=5000)!==(t.by[4]>=5000))
 .map(t=>({id:r.id,j:t.j,outcome:r.y,phase101:t.by[1],paired:t.by[4]})));
save('diagnostic',{postHoc:true,eligibleForSelection:false,results,differences,flips});
for(const [arm,v] of Object.entries(results.all))console.log(arm,v.variant);
