import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import t from './training.json' with {type:'json'};
const collect=process.argv[2]==='collect';
const receipt=collect?null:JSON.parse(readFileSync('retrieval75/opening.json'));
if(receipt)console.log('Verified stored receipt',await verify(receipt));
const lab=await live(receipt?.id??process.argv[3]);
console.log('Live program, training and readout verified',lab.seen);
for(let i=0;i<t.data.length;i+=32)await lab.rank(t.data.slice(i,i+32).map(x=>x.slice(1)));
const all=Array(10).fill(0);
const rows=[[[],false],[[1,3],true],[[3,...all.slice(1)],false],[all,true],[all,false]];
for(let j=0;j<10;j++)for(const code of [1,2])for(const ask of [true,false]){
 rows.push([all.map((_,i)=>i===j?code:0),ask]);
}
assert.deepEqual((await lab.gate(rows)).slice(0,5),[2,1,2,2,0]);
console.log('Reproduced',t.data.length,'lesson rankings and',rows.length,'gate responses.');
if(collect)writeFileSync('build/75/opening.json',JSON.stringify(lab.receipt)+'\n');
