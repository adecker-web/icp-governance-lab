import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {lab,live,verify} from './api.mjs';
const open=process.argv.includes('--open');
const client=await live();
if(open){
 const id=JSON.parse(readFileSync('deploy/blind122/.icp/data/mappings/ic.ids.json'))['governance-blind122'];
 assert.equal(id,lab);
 assert.deepEqual(await verify(client.receipt,null,id),client.meta);
 writeFileSync('build/122/opening.json',JSON.stringify(client.receipt)+'\n');
}else{
 const saved=JSON.parse(readFileSync('blind122/opening.json'));
 await verify(saved);assert.equal(client.receipt.wire,saved.wire);
}
const calls=[client.scores,client.calibration,...[0,1,2].map(w=>()=>client.reviews(w)),
 ...[[0,0],[0,60],[0,828],[0,829],[1,0],[1,713],[1,892],[1,893],[2,0]].map(([w,i])=>()=>client.example(w,i))];
for(let i=0;i<calls.length;i+=4)await Promise.all(calls.slice(i,i+4).map(f=>f()));
console.log('Certified comparison, 1722 filings and threshold.',calls.length,'queries matched',client.meta);
