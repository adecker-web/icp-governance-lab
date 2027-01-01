import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {lock,digest} from './lock.mjs';
import {forecast} from './model.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
import report from './report.json' with {type:'json'};
assert.deepEqual(lock(),fixed);
const offline=process.argv[2]==='--offline';
const lab=offline?null:await live(opening.id);
await verify(opening);
const xs=[],expected=[];
for(const r of report.rows)for(const a of r.checks){
 xs.push([...r.x,a.t,a.seen]);expected.push([1,a.by[3],a.next[3]]);
}
const results=[];
for(let i=0;i<xs.length;i+=24){
 const x=xs.slice(i,i+24);
 results.push(...(lab?await lab.predict(x):x.map(v=>forecast(model,v))));
}
assert.deepEqual(results.map(r=>r[0]),expected);
assert.equal(report.rows.length,23);
const controls=report.rows.flatMap(r=>r.checks.filter(a=>a.range)).length;
assert.equal(controls,94);
console.log(offline?'Saved':'Live','Lab verified',xs.length,'forecast states for 23 releases including',controls,'landmark checks.');
save('validation',{states:xs.length,landmarks:controls,digest:digest(results),checkpoint:fixed.pins.checkpoint});
