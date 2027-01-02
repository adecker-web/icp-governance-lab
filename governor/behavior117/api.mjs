import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import fixed from './lock.json' with {type:'json'};
import panel from './panel.json' with {type:'json'};
import history from './history.json' with {type:'json'};
import latest from './latest.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import {analyze,matrix,simulate,sweep} from './model.mjs';
const data=analyze(fixed.paths,panel,history);
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Int,Nat8,Vec,Record,Text,Func,Opt}=IDL,V=Vec(Int),blob=Vec(Nat8);
const query=(args,result)=>Func(args,[result],['query']);
const service=()=>IDL.Service({checkpoint:Func([],[Record({wire:Text,proof:Opt(blob)})],['query']),
 simulate:query([V],Vec(V)),compare:query([V],Vec(V)),holders:query([],Vec(V)),providers:query([],Vec(V))});
const hash=s=>digest(new TextEncoder().encode(s)),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export const lab='qz4lf-pyaaa-aaaeo-qabrq-cai';
export async function verify(receipt,client){
 const a=client??await agent(),{id,code,proof,wire}=receipt;
 ensure(id===lab,'Unexpected Lab');
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Different Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong certified data');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await hash(wire)===pins.checkpoint&&await hash(JSON.stringify(fixed)+'\n')===pins.seal,'Changed checkpoint');
 for(const [name,input] of Object.entries({panel,history,latest})){
  ensure(await hash(JSON.stringify(input))===fixed[name],'Changed response evidence');
 }
 const lines=wire.trimEnd().split('\n');
 ensure(lines[0]==='SSGI117 '+pins.seal,'Wrong phase');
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
  const values=await api[method](...args);
  const nums=values.map(r=>r.map(Number));
  ensure(same(nums,expected),'Lab calculation mismatch');
  return nums;
 }
 return {meta,receipt,
  holders:async()=>check('holders',[],data.holders),
  providers:async()=>check('providers',[],data.groups.flat()),
  simulate:async x=>{const rows=simulate(fixed.paths,x);return check('simulate',[x.map(BigInt)],rows)},
  compare:async x=>{const rows=sweep(fixed.paths,x);return check('compare',[x.map(BigInt)],rows)}
 };
}
