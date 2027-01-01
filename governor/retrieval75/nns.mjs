// Post-scoring source check only. These responses never enter training or prediction.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import {hash,save} from './io.mjs';
import catalog from './catalog.json' with {type:'json'};
import archive from './predictions.json' with {type:'json'};
import targets from './targets.json' with {type:'json'};
const rows=archive.proposals.filter(r=>r[3]==='primary');
const expected=new Map(targets);
const actions=catalog.operations.filter(x=>x.kind==='action').map(r=>r.name);
const byTag=new Map(catalog.operations.filter(x=>x.kind==='function').map(r=>[r.tag,r.name]));
// Audit only. The pinned training catalog predates MergeSubnets.
// https://github.com/dfinity/ic/blob/a6ee4ba03e550b6aed63906ee095395bf2d998fc/rs/nns/governance/proto/ic_nns_governance/pb/v1/governance.proto#L519
const supplement={revision:'a6ee4ba03e550b6aed63906ee095395bf2d998fc',line:519,tag:59,name:'MergeSubnets'};
if(byTag.has(supplement.tag))throw Error('Audit tag collision');
byTag.set(supplement.tag,supplement.name);
const {Record,Variant,Opt,Text,Nat64,Int32,Reserved,Service,Func}=IDL;
const alternatives=Object.fromEntries([...actions,'ManageNeuron','CreateCanisterAndInstallCode',
 'TakeCanisterSnapshot','LoadCanisterSnapshot','UpdateStandardEngineReplicaVersion'].map(k=>[k,Reserved]));
const action=Variant({...alternatives,ExecuteNnsFunction:Record({nns_function:Int32})});
const proposal=Record({title:Opt(Text),action:Opt(action)});
const result=Record({id:Opt(Record({id:Nat64})),proposal:Opt(proposal)});
const endpoint='rrkah-fqaaa-aaaaa-aaaaq-cai';
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const api=Actor.createActor(()=>Service({get_proposal_info:Func([Nat64],[Opt(result)],['query'])}),{agent,canisterId:endpoint});
async function verify([id,digest]){
 for(let attempt=0;attempt<3;attempt++)try{
  const [record]=await api.get_proposal_info(BigInt(id));
  if(!record)return [id,'unavailable'];
  const item=record.proposal[0],act=item?.action[0];
  if(!act||Number(record.id[0]?.id)!==id)return [id,'incomplete'];
  const name=Object.keys(act)[0];
  const op=name==='ExecuteNnsFunction'?byTag.get(act[name].nns_function):name;
  if(hash(item.title[0]??'')!==digest)return [id,'titleMismatch'];
  if(!op)return [id,'unknownTag'];
  return [id,op===expected.get(id)?'matched':'operationMismatch'];
 }catch(e){
  if(attempt===2){console.warn('No decoded reply for',id,e.name);return [id,'queryError']}
  await new Promise(done=>setTimeout(done,600*(attempt+1)));
 }
}
const checks=[];
for(let j=0;j<rows.length;j+=4){
 checks.push(...await Promise.all(rows.slice(j,j+4).map(verify)));
 if(j%20===0)console.log('Checked',checks.length,'primary records');
}
const counts={};
for(const [,status] of checks)counts[status]=(counts[status]??0)+1;
console.log(counts);
save('validation',{endpoint,supplement,counts,checks});
if(counts.titleMismatch||counts.operationMismatch)throw Error('Review source discrepancy');
