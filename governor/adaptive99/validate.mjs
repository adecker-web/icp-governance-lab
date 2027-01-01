import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {lock,digest} from './lock.mjs';
import {forecast} from './model.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
import report from './report.json' with {type:'json'};
import {marks} from '../survival98/model.mjs';
assert.deepEqual(lock(),fixed);
const offline=process.argv[2]==='--offline';
const lab=offline?null:await live(opening.id);
await verify(opening);
const xs=[],expected=[];
for(const r of report.rows)for(const a of r.checks){
 xs.push([...r.x,a.t,a.seen]);
 const details=forecast(model,xs.at(-1));
 assert.deepEqual(details[1],a.weights);assert.deepEqual(details[2],r.intervals[3]);
 assert.deepEqual(details.slice(5),a.by.slice(0,5).map((p,j)=>[p,a.next[j]]));
 expected.push([1,a.by[5],a.next[5]]);
}
const results=[];
for(let i=0;i<xs.length;i+=16){
 const x=xs.slice(i,i+16);
 results.push(...(lab?await lab.predict(x):x.map(v=>forecast(model,v))));
}
assert.deepEqual(results.map(r=>r[0]),expected);
const controls=xs.filter(r=>marks.includes(r[5])).length;
assert.deepEqual([report.rows.length,xs.length,controls],[23,244,94]);
console.log(offline?'Saved':'Live','Lab matched',xs.length,'states including all',controls,'scored checks.');
save('validation',{states:xs.length,landmarks:controls,digest:digest(results),checkpoint:fixed.pins.checkpoint});
