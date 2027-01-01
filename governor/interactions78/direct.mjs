import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import {isDeepStrictEqual as same} from 'node:util';
import {load,save} from './io.mjs';
import assert from 'node:assert/strict';
const {Record,Variant,Nat32,Nat8,Int32,Nat64,Vec,Text,Opt,Reserved,Principal,Bool,Float64,Service,Func}=IDL;
const engine=Record({old_replica_version_id:Opt(Text),new_replica_version_id:Opt(Text),deployment_progress:Opt(Float64)});
const other='RegisterKnownNeuron DeregisterKnownNeuron ManageNeuron UpdateCanisterSettings InstallCode StopOrStartCanister CreateServiceNervousSystem RewardNodeProvider OpenSnsTokenSwap SetSnsTokenSwapOpenTimeWindow SetDefaultFollowees RewardNodeProviders ManageNetworkEconomics ApproveGenesisKyc AddOrRemoveNodeProvider Motion FulfillSubnetRentalRequest BlessAlternativeGuestOsVersion TakeCanisterSnapshot LoadCanisterSnapshot CreateCanisterAndInstallCode';
const action=Variant({...Object.fromEntries(other.split(' ').map(k=>[k,Reserved])),ExecuteNnsFunction:Record({nns_function:Int32,payload:Vec(Nat8)}),UpdateStandardEngineReplicaVersion:engine});
const id=Record({id:Nat64}),proposal=Record({title:Opt(Text),action:Opt(action)});
const info=Record({id:Opt(id),proposal:Opt(proposal),proposal_timestamp_seconds:Nat64,executed_timestamp_seconds:Nat64,failed_timestamp_seconds:Nat64});
const input=Record({include_reward_status:Vec(Int32),omit_large_fields:Opt(Bool),before_proposal:Opt(id),limit:Nat32,exclude_topic:Vec(Int32),include_all_manage_neuron_proposals:Opt(Bool),include_status:Vec(Int32),return_self_describing_action:Opt(Bool)});
export const specs={11:Record({subnet_id:Principal,replica_version_id:Text}),31:Record({subnet_id:Principal,node_ids_add:Vec(Principal),node_ids_remove:Vec(Principal)})};
export function decodePayload(tag,bytes){
 assert.ok(specs[tag]&&bytes.length>0);
 const [x]=IDL.decode([specs[tag]],bytes),subnet_id=x.subnet_id.toText();
 if(tag===11)return {replica_version_id:x.replica_version_id,subnet_id};
 return {node_ids_add:x.node_ids_add.map(n=>n.toText()),node_ids_remove:x.node_ids_remove.map(n=>n.toText()),subnet_id};
}
export function route(a){
 if(a&&Object.hasOwn(a,'Motion'))return 'motion';
 if(a?.UpdateStandardEngineReplicaVersion)return 'engine';
 const tag=a?.ExecuteNnsFunction?.nns_function;
 return tag===11?'guest':tag===31?'members':'other';
}
const unwrap=r=>Number(r.id[0].id);
export function check(row,r){
 if(!r)return [row.id,'unavailable'];
 const p=r.proposal[0],a=p?.action[0];
 if(!a)return [row.id,'incomplete'];
 if(row.id!==unwrap(r)||row.filed!==Number(r.proposal_timestamp_seconds)||(p.title[0]??'')!==row.title||route(a)!==row.kind)return [row.id,'metadataMismatch'];
 if(row.kind==='motion')return [row.id,'matched',null];
 let args,proof;
 if(row.kind==='engine'){
  args=Object.fromEntries(Object.entries(a.UpdateStandardEngineReplicaVersion).map(([k,v])=>[k,v[0]]));proof=args;
 }else{
  const {nns_function:tag,payload}=a.ExecuteNnsFunction;
  if(!payload.length)return [row.id,'incomplete'];
  try{args=decodePayload(tag,payload)}catch{return [row.id,'decodeError']}
  proof=[tag,Buffer.from(payload).toString('base64')];
 }
 return same(row.args,args)?[row.id,'matched',proof]:[row.id,'payloadMismatch'];
}
if(import.meta.main){
 const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 const api=Actor.createActor(()=>Service({get_proposal_info:Func([Nat64],[Opt(info)],['query']),
  list_proposals:Func([input],[Record({proposal_info:Vec(info)})],['query'])}),{canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai',agent});
 const rows=load('requests'),wanted=new Map(rows.map(r=>[r.id,r])),found=new Map(),actual=new Map();
 async function retry(call){
  for(let n=0;n<3;n++)try{return await call()}catch(e){
   if(n===2)throw e;await new Promise(ok=>setTimeout(ok,500*(n+1)));
  }
 }
 let before=144001;
 for(let page=0;page<90&&before>138701;page++){
  const {proposal_info:list}=await retry(()=>api.list_proposals({limit:100,include_reward_status:[],exclude_topic:[1],include_status:[],
   omit_large_fields:[false],before_proposal:[{id:BigInt(before)}],include_all_manage_neuron_proposals:[false],return_self_describing_action:[false]}));
  if(!list.length)break;
  for(const r of list){
   const n=unwrap(r);assert.ok(n<before);before=n;
   const a=r.proposal[0]?.action[0];
   if(n<138701||!a)continue;
   if(wanted.has(n))found.set(n,r);
   actual.set(n,route(a));
  }
 }
 console.log('NNS returned',actual.size,'public typed actions in range, including',found.size,'study records');
 const todo=rows.filter(x=>found.has(x.id)&&check(x,found.get(x.id))[1]==='incomplete');
 for(let i=0;i<todo.length;i+=5)await Promise.all(todo.slice(i,i+5).map(async x=>{
  const [record]=await retry(()=>api.get_proposal_info(BigInt(x.id)));
  if(record)found.set(x.id,record);
 }));
 const records=rows.map(row=>check(row,found.get(row.id)));
 const stats={};for(const [,s] of records)stats[s]=(stats[s]??0)+1;
 console.log(stats);
 const comparison=load('routing').records.filter(([id])=>actual.has(id)).map(([id,k])=>[id,k,actual.get(id)]);
 save('direct',{comparison,records});
 save('direct-status',[...found].map(([id,r])=>[id,Number(r.executed_timestamp_seconds),Number(r.failed_timestamp_seconds)]).sort((a,b)=>a[0]-b[0]));
}
