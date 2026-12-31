// Anonymous typed read at an exact proposal ID. Do not infer versions from titles.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import {ensure,hash} from './kernel.mjs';
export const action='Revise Elected GuestOS Versions';
const {Record,Opt,Vec,Variant,Text,Nat8,Nat,Nat64,Nat32,Int32,Int,Bool,Tuple,Null,Func}=IDL;
const value=IDL.Rec();
value.fill(Variant({Text,Blob:Vec(Nat8),Int,Nat,Bool,Null,Array:Vec(value),Map:Vec(Tuple(Text,value))}));
const id=Record({id:Nat64}),data=Record({type_name:Opt(Text),value:Opt(value)});
const info=Record({id:Opt(id),proposal_timestamp_seconds:Nat64,proposal:Opt(Record({self_describing_action:Opt(data)}))});
const request=Record({limit:Nat32,include_status:Vec(Int32),include_reward_status:Vec(Int32),exclude_topic:Vec(Int32),
 include_all_manage_neuron_proposals:Opt(Bool),omit_large_fields:Opt(Bool),before_proposal:Opt(id),return_self_describing_action:Opt(Bool)});
const service=()=>IDL.Service({list_proposals:Func([request],[Record({proposal_info:Vec(info)})],['query'])});
export async function electionReader(){
 const agent=await HttpAgent.create({host:'https://icp-api.io'});
 const api=Actor.createActor(service,{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
 return async (number,filed)=>{
  const {proposal_info:[item]}=await api.list_proposals({limit:1,include_status:[],include_reward_status:[],exclude_topic:[1],
   include_all_manage_neuron_proposals:[false],omit_large_fields:[true],before_proposal:[{id:BigInt(number)+1n}],
   return_self_describing_action:[true]});
  ensure(Number(item?.id[0]?.id)===number&&Number(item.proposal_timestamp_seconds)===filed,'Missing election');
  const d=item.proposal[0]?.self_describing_action[0];
  ensure(d?.type_name[0]===action,'Action mismatch');
  const targets=d.value[0]?.Map?.filter(a=>a[0]==='replica_version_to_elect');
  if(!targets?.length)return null;
  const v=targets[0][1].Text;
  if(v===undefined||v==='')return null;
  ensure(targets.length===1&&hash(v),'Missing version');
  return v;
 };
}
