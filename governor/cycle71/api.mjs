import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {logits,unpack} from './train.mjs';
import {verifyTrace} from './rules.mjs';
import pins from './manifest.json' with {type:'json'};
import learned from './weights.json' with {type:'json'};
import history from './lineage.json' with {type:'json'};
import bounds from './bound.json' with {type:'json'};
import features from './features.json' with {type:'json'};
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Int,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8),V=Vec(Nat);
const transcript=Record({v:V,target:Nat,trace:Vec(V)});
const service=()=>IDL.Service({checkpoint:Func([],[Record({model:Text,proof:Opt(blob)})],['query']),
 rank:Func([Vec(blob)],[Vec(Vec(Int))],['query']),verify:Func([Vec(transcript)],[Vec(V)],['query'])});
const hash=s=>digest(new TextEncoder().encode(s));
const model='SSGI71 '+pins.tag+'\n'+[...learned.forced,...learned.control].map(w=>w.join(',')+'\n').join('');
const tag=o=>hash(JSON.stringify(o)+'\n');
export async function verify(receipt,client){
 const a=client??await agent();
 const {id,code,proof}=receipt;
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Wrong Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===pins.checkpoint,'Wrong checkpoint');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await tag(features)===history.source&&await tag(bounds)===history.bound,'Data mismatch');
 ensure(await tag(history)===pins.tag&&await hash(model)===pins.checkpoint,'Training mismatch');
 return p.time;
}
export async function live(id){
 const a=await agent(),canisterId=Principal.fromText(id);
 const api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1&&reply.model===model,'Unexpected Lab weights or host');
 const receipt={id,code:pack(code.certificate),proof:pack(reply.proof[0])},seen=await verify(receipt,a);
 async function rank(batch){
  ensure(batch.length>0&&batch.length<=128);
  const scores=batch.map(s=>logits(learned.forced[history.winner.round-1],unpack(s)));
  const actual=await api.rank(batch.map(s=>new TextEncoder().encode(s)));
  ensure(actual.length===batch.length&&scores.every((r,i)=>r.join()===actual[i].join()),'Lab recommendation mismatch');
  return scores;
 }
 async function check(rows){
  ensure(rows.length>0&&rows.length<=128);
  const expected=rows.map(verifyTrace);
  const output=await api.verify(rows.map(r=>({target:BigInt(r.t),v:r.v.map(BigInt),trace:r.trace.map(v=>v.map(BigInt))})));
  ensure(output.length===rows.length&&expected.every((v,i)=>[v.m,v.evidence,v.call].join()===output[i].join()),'Lab verifier mismatch');
  return expected;
 }
 return {seen,receipt,rank,check};
}
