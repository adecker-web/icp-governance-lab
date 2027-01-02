import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {live,verify} from './api.mjs';
const lab=await live();
assert.deepEqual(await verify(lab.receipt),lab.meta);
const calls=[lab.forecast,...[10000,15000,18119,20000,22500,30000].flatMap(x=>[0,25,50].map(p=>()=>lab.project(x,p))),
 ...[0,86400,137762,137763,137764,345600,2592000].map(n=>()=>lab.timing(n))];
for(let k=0;k<calls.length;k+=3)await Promise.all(calls.slice(k,k+3).map(f=>f()));
await assert.rejects(()=>lab.project(100,0));
await assert.rejects(()=>lab.project(15000,3));
await assert.rejects(()=>lab.timing(-1));
writeFileSync('build/116/opening.json',JSON.stringify(lab.receipt)+'\n');
console.log('Verified SSGI Training Lab host, code, certified results and',calls.length,'live queries',lab.meta);
