import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {lock,digest} from './lock.mjs';
import {argument,replay} from './policy.mjs';
import {records} from './grade.mjs';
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
replay(records(),(a,meta)=>{
 xs.push(meta);expected.push([[1,...a.indices,a.radius]]);
 const r=report.rows.find(v=>v.id===a.id);
 for(const v of r.rows){
  xs.push(argument(r,v.j,v.s));
  expected.push([[1,...v.value],v.equal,v.raw,...(v.j?[]:[r.cdf,r.window])]);
 }
});
const results=[];
for(let i=0;i<xs.length;i+=12){
 const x=xs.slice(i,i+12);
 results.push(...(lab?await lab.predict(x):x.map(v=>forecast(model,v))));
}
assert.deepEqual(results,expected);
assert.deepEqual([report.rows.length,xs.length],[23,117]);
console.log(offline?'Local':'Live','Lab matched 23 weight and radius choices plus 94 checks, including 23 arrival curves and windows.');
save('validation',{choices:23,checks:94,digest:digest(results),checkpoint:fixed.pins.checkpoint});
