import assert from 'node:assert/strict';
import {read,connect,verify} from '../simulation/api.mjs';
import {history} from '../simulation/history.mjs';
import {simulate,agrees,decide} from '../simulation/model.mjs';
const api=await connect(),{h,items}=await read(api);
console.log('Phase 18',String(h.scans),'scans,',String(h.count),'entries, cursor',String(h.cursor),'issues',h.issues.filter(Boolean));
assert.ok(h.lastCheck&&h.scans&&items.length&&!h.issues.some(Boolean));
assert.equal(items[0].id,0n);
for(const x of items)assert.ok(await verify(x));
const rows=await api.replay();
assert.equal(rows.length,history.length);
for(const [i,x] of rows.entries()){
 const v=history[i];
 assert.equal(String(x.id),String(v.id));
 assert.ok(agrees(x.plan,v.simulation),String(x.id));
}
const sample=history.find(x=>String(x.id)==='144973').input;
const query=(x,w,d)=>api.simulate({...x,risks:x.risks.map(BigInt),target:BigInt(x.target),start:BigInt(x.start)},BigInt(w),BigInt(d));
for(const [x,w,d] of [[sample,24,75],[sample,72,25],[{...sample,guard:true,risks:[1,2,3]},8,50],[{...sample,risks:[8200,8300,8700]},24,75]]){
 const [plan]=await query(x,w,d);
 assert.ok(agrees(plan,{...simulate(x,w,d),trials:decide(x).trials}));
}
assert.deepEqual(await query({...sample,start:4000},24,75),[]);
assert.deepEqual(await query(sample,5,75),[]);
assert.equal((await read(api)).items[0].receipt.join(),items[0].receipt.join());
console.log('Verified live certificates, 58 plans, four read-only queries and two rejected inputs.');
