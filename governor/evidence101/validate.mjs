import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live,verify,checkRecord} from './api.mjs';
import {save,hash} from './io.mjs';
import records from './records.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import {predict} from './model.mjs';
const mode=process.argv[2]??'saved',opening=mode==='collect'?null:JSON.parse(readFileSync('evidence101/opening.json'));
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
const sample=[2,5000,4810,4300,5600,1,1,1,1];
const controls=[[],[1],...sample.map((_,i)=>sample.with(i,1000001)),sample.with(2,5700),sample.with(3,5800),
 sample.with(5,0),[0,5000,4000,4500,5100,2,2,1,1]];
for(const r of controls)assert.deepEqual(predict(fixed.trained.robust.w,r),[0]);
for(const p of [0,1,4509,4510,4999,5000,5490,9999,10000])for(const q of [0,p]){
 for(const [lo,hi] of [[0,10000],[0,4999],[5000,10000],[4999,5000]])
  for(const flag of [0,1])controls.push([2,p,q,lo,hi,1,0,flag*2,flag]);
}
let changes=0,swaps=0;
const updates=[
 r=>r.id++,r=>r.evidence.filing[4]='0'.repeat(64),r=>r.asOf++,r=>r.evidence.peer='1',
 r=>r.evidence.trace='0'.repeat(64),r=>r.evidence.phase100='0'.repeat(64),r=>r.evidence.upstream='0'.repeat(64),
 r=>r.evidence.state[0][0]++,r=>r.x[1]++,r=>r.answers[0][1]++
];
for(const r of records){
 await checkRecord(r,c.wire);
 for(const alter of updates){
  const v=structuredClone(r);alter(v);
  v.key=v.id+'/'+v.j+'/'+hash(JSON.stringify([fixed.rule,v.evidence]));
  await assert.rejects(checkRecord(v,c.wire));changes++;
 }
 for(const other of records){
  if(r.id===other.id||r.j!==other.j||r.evidence.excerpt!==other.evidence.excerpt)continue;
  await assert.rejects(checkRecord({...other,id:r.id},c.wire));swaps++;
 }
}
const xs=records.map(r=>r.x),answers=records.map(r=>r.answers[0]);
assert.deepEqual(answers,xs.map(x=>predict(fixed.trained.robust.w,x)));
if(lab){
 for(const [size,list] of [[32,xs],[7,xs.toReversed()],[16,controls]]){
  for(let i=0;i<list.length;i+=size)await lab.predict(list.slice(i,i+size));
 }
 const end=await live(c.id);
 assert.equal(end.receipt.wire,c.wire);
 if(mode==='collect')save('opening',c);
}
const summary={lab:c.id,records:records.length,changes,swaps,controls:controls.length,digest:hash(JSON.stringify(answers))};
save('validation',summary);console.log(mode,summary);
