import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {verify,live} from './api.mjs';
import training from './training.json' with {type:'json'};
const collect=process.argv[2]==='collect';
const saved=collect?null:JSON.parse(readFileSync('transitions77/opening.json'));
if(saved)console.log('Saved Lab model checked',await verify(saved));
const lab=await live(saved?.id??process.argv[3]);
const xs=[...new Map(training.data.map(r=>[r.slice(0,3).join(),r.slice(0,3)])).values()];
for(let i=0;i<xs.length;i+=32)await lab.forecast(xs.slice(i,i+32));
const bad=[[],[1],[1,0,1],[3,1],[4],[2,1,1,1,1,3,2],[2,1,1,1,1,1,1],[0,1,2,100,2,3,5000],[0,2,1,10000,2,3,0],[0,1,2,0,1,2,10001]];
assert.ok((await lab.simulate(bad)).every(x=>x.join()==='0'));
assert.ok((await lab.forecast([[],[0],[3,0,0],[2,6,1],[2,0,16]])).every(x=>!x.length));
const signals=Array(10).fill(0);
for(const v of [[1,1,2],[3],...bad]){
 const result=await lab.gate([[signals,true,v],[[1,...signals.slice(1)],true,v],[[...signals,0],false,v],[signals,false,v]]);
 assert.deepEqual(result,[2,1,2,v[0]===1&&v[1]===1&&v[2]===2?0:2]);
}
console.log('Verified live model',lab.seen,xs.length,'training groups,',bad.length,'malformed operations');
if(collect)writeFileSync('build/77/opening.json',JSON.stringify(lab.receipt)+'\n');
