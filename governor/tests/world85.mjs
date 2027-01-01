import assert from 'node:assert/strict';
import {advise,inspect,resume,choices} from '../world85/plan.mjs';
import {check,checkpoint,verifyWorld} from '../world85/check.mjs';
import {sample,probes,recoveries,edit} from '../world85/fixtures.mjs';
import {fit} from '../world85/head.mjs';
import {packet,settings} from '../world85/scenario.mjs';
import enc from '../replan83/features.json' with {type:'json'};
import models from '../world85/model.json' with {type:'json'};
import archive from '../world85/archive.json' with {type:'json'};
for(const [i,src] of [archive.training,archive.mature].entries()){
 assert.deepEqual(models[i],fit(src.map(r=>r.slice(1)),enc.features));
 for(const v of models[i])for(let j=4;j<8;j++)assert.ok(v[j]>=v[j+4]&&v[j]<=10000);
}
assert.equal(choices.length,16);assert.equal(new Set([...archive.training,...archive.test].map(r=>r[0])).size,archive.training.length+archive.test.length);
for(const [i,x] of probes.entries()){
 const a=advise(x);assert.ok([1,2].includes(a[0][1]));
 if(i>=3&&i<28){check(x);for(const z of [0,1])checkpoint(x,a,z)}
 else assert.equal(a.length,1);
}
for(const [i,[x,v]] of recoveries.entries())assert.equal(resume(x,v).length,i<50?2:1);
for(const [k,v,j] of [[3,1,3],[3,2,4],[2,121,2],[4,1,5],[5,0,6],[5,11,6]])assert.deepEqual(advise(edit(sample,0,k,v)),[[j,j===3?1:2]]);
assert.deepEqual(resume([],[[0,0,0,1]]),[[3,1]]);
for(const [i,p] of archive.pairs.entries()){
 const e=settings(p,i%4,Array.from({length:12},(_,j)=>i+2*j));
 if(i%10===0)e[0]=i%20===0?10000:0;
 const x=packet(p,e,i%5,i%2),a=check(x);
 for(const z of [0,1]){
  const {proof}=checkpoint(x,a,z);
  for(const mask of [0,7,11,13,14])assert.deepEqual(resume(x,edit(proof,0,5,mask)),[[6,2]]);
  assert.deepEqual(resume(x,edit(proof,0,3,1)),[[3,1]]);
  assert.deepEqual(resume(x,edit(proof,0,2,121)),[[2,2]]);
  assert.deepEqual(resume(x,edit(proof,2,0,900)),[[7,2]]);
 }
 verifyWorld(inspect(x),p.labels.map(v=>v*10000));
}
console.log('Checked',archive.pairs.length,'pairs, 16 schedules, both continuations, guards, models and accounting');
