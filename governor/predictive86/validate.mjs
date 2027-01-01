import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {forecast} from './model.mjs';
import {lock,digest} from './lock.mjs';
import m from './model.json' with {type:'json'};
import inputs from './inputs.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import saved from './opening.json' with {type:'json'};
assert.deepEqual(lock(),fixed);
const offline=process.argv[2]==='--offline';
const lab=offline?null:await live(saved.id);
const meta=await verify(saved);
const results={id:meta.id,tag:meta.tag};
for(const [field,rows] of [['archived',inputs.test],['forward',inputs.forward]]){
 const answer=[],batches=[];
 for(let i=0;i<rows.length;i+=20)batches.push(rows.slice(i,i+20).map(r=>[0,0,...r[5]]));
 for(let i=0;i<batches.length;i+=3){
  const batch=await Promise.all(batches.slice(i,i+3).map(a=>lab?lab.predict(a):a.map(r=>forecast(m,r))));
  answer.push(...batch.flat());
 }
 assert.equal(digest(answer),fixed[field+'Hash']);
 results[field]={n:answer.length,digest:digest(answer)};
 console.log(lab?'Verified in Lab':'Replayed locally',field,answer.length);
}
save('validation',results);
