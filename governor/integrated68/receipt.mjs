import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {live,verify,id} from './api.mjs';
const mode=process.argv[2];
const opening=mode==='collect'?undefined:JSON.parse(read('integrated68/opening.json'));
if(opening)await verify(opening);
if(mode==='collect'||mode==='live'||mode==='audit'){
 const b=await live(opening);
 const tests=await Promise.all([[0,0],[12,2],[18,5],[5,8],[23,9]].map(([k,f])=>b.drill(k,f)));
 assert.deepEqual(tests.map(x=>x[0]),[0,1,2,1,2]);
 if(mode==='collect'){
  assert.equal(b.rows.length,0);
  write('build/68/opening.json',JSON.stringify(b.receipt)+'\n');
 }
 if(mode==='audit'){
  const p=JSON.parse(read('integrated68/predictions.json'));
  await b.check(p.predictions.map(r=>r.v));
  for(let i=0;i<240;i+=8)await Promise.all(Array.from({length:8},(_,k)=>b.drill(Math.floor((i+k)/10),(i+k)%10)));
  console.log('Verified all 240 drill outcomes and',p.predictions.length,'Lab decisions');
 }
 console.log(id,b.receipt.wire.split('\n')[0],b.status);
}else{
 assert.ok(!mode);console.log(id,'opening certificate verified');
}
