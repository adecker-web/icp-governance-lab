import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {forecast} from './model.mjs';
import {lock,digest,queries} from './lock.mjs';
import m from './model.json' with {type:'json'};
import inputs from './panel.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import {opening} from './host.mjs';
assert.deepEqual(lock(),fixed);
const offline=process.argv[2]==='--offline';
if(!offline)assert.ok(opening,'No live Lab receipt. Use --offline for the local verifier.');
const lab=offline?null:await live(opening.id);
if(opening)await verify(opening);
const rows=[...inputs.fresh,...inputs.replay].flatMap(queries);
const results=[];
for(let i=0;i<rows.length;i+=96){
 const batches=[];
 for(let j=i;j<i+96&&j<rows.length;j+=32){
  const batch=rows.slice(j,j+32);
  batches.push(lab?lab.predict(batch):batch.map(q=>forecast(m,q)));
 }
 results.push(...(await Promise.all(batches)).flat());
}
assert.equal(results.length,525);
assert.equal(digest(results),fixed.raw);
console.log(offline?'Local check':'Live Lab check',results.length,'predictions match');
save('validation',{forecasts:results.length,digest:fixed.raw,checkpoint:fixed.pins.checkpoint});
