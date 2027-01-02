import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {live,verify} from './api.mjs';
const lab=await live();
assert.deepEqual(await verify(lab.receipt),lab.meta);
const checks=[
 ...Array.from({length:9},(_,i)=>()=>lab.month(i+4)),
 ...[[24,19497,20000],[24,30000,20000],[1,10000,10000],[60,50000,100],[24,5000,20000],[23,22732,10000]].map(x=>()=>lab.price(...x)),
 ...[[1,1],[100,10000],[42000000000,5000],[1000000000000,9500],[100000000000000,10000]].map(x=>()=>lab.fee(...x))
];
for(let i=0;i<checks.length;i+=4)await Promise.all(checks.slice(i,i+4).map(f=>f()));
await assert.rejects(()=>lab.month(3));
await assert.rejects(()=>lab.price(0,1,1));
await assert.rejects(()=>lab.fee(1000,0));
writeFileSync('build/115/opening.json',JSON.stringify(lab.receipt)+'\n');
console.log('Verified Training Lab host, code, certified results and',checks.length,'live queries',lab.meta);
