import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live,verify,checkRecord} from './api.mjs';
import {save,hash} from './io.mjs';
import records from './records.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import {predict} from './model.mjs';
const mode=process.argv[2]??'saved',opening=mode==='collect'?null:JSON.parse(readFileSync('direction103/opening.json'));
assert.ok(['collect','saved','live'].includes(mode));
const lab=mode==='saved'?null:await live(opening?.id??process.argv[3]);
const c=lab?.receipt??opening;
if(opening){
 await verify(opening);
 assert.equal(c.id,opening.id);assert.equal(c.wire,opening.wire);
}
console.log('Checked Lab',await verify(c));
await assert.rejects(verify({...c,wire:c.wire+'0'}));
await assert.rejects(verify({...c,code:c.proof}));
const controls=[[],[0],[1,3,6,5000,4000],[1,3,3,4500,5500],[2,1,1,5000,0],
 [0,2,1,5000,0],[0,0,1,5000,0,1],[1,3,1,5000,0,0],[1,3,1,5000,0,1,1],[2,2,1,3000,0,99]];
for(const x of controls)assert.deepEqual(predict(fixed.model,x),[0]);
for(const role of [1,2])for(const cue of [2,3])for(const j of [0,1,2,3,4,5]){
 for(const p of [0,1,999,3999,4000,4999,5000,5999,6000,9900,10000]){
  controls.push([role,cue,j,p,Math.floor(p/2)]);
 }
}
for(const role of [1,2])for(const mask of Array.from({length:64},(_,k)=>k)){
 const excluded=[1,2,3,4,5,6].filter(n=>mask&(1<<(n-1)));
 controls.push([role,3,2,5000,0,...excluded]);
}
for(const p of [0,5000,10000])controls.push([0,0,0,p,p]);
let changes=0;
for(const r of records){
 await checkRecord(r,c.wire);
 for(const modify of [v=>v.id++,v=>v.j++,v=>v.key+='x',v=>v.x[3]++,
  v=>v.x[4]++,v=>v.answer[1]++,v=>v.answer[2]++,v=>v.answer[3]++,v=>v.answer[5]++,v=>v.answer[8]++,v=>v.answer[9]++,v=>v.answer[4]++]){
  const changed=structuredClone(r);
  modify(changed);await assert.rejects(checkRecord(changed,c.wire));changes++;
 }
}
const xs=records.map(r=>r.x),answers=records.map(r=>r.answer);
assert.deepEqual(answers,xs.map(x=>predict(fixed.model,x)));
if(lab){
 for(const [size,list] of [[32,xs],[7,xs.toReversed()],[16,controls]]){
  for(let i=0;i<list.length;i+=size)await lab.predict(list.slice(i,i+size));
 }
 const end=await live(c.id);
 assert.equal(end.receipt.wire,c.wire);
 if(mode==='collect')save('opening',c);
}
const summary={lab:c.id,records:records.length,changes,controls:controls.length,digest:hash(JSON.stringify(answers))};
save('validation',summary);console.log(mode,summary);
