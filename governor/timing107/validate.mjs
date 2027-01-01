import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live,verify,checkRecord} from './api.mjs';
import {save,hash} from './io.mjs';
import records from './records.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import {predict} from './model.mjs';
const mode=process.argv[2]??'saved',opening=mode==='collect'?null:JSON.parse(readFileSync('timing107/opening.json'));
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
const controls=[[],[0],[5001,1,0,1666800,0,1666801],[10001,1,0,1666800,0,86400],
 [5000,4,0,1666800,0,86400],[1000,0,10,1666800,2,11,10],[0,0,800,1666800,2,1000],
 [4000,1,400,1753200,3,399,0,1],[300,0,0,1753200,1,7200],[1,0,43200,1666800,0,86400]];
for(const x of controls)assert.deepEqual(predict(fixed.model,x),[0]);
for(const h of [1666800,1753200])for(const p of [0,4999,5000,8000,10000]){
 for(const d of [0,370,371,400])for(const u of [3600,14400,86400,h]){
  controls.push([p,0,3600,h,3,u,d,d]);
 }
 for(const c of [0,1,2,3])controls.push([p,c,43199,h,47,86400,...Array(46).fill(371)]);
}
let changes=0;
for(const r of records){
 await checkRecord(r,c.wire);
 for(const modify of [v=>v.id++,v=>v.j++,v=>v.key+='x',...r.x.map((_,i)=>v=>v.x[i]++),
  ...r.answer.map((_,i)=>v=>v.answer[i]++)]){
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
