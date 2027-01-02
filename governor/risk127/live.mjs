import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {lab,live,verify} from './api.mjs';
const open=process.argv.includes('--open');
const client=await live();
if(open){
 const id=JSON.parse(readFileSync('deploy/risk127/.icp/data/mappings/ic.ids.json'))['governance-risk127'];
 assert.equal(id,lab);
 assert.deepEqual(await verify(client.receipt,null,id),client.meta);
 writeFileSync('build/127/opening.json',JSON.stringify(client.receipt)+'\n');
}else{
 const saved=JSON.parse(readFileSync('risk127/opening.json'));
 await verify(saved);assert.equal(client.receipt.wire,saved.wire);
}
const calls=[client.scores,...[0,1,2,3,4].map(w=>()=>client.reviews(w)),
 ...[[0,0],[0,32],[0,33],[1,0],[1,547],[1,548],[2,30],[2,31],[3,0],[3,31],[3,32],[4,0]].map(([w,i])=>()=>client.example(w,i)),
 ...[[1,1,1,1],[1,1,1,0],[-1,0,1,1],[0,1,1,1],[1,1,1,-1],[1,0,0,0],[1,2,1,0]].map(args=>()=>client.compare(...args))];
for(let i=0;i<calls.length;i+=4)await Promise.all(calls.slice(i,i+4).map(f=>f()));
console.log('Certified comparison, 33 main pairs, 548 stress cases, 31 forecasts and 32 harder pairs.',calls.length,'queries matched',client.meta);
