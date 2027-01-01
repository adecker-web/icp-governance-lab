import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {route} from '../retrieval75/rank.mjs';

import {serialize,forecast,run,supply} from './model.mjs';
import flows from '../impact65/model.json' with {type:'json'};

import pins from './manifest.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import counts from './model.json' with {type:'json'};
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8),V=Vec(Nat);
const service=()=>IDL.Service({checkpoint:Func([],[Record({model:Text,proof:Opt(blob)})],['query']),
 compare:Func([Vec(Vec(V))],[Vec(Vec(V))],['query']),forecast:Func([Vec(V)],[Vec(V)],['query']),
 guard:Func([Vec(V)],[V],['query']),supply:Func([Vec(V)],[Vec(V)],['query'])});
const hash=s=>digest(new TextEncoder().encode(s));
const model=serialize(pins.tag,counts);
export async function verify(receipt,client){
 const a=client??await agent();
 const {id,code,proof}=receipt;
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Wrong Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===pins.checkpoint,'Wrong checkpoint');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await hash(JSON.stringify([training,counts,flows.annual]))===pins.tag&&await hash(model)===pins.checkpoint,'Training mismatch');
 return p.time;
}
export async function live(id){
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1&&reply.model===model,'Unexpected Lab weights or host');
 const receipt={id,code:pack(code.certificate),proof:pack(reply.proof[0])},seen=await verify(receipt,a);
 const vector=x=>x.map(BigInt),bundle=b=>b.map(vector);
 async function check(method,rows){
  const sim=method==='compare';
  ensure(rows.length>0&&rows.length<=(sim?32:128),'Invalid size');
  const response=await api[method](rows.map(sim?bundle:vector));
  const actual=method==='guard'?response.map(Number):response.map(r=>sim?r.map(x=>x.map(Number)):r.map(Number));
  const expected=rows.map(x=>sim?run(x):method==='supply'?supply(x):method==='guard'?route(x,true):forecast(counts,x));
  ensure(JSON.stringify(actual)===JSON.stringify(expected),'Different '+method+' result');
  return actual;
 }
 return {receipt,seen,compare:b=>check('compare',b),supply:x=>check('supply',x),
  forecast:x=>check('forecast',x),guard:x=>check('guard',x)};
}
