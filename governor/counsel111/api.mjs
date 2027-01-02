import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {predict} from './model.mjs';
import {serial,line} from './serial.mjs';
import fixed from './lock.json' with {type:'json'};
import records from './records.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8),V=Vec(Nat),P=Vec(V);
const service=()=>IDL.Service({checkpoint:Func([],[Record({wire:Text,proof:Opt(blob)})],['query']),
 simulate:Func([Vec(P)],[Vec(P)],['query']),
 review:Func([V,Vec(P)],[P],['query']),predict:Func([P],[P],['query'])});
const hash=s=>digest(new TextEncoder().encode(s)),model=fixed.model,state=serial(fixed,records);
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const decide=x=>predict(model,x);
export async function checkRecord(record,wire){
 const {key,id,j,x,answer}=record;
 const row=[...data.fresh,...data.replay].find(v=>v.id===id);
 const check=row?.checks?.[j];
 ensure(check&&check.id===id&&check.j===j&&same(x,check.x),'Unknown check');
 const expected=id+'/'+j+'/'+await hash(JSON.stringify([fixed.rule,row.t,row.h,row.e,check]));
 ensure(key===expected,'Evidence changed');
 ensure(wire===state&&wire.split('\n').includes(line(record).trimEnd()),'Record absent');
 ensure(same(answer,decide(x))&&same(record,records.find(r=>r.key===key)),'Decision changed');
 return key;
}
export async function verify(receipt,client){
 const a=client??await agent(),{id,code,proof,wire}=receipt;
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Wrong Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong certified snapshot');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(wire===state&&await hash(state)===pins.checkpoint,'Training checkpoint changed');
 ensure(pins.rule===fixed.rule,'Policy mismatch');
 return {seen:p.time,id,rule:pins.rule};
}
export async function live(id){
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1,'Unexpected Lab host');
 const receipt={id,wire:reply.wire,code:pack(code.certificate),proof:pack(reply.proof[0])};
 const meta=await verify(receipt,a);
 async function predict(rows){
  ensure(rows.length>0&&rows.length<=32,'Invalid batch');
  const response=await api.predict(rows.map(r=>r.map(BigInt)));
  const actual=response.map(p=>p.map(Number));
  ensure(same(actual,rows.map(r=>decide(r))),'Lab forecast mismatch');
  return actual;
 }
 const map=(x,f)=>Array.isArray(x)?x.map(v=>map(v,f)):f(x);
 async function simulate(packets){
  ensure(packets.length>0&&packets.length<=12,'Simulation batch');
  return map(await api.simulate(map(packets,BigInt)),Number);
 }
 async function review(h,tests){
  ensure(tests.length>0&&tests.length<=32,'Review batch');
  return map(await api.review(map(h,BigInt),map(tests,BigInt)),Number);
 }
 return {receipt,meta,predict,simulate,review};
}
