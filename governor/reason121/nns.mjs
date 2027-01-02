// Optional fresh read of each retained filing. Keep absent records explicit.
// The seven immutable snapshots and the certified benchmark never change here.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
import catalog from '../grounded76/index.json' with {type:'json'};
import {hash} from '../proof112/io.mjs';
import sources from './sources.json' with {type:'json'};

const {Record,Variant,Opt,Text,Nat64,Float64,Reserved,Service,Func,Vec,Nat8,Principal}=IDL;
const names=catalog.ops.filter(x=>x.kind==='action').map(r=>r.name);
const action=Variant({
 ...Object.fromEntries([...names,'ManageNeuron','ExecuteNnsFunction'].map(k=>[k,Reserved])),
 Motion:Record({motion_text:Text}),
 UpdateCanisterSettings:Record({canister_id:Opt(Principal),settings:Opt(Record({memory_allocation:Opt(Nat64)}))}),
 UpdateStandardEngineReplicaVersion:Record({old_replica_version_id:Opt(Text),new_replica_version_id:Opt(Text),deployment_progress:Opt(Float64)}),
 InstallCode:Record({canister_id:Opt(Principal),wasm_module_hash:Opt(Vec(Nat8))})
});
const proposal=Record({title:Opt(Text),summary:Text,action:Opt(action)});
const result=Record({id:Opt(Record({id:Nat64})),proposal:Opt(proposal)});
const service=()=>Service({get_proposal_info:Func([Nat64],[Opt(result)],['query'])});
const one=v=>{assert.equal(v.length,1,'Missing field in retained proposal');return v[0]};

export function compare(source,reply){
 const {id,action:kind,digest}=source;
 if(reply.length===0)return 'absent';
 const r=one(reply),p=one(r.proposal),a=one(p.action);
 assert.equal(one(r.id).id,BigInt(id));
 assert.deepEqual(Object.keys(a),[kind]);
 const d=a[kind];
 let fields;
 switch(kind){
  case 'Motion':fields=[id,one(p.title),p.summary,d.motion_text];break;
  case 'InstallCode':fields=[id,one(p.title),p.summary,one(d.canister_id).toText(),
    Buffer.from(one(d.wasm_module_hash)).toString('hex')];break;
  case 'UpdateCanisterSettings':{
   const bytes=one(one(d.settings).memory_allocation);
   assert(bytes>=0n&&bytes<=BigInt(Number.MAX_SAFE_INTEGER));
   fields=[id,kind,one(d.canister_id).toText(),Number(bytes)];break;
  }
  case 'UpdateStandardEngineReplicaVersion':fields=[id,kind,one(d.old_replica_version_id),
    one(d.new_replica_version_id),one(d.deployment_progress)];break;
  default:throw Error('Unknown proposal type');
 }
 assert.equal(hash(JSON.stringify(fields)),digest,'NNS fields differ for '+id);
 return 'matched';
}

if(import.meta.main){
 const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 const api=Actor.createActor(service,{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
 const report={matched:[],absent:[]};
 for(const s of sources){
  const state=compare(s,await api.get_proposal_info(BigInt(s.id)));
  report[state].push(s.id);
 }
 console.log('Direct NNS comparison',JSON.stringify(report));
 if(process.argv.includes('--require-all')&&report.absent.length)process.exitCode=2;
}
