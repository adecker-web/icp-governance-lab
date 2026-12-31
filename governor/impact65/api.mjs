import {Actor,Certificate,HttpAgent,StatePaths,lookupResultToBuffer as bytes} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {unpack} from '../scope57/inference.mjs';
import {ensure,project,exit,presets} from './kernel.mjs';
import {probe,checks} from './checks.mjs';
import spec from './model.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};

export const id='774mm-gyaaa-aaaeo-qaaxq-cai';
const lab='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const canisterId=Principal.fromText(id);
const agentForLab=()=>HttpAgent.create({host:'https://icp-api.io'});
const schema=()=>IDL.Service({
 snapshot:IDL.Func([],[IDL.Record({wire:IDL.Text,proof:IDL.Opt(IDL.Vec(IDL.Nat8)),clock:IDL.Nat})],['query']),
 project:IDL.Func([IDL.Nat,IDL.Vec(IDL.Nat)],[IDL.Vec(IDL.Nat)],['query'])
});
function time(cert){
 const data=bytes(cert.lookup_path(['time']));
 ensure(data?.length&&data.length<=10,'missing certificate time');
 let n=0n;
 for(const [i,b] of data.entries()){
  n|=BigInt(b&127)<<BigInt(i*7);
  if(b<128&&i+1===data.length)return Number(n/1000000000n);
 }
 throw Error('Invalid certificate time');
}
export const requests=[[0,spec.sample],[1,presets.base],[2,probe]];
export function compute(k,x){
 ensure([0,1,2].includes(k),'unknown request');
 return [project,exit,checks][k](x);
}
function readOpening(wire){
 const issued=Number(wire.split('\n')[0].split(' ')[2]);
 ensure(Number.isSafeInteger(issued)&&issued>spec.cut&&issued<spec.launch,'invalid issue time');
 const result=requests.map(([k,x])=>compute(k,x));
 ensure(wire==='SSGI65 '+manifest.model+' '+issued+'\n'+result.map(v=>v.join(',')+'\n').join(''),'opening calculation');
 return {issued,result};
}
// A fresh certificate can be collected later. The original proof must predate the window.
export async function verify(receipt,{agent,first=true,wire}={}){
 ensure(receipt.id===id&&typeof receipt.wire==='string'&&receipt.wire.length<2048,'wrong canister or body');
 const rootKey=(agent??await agentForLab()).rootKey;
 const check=s=>{
  ensure(typeof s==='string'&&s.length<32768,'receipt length');
  return Certificate.create({certificate:unpack(s),principal:{canisterId},rootKey,disableTimeVerification:!agent});
 };
 const [m,p]=await Promise.all([check(receipt.module),check(receipt.proof)]);
 const leaf=(c,k)=>hex(bytes(c.lookup_path(['canister',canisterId.toUint8Array(),k])));
 ensure(leaf(m,'module_hash')===manifest.wasm,'unexpected module');
 ensure(leaf(p,'certified_data')===await digest(new TextEncoder().encode(receipt.wire)),'incorrect certified data');
 const {issued,result}=readOpening(receipt.wire),seen=time(p),moduleTime=time(m);
 ensure(Math.abs(seen-moduleTime)<=180&&Math.min(seen,moduleTime)>=issued,'out of sequence');
 if(first)ensure(Math.max(seen,moduleTime)<spec.launch,'late opening');
 else ensure(receipt.wire===wire,'changed opening');
 return {issued,seen,moduleTime,result,receipt};
}
const pack=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
export async function live(wire){
 const agent=await agentForLab(),api=Actor.createActor(schema,{agent,canisterId});
 const [body,code,net]=await Promise.all([
  api.snapshot(),agent.readState({canisterId},{paths:[StatePaths.canisterModuleHash(canisterId),StatePaths.time]}),
  agent.getSubnetIdFromCanister(canisterId)
 ]);
 ensure(net.toText()===lab&&body.proof.length===1,'Training Lab identity');
 const receipt={id,wire:body.wire,proof:pack(body.proof[0]),module:pack(code.certificate)};
 const checked=await verify(receipt,{agent,first:wire===undefined,wire});
 async function query(index,x){
  const result=compute(index,x);
  const fields=await api.project(BigInt(index),x.map(BigInt));
  ensure(fields.join(',')===result.join(','),'projection differs from local model');
  return result;
 }
 await Promise.all(requests.map(a=>query(...a)));
 return {...checked,query};
}
