// Compare repeated reads to the retained IC snapshots only through each pinned range.
import {registry} from '../transitions77/registry.mjs';
import {keyOf,project} from '../transitions77/history.mjs';
import {read,older,later} from '../paths80/inputs.mjs';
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
const checks=[],filingMap=new Map(read(later,'prestate')),seeds=read('build/77','seeds'),old=new Map();
for(const row of rows){
 const r=byId.get(row.id);
 const key=keyOf(r),candidates=canonical.filter(w=>w.key===key);
 const state=w=>project(r.kind,w)?.value;
 if(candidates[0].v===row.version){if(!old.has(key))old.set(key,await api.get(key,n));candidates.unshift(old.get(key))}
 const at=candidates.findIndex(w=>w.v===row.version);assert.ok(at>0);
 const target=candidates[at],prev=candidates[at-1],start=BigInt(row.start);
 assert.equal(target.ns,row.start);assert.equal(prev.v,row.packet[0][1]);
 const filed=candidates.findLast(w=>BigInt(w.ns)<BigInt(r.filed)*1000000000n);
 const prior=filingMap.get(row.id);
 if(filed)assert.equal(filed.v,prior.v);
 else {if(!old.has(key))old.set(key,await api.get(key,n));assert.deepEqual(old.get(key),seeds.find(q=>q.key===key));}
 assert.equal(prior.v,row.packet[0][0]);
 const value=v=>r.kind==='guest'?row.dict[v[0]-1]:r.kind==='engine'?[row.dict[v[0]-1],row.dict[v[1]-1],v[2]/10000]:v.map(j=>row.dict[j-1]);
 assert.deepEqual(value(row.packet[1]),prior.value);
 assert.deepEqual(value(row.packet[3]),state(prev));assert.deepEqual(value(row.observed),state(target));
 const changes=[];let last=state(target);
 for(const w of candidates.slice(at+1)){
  if(BigInt(w.ns)>start+604800000000000n)break;
  const s=state(w);
  if(JSON.stringify(s)!==JSON.stringify(last))changes.push([w.v,Number(BigInt(w.ns)-start),w.digest]);
  last=s;
 }
 assert.deepEqual(changes.map(x=>x[0]),row.versions);
 assert.deepEqual(changes.map(x=>x[1]),row.trace.slice(2).map(x=>x[0]));
 assert.equal(row.y,Number(changes.some(x=>x[1]<=86400000000000)));
 checks.push([r.id,prior.digest,prev.digest,target.digest,changes]);
}
save('recheck',{from:start+1,through:end,writes:fresh.length,versions:end-start,checks:checks.length,digest:hash(JSON.stringify(checks))});
