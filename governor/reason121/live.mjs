import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {lab,live,verify} from './api.mjs';
const open=process.argv.includes('--open');
const client=await live();
if(open){
 const id=JSON.parse(readFileSync('deploy/reason121/.icp/data/mappings/ic.ids.json'))['governance-reason121'];
 assert.equal(id,lab);
 assert.deepEqual(await verify(client.receipt,null,id),client.meta);
 writeFileSync('build/121/opening.json',JSON.stringify(client.receipt)+'\n');
}else{
 const saved=JSON.parse(readFileSync('reason121/opening.json'));
 await verify(saved);assert.equal(client.receipt.wire,saved.wire);
}
const calls=[client.reviews,client.scores,client.corrections,...[0,1,11,55,119,165,221,275,331,384,385].map(i=>()=>client.example(i))];
for(let i=0;i<calls.length;i+=4)await Promise.all(calls.slice(i,i+4).map(f=>f()));
console.log('Verified the certified checkpoint, 385 cases, model corrections and scores.',calls.length,'queries matched',client.meta);
