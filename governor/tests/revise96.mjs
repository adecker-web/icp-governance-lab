import assert from 'node:assert/strict';
import {fit,cue,forecast,calibrate} from '../revise96/model.mjs';
import {grade,checks,ranking} from '../revise96/grade.mjs';
import {extract} from '../revise96/data.mjs';
import {diagnostics} from '../revise96/diagnose.mjs';
import {lock} from '../revise96/lock.mjs';
import input from '../revise96/input.json' with {type:'json'};
import audit from '../revise96/audit.json' with {type:'json'};
import fixed from '../revise96/lock.json' with {type:'json'};
import model from '../revise96/model.json' with {type:'json'};
import report from '../revise96/report.json' with {type:'json'};
import independent from '../revise96/independent.json' with {type:'json'};
import diag from '../revise96/diagnostics.json' with {type:'json'};

assert.deepEqual(lock(),fixed);
assert.deepEqual(grade(),report);
assert.deepEqual(diagnostics(),diag);
assert.deepEqual(extract(),{data:input,audit});
assert.deepEqual(fit(input.train),model);
assert.equal(audit.length,52);assert.equal(input.train.length,12);assert.equal(model.length,9);
assert.ok(!audit.some(a=>fixed.rows.some(r=>r.id===a.id)));
assert.deepEqual(fit([[1,2,1,1],[2,2,1,0],[3,2,1,1],[4,3,1,1]]),[[2,1,6666,3],[3,1,10000,1]]);
for(const rows of [[[0,2,1,1]],[[1,1,1,0]],[[1,2,1,1],[1,2,1,0]],[[1,2,0,1]],[[1,3,1,2]]])
 assert.throws(()=>fit(rows));
const doc=(text,kind=2,commits=1)=>({kind,commits,text:'GuestOS unrelated changes. Node. '+text});
for(const s of ['Enable a flag','activate logging','turn on batching'])assert.equal(cue(doc(s)),3);
for(const s of ['No listed change.','enable','Do not enable logging','enable x and disable y','might turn on x',''])
 assert.equal(cue(doc(s)),1);
assert.equal(cue(doc('enable x',1)),0);
assert.equal(cue(doc('enable x',0)),1);
assert.equal(cue(doc('enable x',2,0)),1);
assert.equal(cue(doc('raise a limit')),2);
for(const v of [null,[],[0,0,0,0,0,0],[10001,0,0,0,0],[5,1,0,0,1],[5,1,8,0,0],[5,3,0,1.1,0],[1,1,0,53,2]])
 assert.deepEqual(forecast(model,v),[[0]]);
// Three labels but a single deletion brings the score back to a tie. Keep the prior.
const sensitive=fit([[1,2,1,0],[2,2,2,0],[3,2,3,1]]);
assert.deepEqual(forecast(sensitive,[5000,2,0,1,0]),[[1,5000,5000,8],[3,10000,4000,2500,5000]]);
assert.equal(forecast(model,[2500,3,0,1,0])[0][3],0);
assert.equal(forecast(model,[7500,2,0,1,0])[0][3],0);
let count=0;
for(let p=0;p<=10000;p++){
 const adjusted=calibrate(p);
 assert.ok(adjusted>=0&&adjusted<=10000&&(!p||adjusted>=calibrate(p-1)));
 assert.equal(adjusted>=5000,p>=5000);
 for(const code of [2,3]){
  const [[ok,q,final,why],[n,sum,raw,lo,hi]]=forecast(model,[p,code,0,1,0]);
  assert.equal(ok,1);assert.ok(0<=lo&&lo<=raw&&raw<=hi&&hi<=10000);
  const entries=model.filter(g=>g[0]===code);
  assert.equal(entries.length,n);
  const drops=entries.map(g=>Math.floor((2*p+sum-g[2])/(n+1)));
  assert.equal(!why,[raw,...drops].every(x=>(x<5000)!==(p<5000)));
  assert.equal(q,why?p:raw);assert.equal(final,why?p:calibrate(raw));
  count++;
 }
}
for(const p of [0,4999,5000,10000])for(const code of [0,1,2,3])
 for(const [flags,n,t] of [[0,0,0],[4,1,1],[0,1,2],[8,1,3],[1,1,0],[2,1,0],[3,1,0]]){
  const [[,a,b,why]]=forecast(model,[p,code,flags,n,t]);
  assert.ok(why&&a===p&&b===p);
 }
assert.deepEqual(report.failures,{fresh:['calibration vs calibrated95'],replay:[]});
assert.equal(report.status,'reject');assert.ok(!report.promote&&!report.voting);
assert.deepEqual(report.rank,{pairs:253,inversions:0,newTies:0});
assert.equal(ranking([{delay:[0,0,0,0,0,1,4]},{delay:[0,0,0,0,0,3,2]}]).inversions,1);
assert.equal(diag.targeted.length,5);
assert.ok(diag.targeted.every(x=>!x.active&&x.phase95>=5000&&x.phase96<5000));
assert.equal(independent.changes.length,8);
for(const [k,g] of Object.entries(report.groups)){
 for(const [name,values] of Object.entries(independent.errors[k]))
  assert.deepEqual(values,Object.values(g[name].results).map(v=>[v.loss,v.abs]));
 assert.deepEqual(checks({...g,delay:null},g.releases),['coverage']);
 assert.equal(g.flips.length,g.revised.n);
 assert.ok(g.flips.every(r=>r.active===0&&r.from>=5000&&r.to<5000));
 assert.equal(diag.groups[k].noRepairs.flips.length,0);
}
for(const change of [g=>g.under[6]++,g=>g.over[6]=g.over[2],g=>g.rank.inversions++,
 g=>g.active.results.final96.loss++,g=>g.delay.results.final96.loss=g.delay.results.blend95.loss]){
 const g=structuredClone(report.groups.replay);change(g);assert.ok(checks(g,19).length);
}
console.log('Verified grouping, evidence exclusions, all',count,'prior and signal pairs, and decision criteria.');
