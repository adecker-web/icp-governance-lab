import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {lab,live,verify} from './api.mjs';
const open=process.argv.includes('--open');
const client=await live();
if(open){
 const id=JSON.parse(readFileSync('deploy/reader129/.icp/data/mappings/ic.ids.json'))['governance-reader129'];
 assert.equal(id,lab);
 assert.deepEqual(await verify(client.receipt,null,id),client.meta);
 writeFileSync('build/129/opening.json',JSON.stringify(client.receipt)+'\n');
}else{
 const saved=JSON.parse(readFileSync('reader129/opening.json'));
 await verify(saved);assert.equal(client.receipt.wire,saved.wire);
}
const calls=[client.scores,...[0,1,2,3,4].map(w=>()=>client.reviews(w)),
 ...[[0,0],[0,86],[0,87],[1,0],[1,91],[1,92],[2,172],[2,173],[3,0],[3,91],[3,92],[4,0]].map(([w,i])=>()=>client.example(w,i)),
 ...[[1,1,1,1],[1,1,1,0],[-1,0,1,1],[0,1,1,1],[1,1,1,-1],[1,0,0,0],[1,2,1,0]].map(args=>()=>client.compare(...args))];
for(let i=0;i<calls.length;i+=4)await Promise.all(calls.slice(i,i+4).map(f=>f()));
console.log('Certified comparison, 87 title comparisons, two sets of 92 NNS pairs and 173 historical outcomes.',calls.length,'queries matched',client.meta);
