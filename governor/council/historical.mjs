import {resolve} from './plan.mjs';
import {measure,fixture} from '../adaptive/execute.mjs';
import {binary} from '../differential/runtime.mjs';
import {pairs,packet} from './replay.mjs';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const file='council/observations.json',results={fixture,runs:{}},seen=new Set();
for(const x of pairs){
 const plan=resolve(x);
 console.log(x.id,plan.adaptive,plan.control);
 for(const rev of [x.old,x.next])if(!seen.has(rev)){binary(rev);seen.add(rev)}
 const [a,c]=await measure(x.old,plan),[b,d]=await measure(x.next,plan);
 results.runs[x.id]=[a,b,c,d];
 packet(x,results.runs[x.id]);
}
const body=JSON.stringify(results)+'\n';
if(existsSync(file))assert.equal(body,readFileSync(file,'utf8'));
else writeFileSync(file,body);
console.log(seen.size,'pinned runtimes,',pairs.length*12,'fresh sequence runs');
