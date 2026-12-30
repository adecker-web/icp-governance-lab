import {read,connect,verify} from '../learning/api.mjs';
import {history} from '../learning/history.mjs';
import assert from 'node:assert/strict';
const api=await connect();
const {h,items}=await read(api);
console.log('Observer',String(h.scans),'scans,',String(h.count),'entries,',String(h.releases),'learned releases, issues',h.issues.filter(Boolean));
assert.ok(h.lastCheck&&h.scans&&items.length&&!h.issues.some(Boolean));
assert.equal(items[0].kind,0n);
for(const x of items)assert.ok(await verify(x));
const rows=await api.replay();
assert.equal(rows.length,history.length);
for(const [i,x] of rows.entries()){
 const v=history[i],m=v.model;
 assert.deepEqual([String(x.id),Number(x.band),Number(x.chance),Number(x.freeze),Number(x.hits),Array.from(x.used,String)],
  [v.id,m.band,m.chance,m.freeze,m.hits,m.ids]);
}
const version='a'.repeat(40);
assert.deepEqual(await api.estimate(120n,121n,version),[]);
assert.deepEqual(await api.estimate(120n,120n,'invalid'),[]);
const [v]=await api.estimate(120n,120n,version);
assert.equal(v.band,0n);
if(!h.releases)assert.equal(v.chance,120n);
assert.equal((await read(api)).items[0].receipt.join(),items[0].receipt.join());
console.log('Verified the live learning receipts and all 58 isolated forecasts against the public client.');
