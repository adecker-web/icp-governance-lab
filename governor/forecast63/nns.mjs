import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
const {Record,Nat64,Opt,Int32,Nat32,Bool,Vec,Func}=IDL;
const Id=Record({id:Nat64}),Request=Record({limit:Nat32,include_status:Vec(Int32),include_reward_status:Vec(Int32),exclude_topic:Vec(Int32),include_all_manage_neuron_proposals:Opt(Bool),omit_large_fields:Opt(Bool),before_proposal:Opt(Id),return_self_describing_action:Opt(Bool)});
const Info=Record({id:Opt(Id),proposal_timestamp_seconds:Nat64,topic:Int32,status:Int32,decided_timestamp_seconds:Nat64});
const n=Actor.createActor(()=>IDL.Service({list_proposals:Func([Request],[Record({proposal_info:Vec(Info)})],['query'])}),{agent:await HttpAgent.create({host:'https://icp-api.io'}),canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
import {writeFileSync as write} from 'node:fs';
// Cross-check retained public observations. Older records can be pruned.
const sample=[];
let i=145779;
while(i>140779){
 const {proposal_info}=await n.list_proposals({limit:100,include_status:[],include_reward_status:[],
  exclude_topic:[1],include_all_manage_neuron_proposals:[false],omit_large_fields:[true],
  before_proposal:[{id:BigInt(i)}],return_self_describing_action:[false]});
 if(!proposal_info.length)break;
 for(const x of proposal_info){
  const id=Number(x.id[0].id);
  if(id>=i||x.topic===1)throw Error('Unexpected NNS record');
  i=id;
  if(i>=140779)sample.push([id,Number(x.proposal_timestamp_seconds),x.topic]);
 }
 console.log('NNS retained',sample.length,i);
 write('build/63/retained.json',JSON.stringify(sample)+'\n');
}
