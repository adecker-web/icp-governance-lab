// Anonymous NNS read, using only the standard engine action fields.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
export const engineAction='Update Standard Engine Replica Version';
const {Nat64,Float64,Text,Record,Opt,Variant,Reserved}=IDL;
const upgrade=Record({old_replica_version_id:Opt(Text),new_replica_version_id:Opt(Text),deployment_progress:Opt(Float64)});
const others='RegisterKnownNeuron DeregisterKnownNeuron ManageNeuron UpdateCanisterSettings InstallCode StopOrStartCanister CreateServiceNervousSystem ExecuteNnsFunction RewardNodeProvider OpenSnsTokenSwap SetSnsTokenSwapOpenTimeWindow SetDefaultFollowees RewardNodeProviders ManageNetworkEconomics ApproveGenesisKyc AddOrRemoveNodeProvider Motion FulfillSubnetRentalRequest BlessAlternativeGuestOsVersion TakeCanisterSnapshot LoadCanisterSnapshot CreateCanisterAndInstallCode';
const action=Variant({...Object.fromEntries(others.split(' ').map(s=>[s,Reserved])),UpdateStandardEngineReplicaVersion:upgrade});
const proposal=Record({title:Opt(Text),summary:Text,action:Opt(action)});
const input={id:Opt(Record({id:Nat64})),proposal_timestamp_seconds:Nat64,proposal:Opt(proposal)};
export async function nns(historical=false){
 const extra=historical?{executed_timestamp_seconds:Nat64,failed_timestamp_seconds:Nat64,decided_timestamp_seconds:Nat64,
    failure_reason:Opt(Record({error_message:Text}))}:{};
 const agent=await HttpAgent.create({host:'https://icp-api.io'});
 const service=()=>IDL.Service({get_proposal_info:IDL.Func([Nat64],[Opt(Record({...input,...extra}))],['query'])});
 const api=Actor.createActor(service,{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
 return async id=>{
   const [x]=await api.get_proposal_info(BigInt(id));
   const p=x?.proposal[0],u=p?.action[0]?.UpdateStandardEngineReplicaVersion;
   if(!u||String(x.id[0]?.id)!==String(id))throw Error('Missing NNS action for #'+id);
   const raw={id:String(id),filed:Number(x.proposal_timestamp_seconds),old:u.old_replica_version_id[0],
     next:u.new_replica_version_id[0],progress:u.deployment_progress[0],
     prompt:Array.from(p.title[0]||engineAction).slice(0,200).join('')+'\n'+Array.from(p.summary).slice(0,310).join('')};
   if(!historical)return raw;
   return {...raw,executed:Number(x.executed_timestamp_seconds),failed:Number(x.failed_timestamp_seconds),
      decided:Number(x.decided_timestamp_seconds),reason:x.failure_reason[0]?.error_message||''};
 };
}
