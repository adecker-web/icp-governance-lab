import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {lab,live,verify} from './api.mjs';
const open=process.argv.includes('--open');
const client=await live();
if(open){
 const id=JSON.parse(readFileSync('deploy/impact128/.icp/data/mappings/ic.ids.json'))['governance-impact128'];
 assert.equal(id,lab);
 assert.deepEqual(await verify(client.receipt,null,id),client.meta);
 writeFileSync('build/128/opening.json',JSON.stringify(client.receipt)+'\n');
}else{
 const saved=JSON.parse(readFileSync('impact128/opening.json'));
 await verify(saved);assert.equal(client.receipt.wire,saved.wire);
}
const calls=[client.scores,...[0,1,2,3,4].map(w=>()=>client.reviews(w)),
 ...[[0,0],[0,91],[0,92],[1,0],[1,7],[1,8],[2,9],[2,10],[3,0],[3,91],[3,92],[4,0]].map(([w,i])=>()=>client.example(w,i)),
 ...[[1,1,1,1],[1,1,1,0],[-1,0,1,1],[0,1,1,1],[1,1,1,-1],[1,0,0,0],[1,2,1,0]].map(args=>()=>client.compare(...args))];
for(let i=0;i<calls.length;i+=4)await Promise.all(calls.slice(i,i+4).map(f=>f()));
console.log('Certified comparison, 92 main pairs, 8 payment comparisons, 10 SNS proposals and 92 same-target pairs.',calls.length,'queries matched',client.meta);
