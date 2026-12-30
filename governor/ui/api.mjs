// Narrow, anonymous query client. Keep the SDK's mainnet root key and signature checks.
import {Actor, HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
const {Nat,Nat8,Nat64,Int32,Text,Bool,Record,Vec,Func,Opt}=IDL;
const Status=Record({count:Nat, pending:Nat, skipped:Nat, pruned:Nat, lastAttempt:Nat64,
  lastSuccess:Nat64,lastError:Text,polls:Nat,interval:Nat,backlog:Bool,schema:Text,router:Text});
const Evidence=Record({item:Text,state:Text,detail:Text});
const Advice=Record({call:Text,reason:Text,exposure:Text,request:Text,checks:Vec(Evidence),
  refs:Vec(Nat64),route:Nat8,score:Nat8});
const Review=Record({id:Nat64,title:Text,excerpt:Text,action:Text,target:Text,version:Text,digest:Text,
  filed:Nat64,reviewed:Nat64,firstStatus:Int32,deadline:Nat64,status:Int32,decided:Nat64,executed:Nat64,
  failed:Nat64,advice:Advice,policy:Text});
const Tally=Record({yes:Nat64,no:Nat64,total:Nat64,timestamp_seconds:Nat64});
const TrialRow=Record({id:Nat64,policy:Text,motion:Bool,call:Text,filed:Nat64,reviewed:Nat64,
  firstDeadline:Nat64,firstStatus:Int32,decided:Nat64,outcome:Int32,seen:Nat64,tally:Opt(Tally),
  tallySeen:Nat64,failed:Nat64,failedSeen:Nat64,executed:Nat64,executedSeen:Nat64});
const TrialPage=Record({start:Nat64,finish:Nat64,settle:Nat64,clock:Nat64,size:Nat,overflow:Bool,
  gaps:Nat,longestGap:Nat64,scans:Nat,info:Status,items:Vec(TrialRow)});
export const service=()=>IDL.Service({
  trialPage:Func([Nat64],[TrialPage],['query']),
  snapshot:Func([Nat64],[Record({info:Status,items:Vec(Review)})],['query']),
  motions:Func([],[Vec(Review)],['query']),
  status:Func([],[Status],['query']),review:Func([Nat64],[Opt(Review)],['query'])
});
export async function connect(canisterId,options={}){
  const agent=await HttpAgent.create({host:'https://icp-api.io', ...options});
  const api=Actor.createActor(service,{agent,canisterId});
  return {trialPage:before=>api.trialPage(BigInt(before)),motions:()=>api.motions(),snapshot:before=>api.snapshot(BigInt(before)),review:async id=>(await api.review(BigInt(id)))[0],status:()=>api.status()};
}
