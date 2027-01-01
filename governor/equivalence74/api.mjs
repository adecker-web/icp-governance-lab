import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {predict,serialize,shape} from './network.mjs';
import {resolve} from './kernel.mjs';
import {cases} from './cases.mjs';
import pins from './manifest.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import fitted from './model.json' with {type:'json'};
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8),V=Vec(Nat);
const request=Record({id:Nat,text:Text,examples:V,facts:V,proof:Vec(V),stop:Nat});
const service=()=>IDL.Service({checkpoint:Func([],[Record({model:Text,proof:Opt(blob)})],['query']),
 classify:Func([Vec(V)],[V],['query']),replay:Func([Vec(request)],[Vec(V)],['query'])});
const hash=s=>digest(new TextEncoder().encode(s));
const model=serialize(pins.tag,fitted);
export async function verify(receipt,client){
 const a=client??await agent();
 const {id,code,proof}=receipt;
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Wrong Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===pins.checkpoint,'Wrong checkpoint');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await hash(JSON.stringify([training,cases,fitted]))===pins.tag&&await hash(model)===pins.checkpoint,'Training mismatch');
 return p.time;
}
export async function live(id){
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1&&reply.model===model,'Unexpected Lab weights or host');
 const receipt={id,code:pack(code.certificate),proof:pack(reply.proof[0])},seen=await verify(receipt,a);
 async function classify(batch){
  ensure(batch.length>0&&batch.length<=64);
  const guess=batch.map(s=>predict(fitted.w,s,shape(training)));
  const actual=await api.classify(batch.map(s=>s.map(BigInt)));
  ensure(guess.join()===actual.join(),'Model mismatch');
  return guess;
 }
 async function replay(rows){
  ensure(rows.length>0&&rows.length<=48);
  const expected=rows.map(r=>resolve(cases[r.id],r));
  const output=await api.replay(rows.map(q=>({...q,id:BigInt(q.id),stop:BigInt(q.stop),examples:q.examples.map(BigInt),
   facts:q.facts.map(BigInt),proof:q.proof.map(row=>row.map(BigInt))})));
  ensure(output.length===rows.length&&expected.every((v,i)=>v.join()===output[i].join()),'Lab replay mismatch');
  return expected;
 }
 return {seen,receipt,classify,replay};
}
