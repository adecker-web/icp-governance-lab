// Trusted input adapter. No execution times, outcomes or subsequent writes.
import assert from 'node:assert/strict';
import {Principal} from '@icp-sdk/core/principal';
import {decodePayload} from '../transitions77/requests.mjs';
import {hash,save} from './io.mjs';
import requests from '../transitions77/requests.json' with {type:'json'};
import pre from '../transitions77/prestate.json' with {type:'json'};
import direct from '../transitions77/direct.json' with {type:'json'};
import earlier from '../interactions78/requests.json' with {type:'json'};
export const kinds=['engine','guest','members'];
export const docs=requests.filter(v=>v.id>145000&&kinds.includes(v.kind));
const prestate=new Map(pre),proofs=new Map(direct.records.map(r=>[r[0],r]));
export function sample(){
 const cutoff=Math.min(...docs.map(r=>r.filed)),used=new Set(docs.map(r=>r.title));
 const pool=[...earlier,...requests.filter(r=>r.id<=145000)].sort((a,b)=>b.filed-a.filed||b.id-a.id);
 return kinds.flatMap(kind=>{
  const picked=[];
  for(const r of pool){
   if(r.kind!==kind||!(/^[ -~]{1,138}$/).test(r.title)||used.has(r.title)||r.filed>=cutoff)continue;
   picked.push(r);used.add(r.title);
   if(picked.length===30)break;
  }
  assert.equal(picked.length,30);return picked.reverse();
 });
}
function exact(a,keys){assert.deepEqual(Object.keys(a).sort(),keys.split(' ').sort())}
function bp(x){assert.ok(Number.isFinite(x)&&x>=0&&x<=1&&Math.round(x*1e4)/1e4===x);return Math.round(x*1e4)}
// Accepted templates are deliberately narrow. Prefixes alone never identify an action.
export function parse(s){
 if(typeof s!=='string'||!/^[ -~]{1,138}$/.test(s))return null;
 let a;
 if((a=/^Update (0|[1-9][0-9]?|100)% of Cloud Engines to replica version ([0-9a-f]{7})$/.exec(s)))return [0,Number(a[1])*100,a[2]];
 if((a=/^Update subnet ([a-z0-9]{5}) to replica version ([a-f0-9]{7})$/.exec(s)))return [1,a[1],a[2]];
 if((a=/^Replace (a node|nodes) in subnet ([a-z0-9]{5})$/.exec(s)))return [2,a[2],a[1]==='a node'?1:2];
 if((a=/^Resize subnet ([a-z0-9]{5}): stage ([1-3]) of 3$/.exec(s)))return [2,a[1],2+Number(a[2])];
 return null;
}
export function claim(doc,n){
 const {title,kind,args:a}=doc,k=kinds.indexOf(kind),c=parse(title);
 if(!c)return 4;
 if(c[0]!==k)return 5;
 let ok=false;
 if(k===0)ok=a.new_replica_version_id.startsWith(c[2])&&c[1]===bp(a.deployment_progress);
 if(k===1)ok=a.subnet_id.startsWith(c[1])&&a.replica_version_id.startsWith(c[2]);
 if(k===2){
  const add=a.node_ids_add.length,drop=a.node_ids_remove.length;
  ok=a.subnet_id.startsWith(c[1])&&(c[2]<=2?add===drop&&Math.min(2,add)===c[2]:
    add>0&&drop===0&&c[2]===3+n);
 }
 return ok?0:5;
}
export function source(row,before,direct){
 assert.ok(before&&Number.isInteger(before.v)&&before.v>0&&BigInt(before.ns)>0n&&BigInt(before.ns)<BigInt(row.filed)*1000000000n);
 assert.match(before.digest,/^[0-9a-f]{64}$/);
 assert.equal(row.id,direct[0]);
 const {args:a,kind}=row;
 if(direct[1]==='unavailable'){assert.equal(direct.length,2);return 0}
 assert.equal(direct[1],'matched');
 const p=direct[2];
 if(kind==='engine')assert.deepEqual(p,a);
 else{
  assert.equal(p[0],kind==='guest'?11:31);
  const bytes=Buffer.from(p[1],'base64');
  assert.equal(bytes.toString('base64'),p[1]);
  assert.deepEqual(decodePayload(p[0],bytes),a);
 }
 return 1;
}
export function archive(){
 const dict=[],rows=[];
 const ref=value=>{
  let i=dict.indexOf(value);
  if(i<0){dict.push(value);i=dict.length-1}
  return i+1;
 };
 const rev=x=>{assert.match(x,/^[0-9a-f]{40}$/);return ref(x)};
 const pid=x=>{assert.ok(x.length>10&&Principal.fromText(x).toText()===x);return ref(x)};
 const set=v=>{const out=v.map(pid).sort((a,b)=>a-b);assert.equal(new Set(out).size,out.length);return out};
 const ordered=[...docs].sort((a,b)=>a.filed-b.filed||a.id-b.id);
 assert.equal(new Set(ordered.map(v=>v.id)).size,216);
 for(const r of ordered){
  const {id,kind,filed,title,args:a}=r,k=kinds.indexOf(kind),d=proofs.get(id),pre=prestate.get(id);
  const matched=source(r,pre,d),v=pre.value,key=k===0?0:pid(a.subnet_id);
  let before,op;
  if(k===0){
   exact(a,'old_replica_version_id new_replica_version_id deployment_progress');
   assert.equal(v.length,3);
   before=[rev(v[0]),rev(v[1]),bp(v[2])];
   op=[0,rev(a.old_replica_version_id),rev(a.new_replica_version_id),bp(a.deployment_progress)];
  }else if(k===1){
   exact(a,'subnet_id replica_version_id');
   before=[rev(v)];op=[1,rev(a.replica_version_id)];
  }else{
   exact(a,'subnet_id node_ids_add node_ids_remove');
   before=set(v);
   const add=set(a.node_ids_add),remove=set(a.node_ids_remove);
   op=[2,add.length,remove.length,...add,...remove];
  }
  const pending=rows.filter(({packet:[m]})=>m[1]===k&&m[2]<filed&&m[3]===pre.v&&m[6]===key);
  const parents=pending.map(t=>t.packet[0][0]);
  const digest=hash(JSON.stringify([r,pre,d]));
  const meta=[id,k,filed,pre.v,matched,claim(r,pending.length),key,...digest.match(/.{8}/g).map(v=>parseInt(v,16))];
  const packet=[meta,before,op,parents,...pending.map(t=>t.packet[2])];
  rows.push({title,packet});
 }
 return {dict,rows};
}
if(import.meta.main){
 if(process.argv.includes('--inputs')){
  const {history}=await import('../interactions78/history.mjs');
  const db=history();
  for(const r of docs)assert.deepEqual(db.at(r),prestate.get(r.id));
  console.log('Rebuilt 216 pre-filing registry fields');
 }
 save('archive',archive());
}
