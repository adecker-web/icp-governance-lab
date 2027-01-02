import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import fixed from './lock.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import {assess} from './stress.mjs';
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Int,Vec,Record,Text,Func,Opt}=IDL,V=Vec(Int),G=Vec(V),blob=Vec(Nat8);
const service=()=>IDL.Service({checkpoint:Func([],[Record({wire:Text,proof:Opt(blob)})],['query']),
 supply:Func([Nat],[G],['query']),classify:Func([V],[Int],['query']),distances:Func([V],[V],['query']),challenge:Func([V],[G],['query'])});
const hash=s=>digest(new TextEncoder().encode(s)),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export const lab='qq7az-zqaaa-aaaeo-qabqa-cai';
export async function verify(receipt,client){
 const a=client??await agent(),{id,code,proof,wire}=receipt;
 ensure(id===lab,'Unexpected Lab');
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Different Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong certified data');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await hash(wire)===pins.checkpoint&&await hash(JSON.stringify(fixed)+'\n')===pins.seal,'Changed checkpoint');
 const lines=wire.trimEnd().split('\n');
 ensure(lines[0]==='SSGI114 '+pins.seal,'Wrong phase');
 const means=lines.slice(1,7).map(s=>s.split(',').map(Number));
 ensure(await hash(JSON.stringify(means))===fixed.model,'Different fit');
 ensure(same(lines.slice(7),[...fixed.supply.flat(),...fixed.results.flat()].map(r=>r.join(','))),'Changed outputs');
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
 const check=(value,expected)=>{
  const r=value.map(row=>row.map(Number));
  ensure(expected?.length&&same(r,expected),'Lab output differs from independent calculation');
  return r;
 };
 async function supply(y){
  ensure(Number.isInteger(y)&&y>=1&&y<=20,'Unsupported year');
  return check(await api.supply(BigInt(y)),fixed.supply[y-1]);
 }
 async function challenge(x){
  const expected=assess(x);ensure(expected.length===4,'Invalid assumptions');
  return check(await api.challenge(x.map(BigInt)),expected);
 }
 return {meta,receipt,supply,challenge,distances:async x=>(await api.distances(x.map(BigInt))).map(Number),
  classify:async x=>Number(await api.classify(x.map(BigInt)))};
}
