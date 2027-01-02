import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {lab,live,verify} from './api.mjs';
const open=process.argv.includes('--open');
const client=await live();
if(open){
 const id=JSON.parse(readFileSync('deploy/watch125/.icp/data/mappings/ic.ids.json'))['governance-watch125'];
 assert.equal(id,lab);
 assert.deepEqual(await verify(client.receipt,null,id),client.meta);
 writeFileSync('build/125/opening.json',JSON.stringify(client.receipt)+'\n');
}else{
 const saved=JSON.parse(readFileSync('watch125/opening.json'));
 await verify(saved);assert.equal(client.receipt.wire,saved.wire);
}
const calls=[client.scores,...[0,1,2,3,4].map(w=>()=>client.reviews(w)),
 ...[[0,0],[0,7],[0,8],[1,0],[1,123],[1,124],[2,9],[2,10],[3,0],[3,199],[3,200],[4,0]].map(([w,i])=>()=>client.example(w,i)),
 ...[[3600,568,600,2000],[2400,854,600,946],[0,1,1,1],[3700,100,0,3599],[1,1,1,-1],[1,0,0,0],[1,2,1,3600]].map(args=>()=>client.compare(...args))];
for(let i=0;i<calls.length;i+=4)await Promise.all(calls.slice(i,i+4).map(f=>f()));
console.log('Certified comparison, 8 source targets, 124 safety cases, 10 filings and 200 perturbations.',calls.length,'queries matched',client.meta);
