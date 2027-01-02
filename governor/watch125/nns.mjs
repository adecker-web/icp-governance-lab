// Signed queries only. One proposal read carries the identity, time fields and raw action together.
import {Principal} from '@icp-sdk/core/principal';
import {Actor} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {connect,retry} from '../trace123/service.mjs';
import {inspect} from '../rebuild124/inspect.mjs';
import {methods as diff} from './changes.mjs';
import {request} from './gate.mjs';
import catalog from '../grounded76/index.json' with {type:'json'};
import {hash} from '../proof112/io.mjs';
import assert from 'node:assert/strict';
const {Record:R,Nat64:N,Vec:V,Int32:Int,Opt:O,Bool:B,Func:F,Text:T}=I;
const id=R({id:N}),blob=V(I.Nat8);
const req=R({before_proposal:O(id),exclude_topic:V(Int),include_status:V(Int),include_reward_status:V(Int),
 limit:I.Nat32,omit_large_fields:O(B),include_all_manage_neuron_proposals:O(B),return_self_describing_action:O(B)});
const fields={id:O(id),status:Int,proposal_timestamp_seconds:N,decided_timestamp_seconds:N,deadline_timestamp_seconds:O(N)};
const names=catalog.ops.filter(x=>x.kind==='action').map(x=>x.name);
const action=I.Variant({...Object.fromEntries([...names,'ManageNeuron'].map(k=>[k,I.Reserved])),
 ExecuteNnsFunction:R({nns_function:Int,payload:blob})});
const record=R({...fields,proposal:O(R({summary:T,title:O(T),action:O(action)}))});
const input=R({hash:blob,wasm:O(R({wasm:blob,canister_type:Int,proposal_id:O(N)})),skip_update_latest_version:O(B)});
const q=(a,r)=>F([a],[r],['query']);
const number=n=>{const v=Number(n);assert(Number.isSafeInteger(v));return v};
const header=r=>({id:number(r.id[0].id),status:r.status,opened:number(r.proposal_timestamp_seconds),
 decided:number(r.decided_timestamp_seconds),deadline:number(r.deadline_timestamp_seconds[0]??0n)});
export function project(r,remember=()=>{}){
 const h=header(r),p=r.proposal[0],a=p?.action[0];
 if(!a)return {...h,kind:'unavailable'};
 if(!a.ExecuteNnsFunction)return {...h,kind:Object.keys(a)[0]};
 const {nns_function:tag,payload}=a.ExecuteNnsFunction;
 if(tag!==30)return {...h,kind:'other-function',tag};
 if(!payload.length)return {...h,kind:'payload-unavailable'};
 const title=p.title[0]??'';
 const key={...h,payload:hash(payload),description:hash(JSON.stringify([title,p.summary]))};
 try{
  const [v]=I.decode([input],payload),w=v.wasm[0],role=w.canister_type;
  const spec=request(title,p.summary,role);
  if(!spec)return {...key,kind:'ambiguous'};
  const binary=inspect(Buffer.from(w.wasm));
  const {digest,module,revision,bytes,service,exports:methods}=binary;
  remember(binary,p.summary);
  return {...key,kind:'sns',role,...spec,origin:w.proposal_id.length?number(w.proposal_id[0]):null,
   skip:v.skip_update_latest_version[0]??false,declared:Buffer.from(v.hash).toString('hex'),
   digest,module,bytes,service,embedded:revision==null?null:/^[a-f0-9]{40}$/.test(revision)?revision:"invalid",methods:methods.length};
 }catch{return {...key,kind:'unreadable'}}
}
export async function network(){
 const {agent,s}=await connect();
 const api=Actor.createActor(()=>I.Service({list_proposals:q(req,R({proposal_info:V(R(fields))})),
  get_proposal_info:q(N,O(record))}),{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
 const list=async(status,before=[],limit=100)=>(await retry(()=>api.list_proposals({
  before_proposal:before,limit,exclude_topic:[],include_status:status,include_reward_status:[],
  omit_large_fields:[true],include_all_manage_neuron_proposals:[false],return_self_describing_action:[false]}))).proposal_info;
 async function read(key){
  const [r]=await retry(()=>api.get_proposal_info(BigInt(key)));
  if(!r)return null;
  assert.equal(header(r).id,key);
  return project(r);
 }
 async function open(){
  const head=header((await list([],[],1))[0]).id,ids=[];
  let before=[];
  for(;;){
   const page=await list([1],before);
   for(const entry of page){
    const v=header(entry);
    assert.equal(v.status,1);assert(!ids.length||ids.at(-1)>v.id);
    ids.push(v.id);
   }
   if(page.length<100)break;
   before=page.at(-1).id;
  }
  return {head,ids};
 }
 async function latest(){
  const data=Object.fromEntries(await retry(()=>s.get_latest_sns_version_pretty(null)));
  return ['Root','Governance','Ledger','Swap','Ledger Archive','Ledger Index'].map(k=>data[k]);
 }
 const descriptions=new WeakMap();
 async function difference(p,prior){
  const {binary,summary}=descriptions.get(p);
  const {wasm:[old]}=await retry(()=>s.get_wasm({hash:Buffer.from(prior,'hex')}));
  assert.equal(old.canister_type,p.role);
  const before=inspect(Buffer.from(old.wasm));
  assert.equal(before.digest,prior);
  const delta=diff(before,binary,summary);
  const names=[...delta.added,...delta.removed];
  // Bound names and report size even when a proposal carries arbitrary Wasm.
  const safe=names.length<=64&&names.every(x=>/^canister_(query|composite_query|update) [a-zA-Z_][a-zA-Z0-9_]{0,95}$/.test(x));
  return safe?{prior,...delta}:{prior,addedCount:delta.added.length,removedCount:delta.removed.length,namesOmitted:true};
 }
 async function stamped(key){
  const cid=Principal.fromText('rrkah-fqaaa-aaaaa-aaaaq-cai');
  const response=await retry(()=>agent.query(cid,{methodName:'get_proposal_info',arg:I.encode([N],[BigInt(key)]),
   effectiveTarget:{canisterId:cid}}));
  const arrived=Date.now();
  assert.equal(response.status,'replied');
  const signed=Math.min(...response.signatures.map(s=>number(BigInt(s.timestamp)/1000000n)));
  assert(Number.isSafeInteger(signed)&&Math.abs(arrived-signed)<60000);
  const [[r]]=I.decode([O(record)],response.reply.arg);
  if(!r)return null;
  assert.equal(header(r).id,key);
  let detail;
  const proposal=project(r,(binary,summary)=>{detail={binary,summary}});
  if(detail)descriptions.set(proposal,detail);
  return {signed,arrived,proposal};
 }
 return {read,open,latest,stamped,difference};
}
