import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {route} from '../retrieval75/rank.mjs';
import {serialize,simulate,forecast} from './model.mjs';
import sources from './sources.json' with {type:'json'};
import encoded from './encoded.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import counts from './model.json' with {type:'json'};
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8),V=Vec(Nat);
const service=()=>IDL.Service({checkpoint:Func([],[Record({model:Text,proof:Opt(blob)})],['query']),
 simulate:Func([Vec(V)],[Vec(V)],['query']),forecast:Func([Vec(V)],[Vec(V)],['query']),
 gate:Func([Vec(IDL.Tuple(V,IDL.Bool,V))],[V],['query'])});
const hash=s=>digest(new TextEncoder().encode(s));
const model=serialize(pins.tag,counts);
export async function verify(receipt,client){
 const a=client??await agent();
 const {id,code,proof}=receipt;
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Wrong Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===pins.checkpoint,'Wrong checkpoint');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await hash(JSON.stringify([training,counts,sources,encoded]))===pins.tag&&await hash(model)===pins.checkpoint,'Training mismatch');
 return p.time;
}
export async function live(id){
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1&&reply.model===model,'Unexpected Lab weights or host');
 const receipt={id,code:pack(code.certificate),proof:pack(reply.proof[0])},seen=await verify(receipt,a);
 async function compare(method,rows){
  ensure(rows.length>0&&rows.length<=32,'Invalid size');
  const actual=(await api[method](rows.map(x=>x.map(BigInt)))).map(r=>r.map(Number));
  const expected=rows.map(x=>method==='simulate'?simulate(x):forecast(counts,x));
  ensure(JSON.stringify(actual)===JSON.stringify(expected),'Unexpected '+method+' result');
  return actual;
 }
 async function gate(rows){
  ensure(rows.length>0&&rows.length<=128,'Invalid size');
  const actual=await api.gate(rows.map(([s,p,v])=>[s.map(BigInt),p,v.map(BigInt)]));
  const expected=rows.map(([s,p,v])=>route(s,p||simulate(v)[0]!==1));
  ensure(expected.join()===actual.join(),'Guard mismatch');
  return actual.map(Number);
 }
 return {seen,receipt,gate,simulate:x=>compare('simulate',x),forecast:x=>compare('forecast',x)};
}
