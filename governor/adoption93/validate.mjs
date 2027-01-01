import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {forecast,issue,query} from './model.mjs';
import {lock,digest} from './lock.mjs';
import m from './model.json' with {type:'json'};
import inputs from "./input.json" with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
assert.deepEqual(lock(),fixed);
const offline=process.argv[2]==='--offline';
const lab=offline?null:await live(opening.id);
await verify(opening);
const rows=[...inputs.fresh,...inputs.replay].flatMap(r=>[issue(r.family),...r.days.map((_,d)=>query(r,d))]);
const results=[];
for(let i=0;i<rows.length;i+=96){
 const batches=[];
 for(let j=i;j<i+96&&j<rows.length;j+=32){
  const batch=rows.slice(j,j+32);
  batches.push(lab?lab.predict(batch):batch.map(q=>forecast(m,q)));
 }
 results.push(...(await Promise.all(batches)).flat());
}
assert.equal(results.length,550);
assert.equal(digest(results),fixed.raw);
console.log(offline?'Local check':'Live Lab check',results.length,'predictions match');
save('validation',{forecasts:525,issues:25,delays:results.filter(x=>x[0][1]===22).length,digest:fixed.raw,checkpoint:fixed.pins.checkpoint});
