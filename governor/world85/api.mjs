import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {fit,serial} from './head.mjs';
import {advise,resume} from './plan.mjs';
import archive from './archive.json' with {type:'json'};
import input from '../replan83/features.json' with {type:'json'};
import models from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8),V=Vec(Nat),P=Vec(V);
const service=()=>IDL.Service({checkpoint:Func([],[Record({wire:Text,proof:Opt(blob)})],['query']),
 advise:Func([Vec(P)],[Vec(P)],['query']),resume:Func([Vec(Vec(P))],[Vec(P)],['query'])});
const hash=s=>digest(new TextEncoder().encode(s)),state=serial(pins.tag,models.flat());
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export async function verify(receipt,client){
 const a=client??await agent(),{id,code,proof,wire}=receipt;
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Wrong Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong certified snapshot');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(wire===state&&await hash(JSON.stringify([archive,input,models]))===pins.tag&&
   await hash(state)===pins.checkpoint,'Training checkpoint changed');
 for(const [i,rows] of [archive.training,archive.mature].entries())
  ensure(same(fit(rows.map(r=>r.slice(1)),input.features),models[i]),'Training mismatch');
 return {seen:p.time,id,training:archive.training.length,mature:archive.mature.length};
}
export async function live(id){
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1,'Unexpected Lab host');
 const receipt={id,wire:reply.wire,code:pack(code.certificate),proof:pack(reply.proof[0])};
 const meta=await verify(receipt,a);
 const packRow=r=>r.map(v=>v.map(BigInt));
 async function check(method,rows){
  ensure(rows.length>0&&rows.length<=24,'Batch too large');
  const tail=method==='resume';
  const response=await api[method](tail?rows.map(pair=>pair.map(packRow)):rows.map(packRow));
  const actual=response.map(p=>p.map(v=>v.map(Number)));
  const expected=rows.map(x=>tail?resume(x[0],x[1]):advise(x));
  ensure(same(actual,expected),'Lab disagrees on '+method);
  return actual;
 }
 return {receipt,meta,advise:rows=>check('advise',rows),resume:rows=>check('resume',rows)};
}
