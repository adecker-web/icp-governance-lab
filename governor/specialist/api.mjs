// Anonymous, typed read client. Only the collector has permission to start inference.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
export const MODEL='rtvov-cyaaa-aaack-qaajq-cai',ID='ruuib-paaaa-aaack-qaaja-cai';
const {Nat,Nat8,Nat64,Text,Vec,Record,Int32,Bool}=IDL;
const Item=Record({id:Nat64,action:Text,call:Text,captured:Nat64,card:Nat,check:Nat8,deadline:Nat64,example:Bool,
  filed:Nat64,initial:Int32,instructions:Nat64,margin:Nat8,prompt:Text,refs:Vec(Nat64),reviewed:Nat64,risk:Nat8,
  stance:Nat8,started:Nat64,steps:Nat8,title:Text,tokens:Nat8});
export const Page=Record({active:Nat64,backlog:Bool,clock:Nat64,count:Nat,failures:Nat,finish:Nat64,gaps:Nat,
 items:Vec(Item),lastScan:Nat64,missed:Nat,model:Text,opened:Nat64,overflow:Bool,position:Nat8,proof:Text,
 proofCost:Nat64,scanIssue:Text,scans:Nat,version:Text,waiting:Nat,workerIssue:Text});
export const service=()=>IDL.Service({snapshot:IDL.Func([Nat64],[Page],['query'])});
export async function specialist(canisterId=ID){
 const agent=await HttpAgent.create({host:'https://icp-api.io'});
 return Actor.createActor(service,{canisterId,agent});
}
