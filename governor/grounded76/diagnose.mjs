// Post-score descriptions. These never enter the learned model, gate or registered grade.
import assert from 'node:assert/strict';
import {save} from './io.mjs';
import p from './predictions.json' with {type:'json'};
import targets from './targets.json' with {type:'json'};
import results from './results.json' with {type:'json'};
import {ops} from './evidence.mjs';
import {methods} from './plan.mjs';
import {evidence} from './check.mjs';
import replay from './feedback.json' with {type:'json'};
const key=new Map(targets),cases=[];
const gains={},byOperation={},errors=[],withoutRequest=[];
for(const method of ['fixed','phase75','keyword','learned','noCode','initial','noGen2'])gains[method]={wins:[],losses:[]};
const byFamily=new Map(),outsideErrors={};
for(const [id,,i,g] of p.proposals){
 if(i===-1)continue;
 const r=p.rows[i],y=key.get(id);
 if(!byFamily.has(r.family))byFamily.set(r.family,[]);
 byFamily.get(r.family).push([id,y]);
 if(g!=='primary'){
  const chosen=ops[r.preds[0]];
  if(y!==chosen&&!r.priorAsk&&!r.flags.length){
   const label=y+' → '+chosen;
   (outsideErrors[label]??=[]).push(id);
  }
  continue;
 }
 cases.push({y,preds:r.preds.map(i=>ops[i])});
 const choice=ops[r.preds[0]],hit=choice===y,ask=r.priorAsk||r.flags.length>0;
 const a=byOperation[y]??={n:0,correct:0,top3:0,shortlist:0,requested:0,wrong:{}};
 a.n++;a.correct+=+hit;a.top3+=+r.top.includes(ops.indexOf(y));a.shortlist+=+r.shortlist.includes(ops.indexOf(y));a.requested+=+ask;
 if(!hit){
  a.wrong[choice]=(a.wrong[choice]??0)+1;
  errors.push(id);if(!ask)withoutRequest.push(id);
 }
 if(r.supported)assert.ok(evidence(r.preds[0],r.position));
 for(const [m,c] of Object.entries(gains)){
  const other=ops[r.preds[methods.indexOf(m)]]===y;
  if(other!==hit)c[hit?'wins':'losses'].push(id);
 }
}
for(const [m,c] of Object.entries(gains)){
 assert.equal(c.wins.length,results.primary.scores[m].wins);assert.equal(c.losses.length,results.primary.scores[m].losses);
}
assert.deepEqual(errors,results.errors);assert.equal(withoutRequest.length,results.primary.retainedErrors);
const feedback=xs=>({n:xs.length,combined:xs.filter(x=>x[2]===x[3]).length,learned:xs.filter(x=>x[2]===x[4]).length,fixed:xs.filter(x=>x[2]===x[5]).length});
const families=p.proposals.filter(x=>x[3]==='primary').map(([id,,i])=>{
 const cases=byFamily.get(p.rows[i].family);
 return [id,cases.length,new Set(cases.map(x=>x[1])).size];
});
const sorted=Object.fromEntries(Object.entries(byOperation).sort((a,b)=>b[1].n-a[1].n));
// A frequent operation can dominate the count. Report it separately and give each operation equal weight.
const dominant=Object.keys(sorted)[0],other=cases.filter(r=>r.y!==dominant);
const sensitivity={dominant,n:sorted[dominant].n,remaining:other.length,operations:Object.keys(sorted).length};
sensitivity.byMethod=Object.fromEntries(methods.map((m,j)=>{
 const correct=xs=>xs.filter(row=>row.preds[j]===row.y).length;
 const fractions=Object.entries(sorted).map(([y,a])=>correct(cases.filter(row=>row.y===y))/a.n);
 return [m,{otherCorrect:correct(other),macro:fractions.reduce((a,b)=>a+b,0)/fractions.length}];
}));
assert.equal(Object.values(outsideErrors).flat().length+withoutRequest.length,results.all.retainedErrors);
save('diagnosis',{sensitivity,outsideErrors,replay:feedback(replay),mistakes:feedback(replay.filter(x=>x[1])),byOperation:sorted,gains,withoutRequest,families});
