import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checks,grade} from '../adoption93/grade.mjs';
import {forecast,fit,issue} from '../adoption93/model.mjs';
import {probes} from '../adoption93/controls.mjs';
import {codes} from '../intent92/model.mjs';
import m from '../adoption93/model.json' with {type:'json'};
import data from '../adoption93/input.json' with {type:'json'};
import report from '../adoption93/report.json' with {type:'json'};
import fixed from '../adoption93/lock.json' with {type:'json'};
assert.deepEqual(grade(),report);
assert.deepEqual(fit(data.train),m);
assert.throws(()=>fit([...data.train,data.train[0]]));
assert.throws(()=>fit([[1,1,2,0,0,0,0,0,1,0]]));
assert.deepEqual(m[21*13],[52,62]);assert.deepEqual(m[44*13],[64,86]);
assert.equal(m[22*13][1],52);
const ids=new Set(data.train.map(x=>x[0]));
assert.equal(ids.size,62);assert.ok(fixed.rows.every(r=>!ids.has(r.id)));
for(const x of [null,{},[NaN],[-1],Array(8),[1,0,0,0,0,0,0,1],[21,1,0,0,0,0,1,0]])assert.deepEqual(forecast(m,x),[[0]]);
for(const f of [0,1,2]){
 assert.ok(forecast(m,issue(f))[1].every(p=>p>0&&p<10000));
 for(let d=0;d<21;d++)for(const flags of codes)for(const p of [0,1,3579,9999,10000]){
  const after=forecast(m,[d,f,3,...flags,p,0]);
  assert.deepEqual(after[1],[10000,10000]);assert.deepEqual(after[3],[p,p]);
  const [,q,[t],y]=forecast(m,[d,f,d<2?0:1,...flags,p,Number(d===2)]);
  assert.ok(q.every(v=>v>0&&v<=10000));
  assert.ok(y.every((v,i)=>v===Math.floor(t*q[i]/10000)&&v<=t&&v<=q[i]));
  if(m[d*13][0]===0)assert.equal(t,p);
 }
}
for(const [group,n] of [['fresh',6],['replay',19]]){
 const g=report.groups[group];
 assert.deepEqual(checks(g,n),report.failures[group]);
 assert.deepEqual(checks({...g,delay:null},n),['coverage']);
 assert.deepEqual(checks(g,n+1),['coverage']);
 assert.deepEqual(checks({...g,inactive:null},n),['coverage']);
 assert.equal(g.unchanged+g.waiting.n,g.daily.n);
 const all=structuredClone(g);
 for(const t of ['issue','delay','daily','active','inactive'])all[t].results.recent.loss=0;
 assert.deepEqual(checks(all,n),[]);
}
assert.equal(report.promote,false);assert.equal(report.voting,false);
assert.equal(probes.length,196);
assert.deepEqual(JSON.parse(readFileSync('adoption93/validation.json')).digest,fixed.raw);
console.log('Adoption weights, probability bounds, missing evidence, pass-through and publication locks verified.');
