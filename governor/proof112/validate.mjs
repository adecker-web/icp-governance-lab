import {issue} from './train.mjs';
import evidence from './evidence.json' with {type:'json'};
import {digest} from '../bounded100/lock.mjs';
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
await assert.rejects(verify(JSON.parse(readFileSync(new URL('../counsel111/opening.json',import.meta.url)))),/Wrong Lab program/);
await assert.rejects(verify({...c,wire:c.wire+'0'}));
await assert.rejects(verify({...c,code:c.proof}));
const e=records[0].x;
const controls=[[],[1],e.slice(0,15),e.with(-1,0),e.with(-1,1273),e.with(13,0),e.with(14,0),e.with(15,10001),e.concat([e[15],1])];
for(const x of controls)assert.deepEqual(predict(fixed.model,x),[0]);
for(const p of [0,4999,5000,10000])for(const t of [0,21599,21600,43199]){
 for(const cue of [0,1,2,3])for(const k of [0,47]){
  controls.push([cue,t,p,p,p,k,65535,0,10000,0,65535,0,65535,145780,1798963200,p,1272]);
 }
}
assert.deepEqual(issue(fixed.head),evidence);
assert.equal(digest(evidence),fixed.evidence);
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
 const tasks=[];
 for(let i=0;i<evidence.length;i+=24){
  const docs=evidence.slice(i,i+24);
  const ids=docs.map(r=>r[1][0]);
  tasks.push(async()=>{
   assert.deepEqual(await lab.generate(ids),docs);
   assert.deepEqual(await lab.check(ids,docs),docs.map(r=>r[0][0]));
   const changed=docs.map(r=>r.with(4,r[4].length?r[4].with(0,r[4][0]+1):[1]));
   assert.deepEqual(await lab.check(ids,changed),ids.map(()=>7));
  });
 }
 let cursor=0;
 const worker=async()=>{while(cursor<tasks.length)await tasks[cursor++]()};
 await Promise.all([worker(),worker(),worker()]);
 for(const m of fixed.motions)assert.deepEqual(await lab.mandate(m[0]),m);
 assert.deepEqual(await lab.generate([0,143662]),[[],[]]);
 assert.deepEqual(await lab.check([0],[[]]),[7]);
 assert.deepEqual(await lab.mandate(0),[]);
 const end=await live(c.id);
 assert.equal(end.receipt.wire,c.wire);
 if(mode==='collect')save('opening',c);
}
const summary={lab:c.id,records:records.length,changes,controls:controls.length,requests:evidence.length,
 altered:evidence.length,policy:fixed.motions.length,digest:hash(JSON.stringify(answers))};
save('validation',summary);console.log(mode,summary);
