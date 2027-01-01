import assert from 'node:assert/strict';
import {isDeepStrictEqual as same} from 'node:util';
import {readFileSync} from 'node:fs';
import {history as latest,ns,keyOf,project} from '../transitions77/history.mjs';
import {history as previous} from '../interactions78/history.mjs';
import {inputs,read,older,later} from './inputs.mjs';
import {day,week,step,run,describe} from './model.mjs';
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
export function match(dir){
 assert.ok([older,later].includes(dir));
 const early=dir===older,path=early?'build/78':'build/77',db=early?previous():latest();
 const raw=readFileSync(path+'/writes.json'),writes=JSON.parse(raw);
 const close=writes.reduce((m,w)=>BigInt(w.ns)>m?BigInt(w.ns):m,0n);
 const cutoff=Math.min(...inputs(later).map(q=>q.filed));
 const status=new Map((early?read(dir,'events'):read(dir,'after').map(r=>[r.id,r.executed,r.failed])).map(([n,e,f])=>[n,[e,f]]));
 const rows=inputs(dir),claims=new Map();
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
  if(end>=close||early&&end>=ns(cutoff))return skip('incompleteWeek');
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
  return {id,r,prior,target,prev,changes,version:write.v,start:write.ns,exec:e,two,seven:state,y:[Number(same(two,target)),Number(same(state,target))]};
 });
 return {digest:hash(raw),cutoff,close:String(close),total:rows.length,excluded:tally(data),data};
}
// Encode only one field with a per-case dictionary. Later membership operations
// are the set differences in the observed trace, never a wholesale reassignment.
export function pack(record){
 const {r,prior,target,prev,changes}=record,kind=r.kind;
 const tokens=v=>kind==='engine'?v.slice(0,2):kind==='guest'?[v]:v;
 const dict=[...new Set([prior,target,...changes.map(z=>z.value),...(prev?[prev]:[])].flatMap(tokens))].sort();
 const ref=v=>{const n=dict.indexOf(v);assert.ok(n>=0);return n+1};
 function encode(v){
  if(kind==='guest')return [ref(v)];
  if(kind==='members')return v.map(ref);
  const bp=Math.round(v[2]*10000);
  if(bp/10000!==v[2])throw Error('Precision');
  return [ref(v[0]),ref(v[1]),bp];
 }
 function op(from,to){
  if(kind==='engine')return [0,...encode(to)];
  if(kind==='guest')return [1,ref(to)];
  const add=to.filter(x=>!from.includes(x)),drop=from.filter(x=>!to.includes(x));
  return [2,add.length,drop.length,...add.map(ref),...drop.map(ref)];
 }
 function alternative(){
  if(kind==='guest')return prev?[1,ref(prev)]:[];
  if(kind==='members'){
   const adds=r.args.node_ids_add,drop=r.args.node_ids_remove;
   if(adds.length&&drop.length)return [2,adds.length,0,...adds.slice().sort().map(ref)];
   const candidates=(adds.length?adds:drop).slice().sort();
   if(candidates.length<2)return [];
   const half=candidates.slice(0,Math.ceil(candidates.length/2));
   return [2,adds.length?half.length:0,drop.length?half.length:0,...half.map(ref)];
  }
  const a=encode(prior),b=encode(target),start=a[0]===b[0]&&a[1]===b[1]?a[2]:0;
  if(Math.abs(b[2]-start)<2)return [];
  return [0,b[0],b[1],Math.floor((start+b[2])/2)];
 }
 if(changes.length>32)return {reason:'tooManyChanges'};
 let current=target;
 const laterOps=changes.map(c=>{const change=[c.elapsed,...op(current,c.value)];current=c.value;return change});
 const initial=encode(prior),request=op(prior,target),sub=alternative();
 const packet=[[24,0],initial,request,sub,...laterOps];
 if(!same(step(initial,request),encode(target)))return {reason:'initialRule'};
 const results=[0,1].map(mode=>run([[24,mode],...packet.slice(1)]));
 if(results.some(s=>!s.length))return {reason:'unsupportedPath'};
 for(const result of results){
  const fact=describe(result)[0];
  assert.equal(fact.blocked,0);
  assert.deepEqual(fact.two,encode(record.two));
  assert.deepEqual(fact.seven,encode(record.seven));
 }
 return {packet,dict,results};
}
