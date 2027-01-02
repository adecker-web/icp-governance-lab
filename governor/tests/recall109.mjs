import assert from 'node:assert/strict';
import {fit,predict} from '../recall109/model.mjs';
import {train,infer} from '../recall109/train.mjs';
import {build} from '../recall109/source.mjs';
import fixed from '../recall109/lock.json' with {type:'json'};
import data from '../recall109/input.json' with {type:'json'};
import records from '../recall109/records.json' with {type:'json'};
import previous from '../mix108/records.json' with {type:'json'};
import {predict as oldPredict} from '../mix108/model.mjs';
import old from '../mix108/lock.json' with {type:'json'};

const lessons=data.train.map(v=>v.code),frames=[...data.fresh,...data.replay];
assert.deepEqual(train(),fixed);assert.deepEqual(build(),data);
assert.throws(()=>fit([]));assert.throws(()=>fit(lessons.concat([lessons[0]])));
assert.throws(()=>fit(lessons.toReversed()));assert.throws(()=>fit(lessons.with(0,lessons[0].with(2,1e8))));
const split=lessons[34][0];
// Parent ranking is immune to any later training label, even overlapping ones.
const changed=fit(lessons.map(r=>r[1]<split?r:r.with(2,r[2]?0:1)));
for(const j of [0,1]){
 assert.deepEqual(changed[j].slice(6,14),fixed.model[j].slice(6,14));
 const v=fixed.model[j];
 const survivors=[];
 for(let k=14;k<v.length;k+=3)if(v[k+1]+v[k+2]<v[5]&&v[4]>=4)survivors.push(v[k]);
 assert.deepEqual(v.slice(1,v[0]+1),survivors.slice(0,2));
}
for(const f of frames){
 const rows=records.filter(v=>v.id===f.id);
 for(let n=1;n<=rows.length;n++)assert.deepEqual(infer(fixed,{...f,checks:f.checks.slice(0,n)}),rows.slice(0,n));
}
for(const {x,answer,id,j} of records){
 const [,p,next,before,action,k,votes]=answer;
 const earlier=previous.find(v=>v.id===id&&v.j===j);
 assert.equal(p,earlier.answer[1]);assert.equal(before,earlier.answer[2]);
 assert.deepEqual(predict(fixed.model,x),answer);
 assert.equal(answer.length,10+6*k);
 assert.ok(next<=p&&next>=x[4]&&Math.abs(next-before)<=2500);
 if(action!==1)assert.equal(next,before);
 assert.equal(action===1,2*votes>k);
 for(let a=10;a<answer.length;a+=6){
  const [,size,,bad,,vote]=answer.slice(a);
  assert.equal(Boolean(vote),size>=4&&bad>0&&4*(bad-1)>=size-1);
 }
 for(const i of [5,6]){
  const noEvidence=predict(fixed.model,x.with(i,0));
  assert.equal(noEvidence[4],2);assert.equal(noEvidence[2],before);
 }
 for(const v of [-1,null,'0',2.5,Infinity,NaN])assert.deepEqual(predict(fixed.model,x.with(7,v)),[0]);
 for(const q of [0,4999,5000,p].filter(n=>n<=p)){
  for(const t of [0,21599,21600,43199])for(const floor of [0,q]){
   const v=predict(fixed.model,x.with(1,t).with(3,q).with(4,floor));
   assert.ok(v[0]&&v[2]>=floor&&v[2]<=p&&Math.abs(v[2]-q)<=2500);
  }
 }
 if(earlier.answer[4])for(const key of [6,7]){
  const missing=oldPredict(old.model,earlier.x.with(key,0));
  const alt=predict(fixed.model,x.with(3,missing[2]).with(4,0));
  assert.equal(alt[3],missing[2]);assert.equal(alt[1],answer[1]);
 }
}
// Arrival encoded as floor(seconds) + 1. At the decision instant the
// example is still eligible. At the target it counts as late.
const test=(t,delay)=>{
 const row=[0,200000,delay,0,1,1,5000,1,0,0,0];
 const m=[[0],[0],...Array(5).fill(row)];
 return predict(m,[0,t,10000,7000,0,47,1,1,5000,1,0,0,0]);
};
for(const t of [0,21600]){
 if(t)assert.equal(test(t,t)[7],0);
 assert.equal(test(t,t+1)[12],5);assert.equal(test(t,t+86400)[12],5);
 assert.equal(test(t,t+86401)[12],0);assert.equal(test(t,0)[12],0);
}
console.log('Verified closed training prefixes, survivor tests, deadlines, attribution, missing data and vote thresholds.');
