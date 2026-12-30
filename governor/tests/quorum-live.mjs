import assert from 'node:assert/strict';
import {read,connect,verify} from '../quorum/api.mjs';
import {history} from '../quorum/history.mjs';
import {decide,assess} from '../quorum/model.mjs';
const api=await connect(),{h,items}=await read(api);
console.log('Phase 20',String(h.scans),'scans,',String(h.count),'entries, cursor',String(h.cursor),'issues',h.issues.filter(Boolean));
assert.ok(h.lastCheck&&h.scans&&items.length&&!h.issues.some(Boolean));
assert.equal(items[0].id,0n);
for(const x of items)assert.ok(await verify(x));
const numeric=x=>JSON.parse(JSON.stringify(x,(_,v)=>typeof v==='bigint'?Number(v):v));
const rows=await api.replay();
assert.equal(rows.length,58);
for(const [i,x] of rows.entries()){
 const v=history[i];
 assert.equal(String(x.id),String(v.id));
 assert.deepEqual(numeric(x.plan),v.plan);
}
const sample=history.find(x=>x.id==='144263').input;
const query=(x,k)=>api.simulate({...x,risks:x.risks.map(BigInt),tests:x.tests.map(BigInt),control:BigInt(x.control),
    start:BigInt(x.start),target:BigInt(x.target)},BigInt(k));
await Promise.all(Array.from({length:8},async(_,k)=>{
 const [plan]=await query(sample,k);assert.deepEqual(numeric(plan),decide(sample,k));
}));
assert.deepEqual(await query(sample,8),[]);
assert.deepEqual(await query({...sample,tests:[]},0),[]);
const seats=Array.from({length:7},(_,j)=>({model:j+1,family:1+(j>>1),owner:j+1,host:j+1,operator:j+1,yes:j<5}));
for(const [roster,c,a] of [[seats,0,true],[seats,1,true],[seats,2,true],[seats,0,false],[seats.map(x=>({...x,owner:1})),0,true]]){
 const [r]=await api.assess(roster,BigInt(c),a);
 assert.deepEqual(numeric(r),assess(roster,c,a));
}
assert.equal((await read(api)).items[0].receipt.join(),items[0].receipt.join());
console.log('Verified IC receipts, 58 panels, all eight rotations, two invalid queries and five hypothetical eligibility gates.');
