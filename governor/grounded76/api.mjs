import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {order} from '../retrieval75/rank.mjs';
import {serialize,gate as route} from './check.mjs';
import catalog from './index.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import models from './models.json' with {type:'json'};
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8),V=Vec(Nat);
const service=()=>IDL.Service({checkpoint:Func([],[Record({model:Text,proof:Opt(blob)})],['query']),
 rank:Func([Vec(V)],[Vec(V)],['query']),gate:Func([Vec(IDL.Tuple(V,IDL.Bool,Nat,Nat,Text,IDL.Bool))],[V],['query'])});
const hash=s=>digest(new TextEncoder().encode(s));
const model=serialize(pins.tag,models.rank);
export async function verify(receipt,client){
 const a=client??await agent();
 const {id,code,proof}=receipt;
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Wrong Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===pins.checkpoint,'Wrong checkpoint');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await hash(JSON.stringify([training,catalog,models]))===pins.tag&&await hash(model)===pins.checkpoint,'Training mismatch');
 return p.time;
}
export async function live(id){
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1&&reply.model===model,'Unexpected Lab weights or host');
 const receipt={id,code:pack(code.certificate),proof:pack(reply.proof[0])},seen=await verify(receipt,a);
 async function rank(batch){
  ensure(batch.length>0&&batch.length<=32);
  const actual=await api.rank(batch.map(x=>x.flat().map(BigInt)));
  const expected=batch.map(x=>order(models.rank.w,x));
  ensure(actual.length===expected.length&&expected.every((r,i)=>r.join()===actual[i].join()),'Lab ranking mismatch');
  return actual.map(v=>v.map(Number));
 }
 async function gate(rows){
  ensure(rows.length>0&&rows.length<=128);
  const actual=await api.gate(rows.map(([v,r,w,f,t,u])=>[v.map(BigInt),r,BigInt(w),BigInt(f),t,u]));
  const expected=rows.map(row=>route(...row));
  ensure(expected.join()===actual.join(),'Guard mismatch');
  return actual.map(Number);
 }
 return {seen,receipt,rank,gate};
}
