import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {assess,recover,describe,decode,expected} from '../rehearse67/kernel.mjs';
import archive from '../rehearse67/archive.json' with {type:'json'};
import model from '../rehearse67/model.json' with {type:'json'};
const trace=[];
for(const a of [0,1])for(const b of [0,1])for(let i=0;i<=36;i++){
 const v=Array.from({length:36},(_,j)=>j===i?0:j===11?a:j===28?b:1);
 const score=assess(v);
 const expect=i===36?(a?b?1:2:b?5:4):i===11?(b?5:4):i===28?(a?2:4):i<19?0:3;
 assert.equal(score[0],expect);
 trace.push(score);
}
for(const cut of [0,1,95,128,189,190])for(const redo of [0,Math.floor((190-cut)/2),190-cut])for(const mode of [0,1,2]){
 const result=recover(cut,190,redo,mode);
 assert.equal(result[3],+(cut===190||cut+redo===190&&mode===0));
 trace.push(result);
}
if(process.argv.includes('--motoko'))assert.equal(read('build/67/trace','utf8'),trace.join('\n')+'\n');
assert.deepEqual(recover(128,190,0,0),[128,62,128,0]);
assert.deepEqual(recover(128,190,62,1),[190,0,128,0]);
assert.throws(()=>recover(128,190,63,0));
assert.throws(()=>assess([]));
assert.throws(()=>decode(model.opening[0].slice(0,-1)+'8'));
const v=structuredClone(archive[0]),o=await expected();
v.runs[0][0][1][3]=1;
assert.equal((await describe(v,o)).grade[0],0);
v.runs[1][0][1][3]=1;
assert.equal((await describe(v,o)).grade[0],0);
v.runs[1][0][1][3]=v.runs[0][0][1][3]=0;
for(const r of v.runs)r[1][2][9]=0;
assert.equal((await describe(v,o)).grade[0],3);
v.candidate='b'.repeat(64);
await assert.rejects(describe(v,o));
console.log('Recovery, branch isolation, negative controls and verdicts',trace.length,'vectors');
