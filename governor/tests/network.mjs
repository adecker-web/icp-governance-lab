import {connect} from '../ui/api.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const id = process.env.OBSERVER_ID || JSON.parse(fs.readFileSync('deploy/observer/.icp/data/mappings/ic.ids.json'))['governance-observer'];
const agent=await connect(id);
const state=await agent.status();console.log(state);
if(state.count){
 const motions=await agent.motions();
 assert.ok(motions.every(m=>m.action==='Motion'));
 console.log('Motions',motions.length,motions.find(m=>m.id===144944n)?.advice.checks);
 const first=await agent.snapshot(0),second=await agent.snapshot(first.items.at(-1).id);
 const record=await agent.review(first.items[0].id);
 assert.deepEqual(record, first.items[0]);
 const ids=[...first.items,...second.items].map(i=>i.id);
 assert.equal(ids.length,new Set(ids).size);
 assert.ok(ids.every((id,j)=>!j || id<ids[j-1]));
 for(const item of first.items)assert.ok(['Abstain','Support','Reject'].includes(item.advice.call));
 console.log(first.items.length,second.items.length,first.items[0].id,first.items[0].advice);
 fs.mkdirSync('build',{recursive:true});
 fs.writeFileSync('build/sample.json',JSON.stringify(first,(_,v)=>typeof v==='bigint'?v.toString():ArrayBuffer.isView(v)?Array.from(v):v));
}
