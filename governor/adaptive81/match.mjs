// Phase 80 matching, extended to the intervening window and pre-write history.
import assert from 'node:assert/strict';
import {isDeepStrictEqual as same} from 'node:util';
import {readFileSync} from 'node:fs';
import {history as latest,ns,keyOf,project} from '../transitions77/history.mjs';
import {day,week} from '../paths80/model.mjs';
import {hash} from './io.mjs';
const v=(kind,w)=>project(kind,w)?.value;
const tally=rows=>rows.reduce((m,r)=>{if(r.reason)m[r.reason]=(m[r.reason]??0)+1;return m},{});
function checkRequest(r,prior,written){
 const a=r.args;
 if(r.kind==='guest')return a.replica_version_id===written;
 if(r.kind==='engine'){
  const [u,z,b]=prior;
  return ((a.old_replica_version_id===u&&a.new_replica_version_id===z)||(b===0&&a.old_replica_version_id===u)||(b===1&&a.old_replica_version_id===z))&&
   same(written,[a.old_replica_version_id,a.new_replica_version_id,a.deployment_progress]);
 }
 if(a.node_ids_add.some(n=>prior.includes(n))||a.node_ids_remove.some(n=>!prior.includes(n)))return false;
 return same(written,prior.filter(n=>!a.node_ids_remove.includes(n)).concat(a.node_ids_add).sort());
}
export function match(rows,statusRows){
 const path='build/77',db=latest();
 const raw=readFileSync(path+'/writes.json'),writes=JSON.parse(raw);
 const close=writes.reduce((m,w)=>BigInt(w.ns)>m?BigInt(w.ns):m,0n);
 const status=new Map(statusRows.map(([n,e,f])=>[n,[e,f]]));
 const claims=new Map();
 for(const r of rows){
  const [e,f]=status.get(r.id);
  assert.ok(!e||(!f&&e>=r.filed));
  if(!e)continue;
  const stream=db.stream(r),near=[];
  for(const [i,w] of stream.entries()){
   if(BigInt(w.ns)<ns(e-10)||BigInt(w.ns)>=ns(e+11))continue;
   if(!same(v(r.kind,stream[i-1]),v(r.kind,w)))near.push(i);
  }
  if(near.length===1){
   const key=[r.kind,keyOf(r),stream[near[0]].v].join('/');
   r.index=near[0];r.key=key;claims.set(key,(claims.get(key)||0)+1);
  }
  r.near=near.length;
 }
 const data=rows.map(r=>{
  const {id,kind,index:j}=r,[e]=status.get(id),skip=reason=>({id,reason});
  if(r.exclude)return skip(r.exclude);
  if(!e)return skip('notExecuted');
  if(!r.near)return skip('noChangedField');
  if(r.near>1||claims.get(r.key)!==1)return skip('ambiguous');
  const stream=db.stream(r),write=stream[j],prior=v(kind,stream[j-1]),target=v(kind,write);
  if(!prior||!target||BigInt(write.ns)<ns(r.filed)||!checkRequest(r,prior,target))return skip('unconfirmed');
  const start=BigInt(write.ns),end=start+BigInt(week);
  if(end>=close)return skip('incompleteWeek');
  const changes=[];
  let state=target,two=target;
  for(const w of stream.slice(j+1)){
   if(BigInt(w.ns)>end)break;
   const value=v(kind,w);
   if(!value)return skip('deleted');
   const elapsed=Number(BigInt(w.ns)-start);
   if(!same(state,value))changes.push({elapsed,value,v:w.v});
   state=value;if(elapsed<=2*day)two=value;
  }
  const prev=kind==='guest'?stream.slice(0,j).reverse().map(w=>v(kind,w)).find(x=>x&&x!==prior&&x!==target):null;
  const filed=stream.findLast(w=>BigInt(w.ns)<ns(r.filed));
  const base=v(kind,filed),between=stream.filter(w=>w.v>filed.v&&w.v<write.v);
  if(between.some(w=>!v(kind,w)))return skip('missingIntermediate');
  const moved=between.some(w=>!same(v(kind,w),base));
  return {id,r,prior,target,prev,changes,base,first:filed.v,last:stream[j-1].v,moved,version:write.v,start:write.ns,exec:e,two,seven:state,y:[Number(same(two,target)),Number(same(state,target))]};
 });
 return {digest:hash(raw),close:String(close),total:rows.length,excluded:tally(data),data};
}
export function encode(z){
 const {r,prior,base,target,changes}=z,kind=r.kind;
 const tokens=v=>kind==='engine'?v.slice(0,2):kind==='guest'?[v]:v;
 const dict=[...new Set([base,prior,target,...changes.map(c=>c.value)].flatMap(tokens))].sort();
 function id(x){const n=dict.indexOf(x);assert.ok(n>=0);return n+1}
 function value(v){
  if(kind==='guest')return [id(v)];
  if(kind==='members')return v.map(id);
  const bp=Math.round(v[2]*10000);assert.equal(bp/10000,v[2]);
  return [id(v[0]),id(v[1]),bp];
 }
 function edit(a,b){
  if(kind==='engine')return [0,...value(b)];
  if(kind==='guest')return [1,id(b)];
  const add=b.filter(x=>!a.includes(x)),drop=a.filter(x=>!b.includes(x));
  return [2,add.length,drop.length,...add.map(id),...drop.map(id)];
 }
 let current=target;
 const tail=changes.map(c=>{const op=edit(current,c.value);current=c.value;return [c.elapsed,...op]});
 const f=edit(prior,target);
 if(kind==='members'){
  const {node_ids_add:a,node_ids_remove:b}=r.args;
  assert.deepEqual(f,[2,a.length,b.length,...a.slice().sort().map(id),...b.slice().sort().map(id)]);
 }
 const packet=[[z.first,z.last,0,Number(z.moved),0,0],value(base),f,value(prior)];
 return {dict,packet,trace:[value(prior),f,...tail],observed:value(target)};
}
