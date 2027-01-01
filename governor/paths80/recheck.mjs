// Compare repeated reads to the retained IC snapshots only through each pinned range.
import {registry} from '../transitions77/registry.mjs';
import {keyOf,project} from '../transitions77/history.mjs';
import {read,older,later} from './inputs.mjs';
import {hash,save} from './io.mjs';
import rows from './cases.json' with {type:'json'};
import assert from 'node:assert/strict';
const api=await registry(),latest=await api.latest(),{end,start}=read(older,'range');
assert.ok(latest>=end&&read(later,'range').end===end);
const fresh=[];
for(let v=start;v<end;){
 const data=await api.page(v,end);
 assert.ok(data.last>v&&data.last<=end);
 fresh.push(...data.writes);v=data.last;
 console.log('Version',v,'writes',fresh.length);
}
const sorted=a=>[...a].sort((x,y)=>x.v-y.v||x.key.localeCompare(y.key,'en'));
const canonical=sorted(fresh),n=read(later,'range').start;
assert.equal(hash(JSON.stringify(canonical)),hash(JSON.stringify(sorted(read('build/78','writes')))));
assert.equal(hash(JSON.stringify(canonical.filter(r=>r.v>n))),hash(JSON.stringify(sorted(read('build/77','writes')))));
const byId=new Map(read(later,'requests').map(r=>[r.id,r]));
const checks=[];
for(const row of rows){
 const r=byId.get(row.id);
 const key=keyOf(r),candidates=canonical.filter(w=>w.key===key);
 const lookup=t=>project(r.kind,candidates.findLast(w=>BigInt(w.ns)<=t));
 const base=BigInt(row.start),match=lookup(base);
 assert.equal(match?.v,row.version);
 for(const [j,days] of [2n,7n].entries()){
  const rec=lookup(base+days*86400000000000n);
  assert.ok(rec);
  assert.equal(Number(JSON.stringify(rec.value)===JSON.stringify(match.value)),row.y[j]);
  checks.push([row.id,Number(days),rec.v,rec.digest]);
 }
}
save('recheck',{from:start+1,through:end,writes:fresh.length,versions:end-start,checks:checks.length,digest:hash(JSON.stringify(checks))});
