import assert from 'node:assert/strict';
import {connect,read,verify,MODEL} from '../sgm/api.mjs';
import {trials} from '../sgm/history.mjs';
const api=await connect();
assert.equal(await api.identity(),'SSGI Governance Model v1');
const {h,items}=await read(api);
console.log('SGM',String(h.scans),'scans,',String(h.count),'entries. Pending',h.pending,'active',h.active,'issues',h.issues.filter(Boolean));
assert.equal(h.model,MODEL);assert.ok(h.lastCheck&&h.scans&&items.length&&!h.issues.some(Boolean));
assert.equal(items[0].kind,0n);
for(const x of items)assert.ok(await verify(x));
const samples=items.filter(x=>x.kind===1n);
assert.deepEqual(samples.map(x=>Number(x.id)),[1,2,4]);
for(const x of samples){
 const t=trials[Number(x.id)-1];
 assert.deepEqual(x.output.map(Number),t.output);
 assert.equal(x.call,t.call);
 assert.ok(x.instructions>0n&&x.steps>0n);
}
const score=[0,0,0,10,20,30,90].map(BigInt);
for(const [patch,result] of [[{},'Proceed'],[{failed:1},'Hold'],[{tests:[0,0,0,0,2]},'Defer'],
 [{tests:[0,1,0,0,0]},'Hold'],[{line:'Known unresolved regression in the release'},'Hold'],
 [{after:[1000,50000,16,1000,1300,20000]},'Hold'],[{start:10000},null]]){
 const p={...trials[0].input,...patch};
 const input=Object.fromEntries(Object.entries(p).map(([k,v])=>[k,typeof v==='string'?v:Array.isArray(v)?v.map(BigInt):BigInt(v)]));
 assert.deepEqual(await api.assess(input,score),result?[result]:[]);
}
assert.equal((await read(api)).items[0].receipt.join(),items[0].receipt.join());
console.log('Certified opening, 3 on-chain inference samples, 7 policy scenarios and preserved receipts verified.');
