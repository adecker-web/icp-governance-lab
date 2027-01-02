import assert from 'node:assert/strict';
import {observe,prepare,confirm,refs} from '../../governor/watch125/procedure.mjs';
import sample from '../../governor/watch125/history.json' with {type:'json'};
const [a,b,c,d]=sample.map(p=>({...p,opened:100,status:1,decided:0,deadline:300}));
const ref='refs/heads/rc--2025-08-01_12-35';
const list=[a,b,c,d],key='d'.repeat(40);
const stamp=(proposal,signed=101000)=>({proposal,signed,arrived:signed+1});
const api={open:async()=>({ids:list.map(x=>x.id),head:d.id}),
 stamped:async id=>stamp(list.find(x=>x.id===id)),latest:async()=>sample.slice(0,6).map(x=>x.digest)};
const reference=async()=>refs([a,d].map(p=>p.revision+'\t'+ref).join('\n'));
const scan=await observe(api,reference,{},()=>102000);
assert.deepEqual(scan.task,{revision:a.revision,roles:'124'});
const build={...scan.task,start:103,finish:110,files:[c,b,a]};
const env={prepared:111000};
const report=prepare(scan,build,'success',env);
const run=(r,change={},t=113000)=>confirm(r,key,112000,{
 stamped:async id=>stamp({...list.find(x=>x.id===id),...change},t)
},{},async()=>{});
const receipt=await run(report);
assert.equal(receipt.checks.length,3);
assert(receipt.checks.every(x=>x.verified&&x.verdict==='match'));
assert.equal((await observe(api,reference,receipt.index,()=>115000)).task.revision,d.revision);
for(const change of [{status:4},{decided:113},{skip:true},{payload:'0'.repeat(64)},
 {description:'1'.repeat(64)},{deadline:113},{opened:99},{role:6},{id:1}]){
 assert((await run(report,change)).checks.every(x=>!x.verified));
}
for(const t of [112000,111999,300000,310000])assert((await run(report,{},t)).checks.every(x=>!x.verified));
for(const bad of [null,{...build,start:80},{...build,finish:112},{...build,files:[a,b,c]},{...build,roles:'24'}]){
 assert((await run(prepare(scan,bad,'success',env))).checks.every(x=>!x.verified));
}
const incomplete=structuredClone(scan);
incomplete.rows[0].proposal.declared='0'.repeat(64);
assert((await run(prepare(incomplete,null,'failure',env),{declared:'0'.repeat(64)})).checks.every(x=>!x.verified));
assert.equal((await observe(api,async()=>new Map(),{},()=>102000)).task,null);
assert.equal((await observe(api,reference,{},()=>300000)).task,null);
console.log('Verified public readback timing, grouping, rotation, failures, identity changes and late receipts');
