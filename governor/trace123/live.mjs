import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {lab,live,verify} from './api.mjs';
const open=process.argv.includes('--open');
const client=await live();
if(open){
 const id=JSON.parse(readFileSync('deploy/trace123/.icp/data/mappings/ic.ids.json'))['governance-trace123'];
 assert.equal(id,lab);
 assert.deepEqual(await verify(client.receipt,null,id),client.meta);
 writeFileSync('build/123/opening.json',JSON.stringify(client.receipt)+'\n');
}else{
 const saved=JSON.parse(readFileSync('trace123/opening.json'));
 await verify(saved);assert.equal(client.receipt.wire,saved.wire);
}
const calls=[client.scores,...[0,1,2,3].map(w=>()=>client.reviews(w)),
 ...[[0,0],[0,72],[0,73],[1,0],[1,49],[1,50],[2,25],[2,26],[3,0]].map(([w,i])=>()=>client.example(w,i)),
 ...[[1,1,1,1],[1,-1,1,1],[1,1,0,1],[1,1,1,0],[0,-1,1,1],[1,2,1,1]].map(args=>()=>client.compare(...args))];
for(let i=0;i<calls.length;i+=4)await Promise.all(calls.slice(i,i+4).map(f=>f()));
console.log('Certified comparison, 73 proposals, 50 modules and 26 other filings.',calls.length,'queries matched',client.meta);
