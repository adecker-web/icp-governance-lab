import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import fixed from './records.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import {analysis,matrix,project,timing} from './model.mjs';
const data=analysis(fixed);
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,V=Vec(Nat),blob=Vec(Nat8);
const query=(args,result)=>Func(args,[result],['query']);
const service=()=>IDL.Service({checkpoint:Func([],[Record({wire:Text,proof:Opt(blob)})],['query']),
 forecast:query([],Vec(V)),project:query([Nat,Nat],Vec(V)),timing:query([Nat],V)});
const hash=s=>digest(new TextEncoder().encode(s)),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export const lab='q65nr-caaaa-aaaeo-qabra-cai';
export async function verify(receipt,client){
 const a=client??await agent(),{id,code,proof,wire}=receipt;
 ensure(id===lab,'Unexpected Lab');
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Different Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong certified data');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await hash(wire)===pins.checkpoint&&await hash(JSON.stringify(fixed)+'\n')===pins.seal,'Changed checkpoint');
 const lines=wire.trimEnd().split('\n');
 ensure(lines[0]==='SSGI116 '+pins.seal,'Wrong phase');
 ensure(same(lines.slice(1),matrix(data).map(r=>r.join(','))),'Different economic calculations');
 return {seen:p.time,id};
}
export async function live(){
 const a=await agent(),canisterId=Principal.fromText(lab),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1,'Unexpected Lab host');
 const receipt={id:lab,wire:reply.wire,code:pack(code.certificate),proof:pack(reply.proof[0])};
 const meta=await verify(receipt,a);
 async function check(method,args,expected){
  const values=await api[method](...args.map(BigInt));
  const nums=values.map(r=>Array.isArray(r)?r.map(Number):Number(r));
  ensure(same(nums,expected),'Different live output');
  return nums;
 }
 return {meta,receipt,
  forecast:async()=>check('forecast',[],data.prior),
  project:async(f,p)=>check('project',[f,p],project(fixed.months.slice(6),f,p)),
  timing:async d=>check('timing',[d],timing(data.launch[0],d))
 };
}
