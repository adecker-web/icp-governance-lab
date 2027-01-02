import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import fixed from './lock.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import {breakEven} from './calculator.mjs';
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8),V=Vec(Nat);
const service=()=>IDL.Service({checkpoint:Func([],[Record({wire:Text,proof:Opt(blob)})],['query']),
 review:Func([Nat],[V],['query']),distances:Func([V],[V],['query']),breakEven:Func([V],[V],['query'])});
const hash=s=>digest(new TextEncoder().encode(s)),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export const lab='vme24-syaaa-aaaeo-qabpq-cai';
export async function verify(receipt,client){
 const a=client??await agent(),{id,code,proof,wire}=receipt;
 ensure(id===lab,'Unexpected Lab');
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Wrong Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong certified data');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await hash(wire)===pins.checkpoint&&await hash(JSON.stringify(fixed)+'\n')===pins.seal,'Changed checkpoint');
 const lines=wire.trimEnd().split('\n');
 ensure(lines[0]==='SSGI113 '+pins.seal&&lines.length===15,'Wrong phase');
 const means=lines.slice(1,7).map(s=>s.split(',').map(Number));
 ensure(await hash(JSON.stringify(means))===fixed.model,'Different fit');
 for(const [i,r] of fixed.rows.entries())ensure(lines[7+i]===r.key+' '+r.result.join(','),'Wrong result');
 return {seen:p.time,id,means};
}
export async function live(){
 const a=await agent(),canisterId=Principal.fromText(lab),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1,'Unexpected Lab host');
 const receipt={id:lab,wire:reply.wire,code:pack(code.certificate),proof:pack(reply.proof[0])};
 const meta=await verify(receipt,a);
 async function review(i){
  ensure(Number.isInteger(i)&&i>=0&&i<8,'Unknown case');
  const r=(await api.review(BigInt(i))).map(Number);
  ensure(same(r,fixed.rows[i].result),'Recommendation changed');
  return r;
 }
 async function calculate(input){
  const expected=breakEven(input);
  ensure(expected.length===1,'Invalid scenario');
  const r=(await api.breakEven(input.map(BigInt))).map(Number);
  ensure(same(r,expected),'Threshold mismatch');
  return r[0];
 }
 return {meta,receipt,review,calculate,distances:async x=>(await api.distances(x.map(BigInt))).map(Number)};
}
export async function checkPacket(i,packet){
 ensure(packet.key===fixed.rows[i].key&&await hash(packet.clauses.join('\n'))===packet.key,'Different masked input');
}
