// Check the full registry range and the starting snapshots used by the study.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registry} from '../transitions77/registry.mjs';
import range from '../interactions78/range.json' with {type:'json'};
import {save,hash} from './io.mjs';
const read=n=>JSON.parse(readFileSync('build/78/'+n+'.json'));
const api=await registry(),writes=[],{start,end}=range;
assert.ok(await api.latest()>=end);
for(let v=start;v<end;){
 const page=await api.page(v,end);
 assert.ok(page.last>v&&page.last<=end);
 writes.push(...page.writes);v=page.last;
 console.log('Rechecked through',v,writes.length);
}
writes.sort((a,b)=>a.v-b.v||a.key.localeCompare(b.key,'en'));
assert.deepEqual(writes,read('writes'));
const seeds=read('seeds').seeds;
for(let i=0;i<seeds.length;i+=5){
 const part=seeds.slice(i,i+5);
 assert.deepEqual(await Promise.all(part.map(r=>api.get(r.key,start))),part);
}
save('registry',{id:range.id,from:start+1,through:end,versions:end-start,writes:writes.length,seeds:seeds.length,
 digest:hash(JSON.stringify([seeds,writes]))});
