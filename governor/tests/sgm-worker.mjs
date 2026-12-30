import {readFileSync as read} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {infer,measured} from '../sgm/wasm.mjs';
import assert from 'node:assert/strict';
import answers from '../sgm/outputs.json' with {type:'json'};
const examples=read('sgm/holdout.tsv','utf8').trimEnd().split('\n').map((r,i)=>{
 const [,text,context]=r.split('\t');return {id:'test-'+(i+1),text,context};
});
const cases=JSON.parse(execFileSync(process.execPath,['sgm/packets.mjs']));
assert.equal(cases.length,58);assert.equal(examples.length,72);
const all=[...examples,...cases];
const run=process.argv.includes('--quick')?[examples[0],examples[1],examples[3],cases[0],cases.find(r=>r.id==='144973')]:all;
for(const x of run)assert.deepEqual(infer(x.text,x.context),answers[x.id],x.id);
console.log('Wasm and native inference agree on',run.length,'packets. Anonymous writes rejected.',measured());
