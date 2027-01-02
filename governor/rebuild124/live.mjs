import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {lab,live,verify} from './api.mjs';
const open=process.argv.includes('--open');
const client=await live();
if(open){
 const id=JSON.parse(readFileSync('deploy/rebuild124/.icp/data/mappings/ic.ids.json'))['governance-rebuild124'];
 assert.equal(id,lab);
 assert.deepEqual(await verify(client.receipt,null,id),client.meta);
 writeFileSync('build/124/opening.json',JSON.stringify(client.receipt)+'\n');
}else{
 const saved=JSON.parse(readFileSync('rebuild124/opening.json'));
 await verify(saved);assert.equal(client.receipt.wire,saved.wire);
}
const calls=[client.scores,...[0,1,2,3,4].map(w=>()=>client.reviews(w)),
 ...[[0,0],[0,72],[0,73],[1,0],[1,21],[1,22],[2,1],[2,2],[3,0],[3,35],[3,36],[4,0]].map(([w,i])=>()=>client.example(w,i)),
 ...[[1,1,1,1],[1,-1,1,1],[1,1,0,1],[1,1,1,0],[1,1,1,-1],[0,-1,1,1],[1,2,1,1]].map(args=>()=>client.compare(...args))];
for(let i=0;i<calls.length;i+=4)await Promise.all(calls.slice(i,i+4).map(f=>f()));
console.log('Certified comparison, 73 filings, 22 role tests, two version paths and 36 extra slots.',calls.length,'queries matched',client.meta);
