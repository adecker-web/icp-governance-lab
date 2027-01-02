import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live,verify,checkRecord} from './api.mjs';
import {save,hash} from './io.mjs';
import records from './records.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import {predict} from './model.mjs';
const mode=process.argv[2]??'saved',opening=mode==='collect'?null:JSON.parse(readFileSync(new URL('./opening.json',import.meta.url)));
assert.ok(['collect','saved','live'].includes(mode));
const lab=mode==='saved'?null:await live(opening?.id??process.argv[3]);
const c=lab?.receipt??opening;
if(opening){
 await verify(opening);
 assert.equal(c.id,opening.id);assert.equal(c.wire,opening.wire);
}
console.log('Checked Lab',await verify(c));
await assert.rejects(verify(JSON.parse(readFileSync(new URL('../recall109/opening.json',import.meta.url)))),/Wrong Lab program/);
await assert.rejects(verify({...c,wire:c.wire+'0'}));
await assert.rejects(verify({...c,code:c.proof}));
const example=[0,0,8100,5700,0,39,9,27,7032,2,1,5,0,145780,1798963200];
const controls=[[],[1],example.concat([1]).slice(0,12),...[[0,4],[1,43200],[2,10001],[3,8101],[4,5701],[5,48],[6,65536],[7,65536],[8,10001],[9,65536],[12,65536],[13,0],[14,0],[13,4294967296],[14,4294967296]].map(([i,n])=>example.with(i,n))];
for(const x of controls)assert.deepEqual(predict(fixed.model,x),[0]);
for(const p of [0,4999,5000,10000])for(const t of [0,21599,21600,43199]){
 for(const c of [0,1,2,3])for(const q of [0,p]){
  controls.push([c,t,p,q,0,47,65535,0,10000,0,65535,0,65535,145780,1798963200]);
  controls.push([c,t,p,q,q,0,1,0,0,0,0,0,0,145780,1798963200]);
  controls.push([c,t,p,q,0,1,0,4,5000,1,2,3,4,145780,1798963200]);
 }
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
