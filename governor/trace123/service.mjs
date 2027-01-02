// Query-only adapters. The two services receive independent requests.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {hash} from '../proof112/io.mjs';
import catalog from '../grounded76/index.json' with {type:'json'};
import {roles} from './reader.mjs';
import assert from 'node:assert/strict';
const {Record:R,Opt:O,Nat64:N,Vec:V,Func:F,Service:S,Principal:P,Text:T}=I,blob=V(I.Nat8);
const q=(args,res)=>F(args,[res],['query']),topic=R({id:N}),known=R({id:O(topic),known_neuron_data:O(R({name:T}))});
const kinds=catalog.ops.filter(x=>x.kind==='action').map(o=>o.name);
const action=I.Variant({...Object.fromEntries([...kinds,'ManageNeuron'].map(k=>[k,I.Reserved])),
  RegisterKnownNeuron:known,DeregisterKnownNeuron:R({id:O(topic)}),
  ExecuteNnsFunction:R({nns_function:I.Int32,payload:blob})});
const info=R({id:O(topic),proposal:O(R({title:O(T),action:O(action)}))});
const directory=S({get_proposal_info:q([N],O(info)),list_known_neurons:q([],R({known_neurons:V(known)}))});
const wasm=R({wasm:blob,canister_type:I.Int32,proposal_id:O(N)});
const add=R({hash:blob,wasm:O(wasm),skip_update_latest_version:O(I.Bool)});
export const components=roles.slice(1),targets=[1,2,3,4,6];
const ver=R(Object.fromEntries(components.map(k=>[k+'_wasm_hash',blob])));
const deployed=R(Object.fromEntries(targets.map(i=>[roles[i]+'_canister_id',O(P)])));
const sns=S({
 get_next_sns_version:q([R({governance_canister_id:O(P),current_version:O(ver)})],R({next_version:O(ver)})),
 get_latest_sns_version_pretty:q([I.Null],V(I.Tuple(T,T))),
 get_wasm:q([R({hash:blob})],R({wasm:O(wasm)})),
 list_deployed_snses:q([R({})],R({instances:V(deployed)})),
 list_upgrade_steps:q([R({limit:I.Nat32,starting_at:O(ver),sns_governance_canister_id:O(P)})],R({steps:V(R({version:O(ver)}))}))
});
export async function connect(){
 const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 return {agent,g:Actor.createActor(()=>directory,{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'}),
   s:Actor.createActor(()=>sns,{agent,canisterId:'qaa6y-5yaaa-aaaaa-aaafa-cai'})};
}
export async function retry(fn){
 for(let n=0;;n++)try{return await fn()}catch(e){
  if(n===3)throw e;
  await new Promise(resolve=>setTimeout(resolve,700*(n+1)));
 }
}
export async function batch(items,fn,width=4){
 const result=[];
 for(let i=0;i<items.length;i+=width)result.push(...await Promise.all(items.slice(i,i+width).map(fn)));
 return result;
}
const one=v=>{assert.equal(v.length,1);return v[0]},hex=b=>Buffer.from(b).toString('hex');
function projection(w){
 const n=w.proposal_id[0]??null;
 assert(n===null||n<=BigInt(Number.MAX_SAFE_INTEGER));
 return {role:w.canister_type,digest:hash(w.wasm),bytes:w.wasm.length,source:n===null?null:Number(n)};
}
export function decode(payload){
 const [x]=I.decode([add],payload);
 return {...projection(one(x.wasm)),declared:hex(x.hash),skip:x.skip_update_latest_version[0]??false};
}
export async function governance(g,id){
 const reply=await retry(()=>g.get_proposal_info(BigInt(id)));
 if(!reply.length)return null;
 const r=one(reply),p=one(r.proposal),a=one(p.action);
 assert.equal(one(r.id).id,BigInt(id));
 const d=a.ExecuteNnsFunction,k=Object.keys(a)[0];
 const row={id,title:one(p.title),action:d?catalog.ops.find(x=>x.kind==='function'&&x.tag===d.nns_function)?.name??'unknown':k};
 if(d?.nns_function===30)return d.payload.length?{...row,...decode(d.payload)}:{...row,withheld:true};
 if(k==='RegisterKnownNeuron'||k==='DeregisterKnownNeuron'){
  row.neuron=String(one(a[k].id).id);
  row.name=k==='RegisterKnownNeuron'?one(a[k].known_neuron_data).name:null;
 }
 return row;
}
export async function publication(s,digest){
 const {wasm}=await retry(()=>s.get_wasm({hash:Buffer.from(digest,'hex')}));
 return wasm.length?projection(one(wasm)):null;
}
export async function path(s){
 const {steps}=await retry(()=>s.list_upgrade_steps({starting_at:[],sns_governance_canister_id:[],limit:0}));
 assert(steps.length>1);
 const values=x=>components.map(k=>hex(x[k+'_wasm_hash']));
 const rows=steps.map(item=>values(one(item.version)));
 const initialLength=rows.length;
 // The bulk query may stop before the head. Require a terminal successor lookup
 // and a matching latest version. Never infer an absent step from a short list.
 for(let i=0;i<512;i++){
  const v=Object.fromEntries(components.map((k,j)=>[k+'_wasm_hash',Buffer.from(rows.at(-1)[j],'hex')]));
  const r=await retry(()=>s.get_next_sns_version({governance_canister_id:[],current_version:[v]}));
  if(!r.next_version.length){
   const final=Object.fromEntries(await retry(()=>s.get_latest_sns_version_pretty(null)));
   assert.deepEqual(rows.at(-1),['Root','Governance','Ledger','Swap','Ledger Archive','Ledger Index'].map(k=>final[k]));
   return {steps:rows,initialLength};
  }
  const next=values(one(r.next_version));
  assert(!rows.some(row=>row.every((h,j)=>h===next[j])),'version cycle');
  rows.push(next);
 }
 throw Error('Could not reach terminal version');
}
export async function directoryRows(g,cases){
 const {known_neurons}=await retry(()=>g.list_known_neurons());
 const names=new Map(known_neurons.map(r=>[String(one(r.id).id),one(r.known_neuron_data).name]));
 assert.equal(names.size,known_neurons.length);
 return {total:names.size,members:[...new Set(cases.map(r=>r.neuron).filter(Boolean))].sort().map(n=>[n,names.get(n)??null])};
}
export async function roster(s){
 const {instances}=await retry(()=>s.list_deployed_snses({}));
 const ids=instances.map(i=>targets.map(j=>i[roles[j]+'_canister_id'][0]?.toText()??null));
 assert(ids.length>=10&&ids.every(r=>r[1])&&new Set(ids.map(r=>r[1])).size===ids.length);
 return ids.sort((a,b)=>a[1]<b[1]?-1:a[1]===b[1]?0:1);
}

export async function filedBytes(g,id){
 const p=one(one(await retry(()=>g.get_proposal_info(BigInt(id)))).proposal);
 const x=one(p.action).ExecuteNnsFunction;
 assert.equal(x.nns_function,30);
 const [v]=I.decode([add],x.payload);
 const item=one(v.wasm);
 assert.equal(hash(item.wasm),hex(v.hash));
 return Buffer.from(item.wasm);
}
