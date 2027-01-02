import assert from 'node:assert/strict';
import {compact,evidence,build} from '../mix108/source.mjs';
import {notes} from '../evidence101/memory.mjs';
import {train,infer} from '../mix108/train.mjs';
import {fit,predict} from '../mix108/model.mjs';
import data from '../mix108/input.json' with {type:'json'};
import fixed from '../mix108/lock.json' with {type:'json'};
import records from '../mix108/records.json' with {type:'json'};
import fleets from '../mix108/fleets.json' with {type:'json'};

const frames=[...data.fresh,...data.replay],rows=data.train.map(r=>r.code);
assert.deepEqual(build(),data);assert.deepEqual(train(),fixed);
assert.throws(()=>fit([]));assert.throws(()=>fit(rows.concat([rows[0]])));
assert.throws(()=>fit(rows.map(r=>r.with(3,r[1]-r[0]+2))));
for(const [id,counts] of fleets){
 const state=counts.flatMap(([key,n])=>Array(n).fill(key)).map((v,j)=>[j,v]);
 assert.deepEqual(compact(state.reverse()),counts);
 assert.throws(()=>compact(state.with(0,state[1])));
 const f=frames.find(v=>v.id===id)??data.train.find(v=>v.id===id);
 const t=f.t??f.code[0];
 assert.deepEqual(evidence(new Map([...notes].filter(([,v])=>v.filed<t)),id,t,counts),f.e);
}
for(const f of frames){
 const expected=records.filter(r=>r.id===f.id);
 for(let k=1;k<=f.checks.length;k++){
  assert.deepEqual(infer(fixed,{...f,checks:f.checks.slice(0,k)}),expected.slice(0,k));
 }
 for(const c of f.checks){
  const x=c.x;
  for(const val of [null,-1,1.1,NaN,Infinity,'1'])assert.deepEqual(predict(fixed.model,x.with(5,val)),[0]);
  for(const p of [0,1,4999,5000,10000])for(const q of [0,4999,5000,10000]){
   const v=x.with(1,p).with(2,q),r=predict(fixed.model,v);
   assert.ok(r[0]===1&&r[1]===p&&r[2]<=p&&r[2]>=0);
   assert.ok(r.slice(5,10).every(n=>n<=p));
   assert.equal(r[2],r[4]?Math.max(r[3],Math.min(p,q)):r[3]);
   for(const absent of [v.with(5,0),[...v.slice(0,6),0,0,47,47]]){
    const out=predict(fixed.model,absent);
    assert.equal(out[11],1);assert.equal(out[2],Math.min(p,q));
   }
  }
 }
}
const f=frames.find(a=>a.id===144830);
const altered=new Map(notes),earlier=f.e.old.find(v=>v[0]===144740)[0];
altered.set(earlier,{...notes.get(earlier),text:'GuestOS unrelated changes. Other. Enable a feature'});
assert.equal(evidence(altered,f.id,f.t,f.e.counts).z[1],0);
for(const k of [6,7]){
 const x=f.checks[0].x.with(k,0),a=predict(fixed.model,x);
 assert.equal(a[4],0);assert.equal(a[2],a[3]);
}
console.log('Verified filing cutoffs, fleet permutations, prefixes, bounds, fallbacks and evidence changes.');
