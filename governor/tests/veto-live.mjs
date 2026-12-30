import assert from 'node:assert/strict';
import {read,connect,verify} from '../veto/api.mjs';
import {history} from '../veto/history.mjs';
import {decide} from '../veto/model.mjs';
const api=await connect(),{h,items}=await read(api);
console.log('Phase 19',String(h.scans),'scans,',String(h.count),'entries, cursor',String(h.cursor),'issues',h.issues.filter(Boolean));
assert.ok(h.lastCheck&&h.scans&&items.length&&!h.issues.some(Boolean));
assert.equal(items[0].id,0n);
for(const x of items)assert.ok(await verify(x));
const rows=await api.replay();
assert.equal(rows.length,58);
for(const [i,x] of rows.entries()){
 const v=history[i];
 assert.equal(String(x.id),String(v.id));
 assert.deepEqual(x.plan,v.plan);
}
const sample={control:399,chance:399,choice:0,guard:false,votes:[0,1,0]};
const query=x=>api.simulate({...x,votes:x.votes.map(BigInt),control:BigInt(x.control),chance:BigInt(x.chance),choice:BigInt(x.choice)});
for(const change of [{},{guard:true},{choice:1},{choice:2},{control:400},{chance:400},{votes:[0,2,1]}]){
 const input={...sample,...change};
 const [plan]=await query(input);
 assert.deepEqual(plan,decide(input));
}
assert.deepEqual(await query({...sample,votes:[]}),[]);
assert.deepEqual(await query({...sample,chance:0}),[]);
assert.equal((await read(api)).items[0].receipt.join(),items[0].receipt.join());
console.log('Verified live certificates, 58 contingent plans, seven policy cases and two invalid inputs.');
