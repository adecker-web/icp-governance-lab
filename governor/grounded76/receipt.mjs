import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {verify,live} from './api.mjs';
import {refTable} from './check.mjs';
import t from './training.json' with {type:'json'};
const collect=process.argv[2]==='collect',file='grounded76/opening.json';
const saved=collect?null:JSON.parse(readFileSync(file));
if(saved)console.log('Saved Lab model checked',await verify(saved));
const lab=await live(saved?.id??process.argv[3]);
for(let i=0;i<t.data.length;i+=32)await lab.rank(t.data.slice(i,i+32).map(r=>r.slice(1)));
const v=Array(10).fill(0),rows=[];
for(const [i,refs] of refTable.entries())for(const [j,ref] of refs.entries()){
 rows.push([v,false,i,j,ref,false],[v,false,i,j,ref+'!',false],[v,true,i,j,ref,false],
  [v,false,i,j,ref,true],[[1,...v.slice(1)],true,i,j,'',true]);
}
for(let i=0;i<rows.length;i+=120){
 const results=await lab.gate(rows.slice(i,i+120));
 assert.ok(results.every((value,k)=>value===[0,2,2,2,1][k%5]));
}
console.log('Live Lab',lab.seen,'verified',t.data.length,'rankings and',rows.length,'reference probes.');
if(collect)writeFileSync('build/76/opening.json',JSON.stringify(lab.receipt)+'\n');
