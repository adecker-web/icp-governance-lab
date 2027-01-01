import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import {decodePayload,route} from '../transitions77/requests.mjs';
import {registry} from '../transitions77/registry.mjs';
import {engineKey,subnetKey} from '../transitions77/wire.mjs';
import {verify} from './api.mjs';
import opening from './opening.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import {readFileSync} from 'node:fs';
import {save} from './io.mjs';
import assert from 'node:assert/strict';
const {Record,Variant,Nat32,Nat8,Int32,Nat64,Vec,Text,Opt,Reserved,Principal,Bool,Float64,Service,Func}=IDL;
const engine=Record({old_replica_version_id:Opt(Text),new_replica_version_id:Opt(Text),deployment_progress:Opt(Float64)});
const other='RegisterKnownNeuron DeregisterKnownNeuron ManageNeuron UpdateCanisterSettings InstallCode StopOrStartCanister CreateServiceNervousSystem RewardNodeProvider OpenSnsTokenSwap SetSnsTokenSwapOpenTimeWindow SetDefaultFollowees RewardNodeProviders ManageNetworkEconomics ApproveGenesisKyc AddOrRemoveNodeProvider Motion FulfillSubnetRentalRequest BlessAlternativeGuestOsVersion TakeCanisterSnapshot LoadCanisterSnapshot CreateCanisterAndInstallCode';
const action=Variant({...Object.fromEntries(other.split(' ').map(k=>[k,Reserved])),ExecuteNnsFunction:Record({nns_function:Int32,payload:Vec(Nat8)}),UpdateStandardEngineReplicaVersion:engine});
const id=Record({id:Nat64}),proposal=Record({title:Opt(Text),action:Opt(action)});
const info=Record({id:Opt(id),status:Int32,topic:Int32,decided_timestamp_seconds:Nat64,proposal:Opt(proposal),proposal_timestamp_seconds:Nat64,executed_timestamp_seconds:Nat64,failed_timestamp_seconds:Nat64});
const input=Record({include_reward_status:Vec(Int32),omit_large_fields:Opt(Bool),before_proposal:Opt(id),limit:Nat32,exclude_topic:Vec(Int32),include_all_manage_neuron_proposals:Opt(Bool),include_status:Vec(Int32),return_self_describing_action:Opt(Bool)});
// Recheck retained public proposals and reconstruct the applicable registry record
// independently. Later votes and statuses never enter a forecast.
const saved=JSON.parse(readFileSync(process.argv[2]||'build/79/current.json'));
const state=await verify(saved,opening);
const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
const api=Actor.createActor(()=>Service({get_proposal_info:Func([Nat64],[Opt(info)],['query']),
 list_proposals:Func([input],[Record({proposal_info:Vec(info)})],['query'])}),
 {canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai',agent});
const reg=await registry();
const bits=x=>{const b=Buffer.alloc(8);b.writeDoubleLE(x===0?0:x);return String(b.readBigUInt64LE())};
function operation(x){
 const a=x?.proposal[0]?.action[0],kind=route(a);
 if(kind==='engine'){
  const r=a.UpdateStandardEngineReplicaVersion,p=r.deployment_progress[0];
  return [p===0||p===1?2:1,'engine',[r.old_replica_version_id[0],r.new_replica_version_id[0],bits(p)].join(':')];
 }
 if(kind!=='guest'&&kind!=='members')return null;
 const v=a.ExecuteNnsFunction,args=decodePayload(v.nns_function,v.payload);
 return kind==='guest'?[0,args.subnet_id,args.replica_version_id]:
  [3,args.subnet_id,args.node_ids_add.sort().join()+':'+args.node_ids_remove.sort().join()];
}
const keyOf=r=>r.key==='engine'?engineKey:subnetKey(r.key);
function value(k,v){
 if(k===0)return v.revision;
 if(k===3)return v.members.join();
 return [v.old,v.next,bits(v.fraction)].join(':');
}
const latest=await reg.latest();
async function at(r,limit){
 let v=latest;
 for(let i=0;i<128&&v;i++){
  const snap=await reg.get(keyOf(r),v);
  if(!snap)break;
  if(BigInt(snap.ns)<=limit)return snap;
  v=snap.v-1;
 }
 return null;
}
const retrieve=async id=>(await api.get_proposal_info(BigInt(id)))[0];
const probes=[];
for(const id of [145769,145764,145695]){
 const x=await retrieve(id);if(!x){probes.push([id,'unavailable']);continue}
 const [k,key]=operation(x),now=await reg.get(keyOf({key}),latest);
 assert.equal(x.topic===1,false);assert.ok(now&&value(k,now.state));
 probes.push([id,k,now.v]);
}
const tracked=new Set([...state.rows,...state.skips].map(r=>r.id)),unlogged=[],checked=[],unknown=[];
let high=0,prior=[],cursor=false,publicCount=0;
for(let page=0;page<100&&!cursor;page++){
 const {proposal_info:records}=await api.list_proposals({limit:100,include_reward_status:[],exclude_topic:[1],include_status:[],
  omit_large_fields:[true],before_proposal:prior,include_all_manage_neuron_proposals:[false],return_self_describing_action:[false]});
 if(!records.length)break;
 for(const x of records){
  const n=Number(x.id[0].id);assert.notEqual(x.topic,1);if(!high)high=n;
  if(n<=model.anchor){cursor=true;break}
  prior=x.id;
  const filed=Number(x.proposal_timestamp_seconds);
  if(filed<=state.opened||filed>=model.close||filed>state.seen)continue;
  publicCount++;
  if(['guest','engine','members'].includes(route(x.proposal[0]?.action[0]))&&!tracked.has(n))unlogged.push(n);
 }
}
for(const r of state.rows){
 const x=await retrieve(r.id);
 if(!x){unknown.push([r.id,'NNS']);continue}
 assert.equal(Number(x.id[0].id),r.id);assert.notEqual(x.topic,1);
 assert.equal(Number(x.proposal_timestamp_seconds),r.filed);
 assert.deepEqual(operation(x),[r.k,r.key,r.arg]);
 const [d,e,f]=['decided','executed','failed'].map(name=>Number(x[name+'_timestamp_seconds']));
 for(const [a,b] of [[r.decided,d],[r.executed,e],[r.failed,f]])if(a)assert.equal(a,b);
 if(r.advance)assert.ok(d>r.first);
 if(r.timing)assert.deepEqual(r.timing.y,model.horizon.map(t=>Number(e>0&&e<=r.filed+t)));
 if(r.k===3){
  const prior=await at(r,BigInt(r.filed)*1000000000n-1n);
  if(!prior){unknown.push([r.id,'pre-state']);continue}
  assert.deepEqual([r.version,r.ns,r.members],[prior.v,prior.ns,prior.state.members]);
 }
 if(r.field){
  const after=await at(r,BigInt(r.filed+172800)*1000000000n);
  if(!after){unknown.push([r.id,'field']);continue}
  assert.deepEqual([r.field.version,r.field.ns,r.field.actual],[after.v,after.ns,value(r.k,after.state)]);
 }
 checked.push([r.id,d,e,f,r.field?.version??null]);
}
const result={observed:state.seen,latest,probes,high,cursor,publicCount,unlogged,checked,unknown};
console.log(result);
save('audit',result);
if(unknown.length||unlogged.length||!cursor)process.exitCode=2;
