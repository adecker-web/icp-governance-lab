import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {run,serial,titles,keys} from './run.mjs';
import {collisions,challenge} from './evidence.mjs';
import fixed from './lock.json' with {type:'json'};
import results from './results.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
export const lab='riwv2-xqaaa-aaaeo-qabua-cai';
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Int,Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,V=Vec(Int),blob=Vec(Nat8);
const query=(args,result)=>Func(args,[result],['query']);
const service=()=>IDL.Service({checkpoint:query([],Record({wire:Text,proof:Opt(blob)})),
 reviews:query([Nat],Vec(V)),scores:query([],Vec(V)),calibration:query([],V),example:query([Nat,Nat],V)});
const hash=s=>digest(new TextEncoder().encode(s)),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export async function replay(){
 ensure(await hash(JSON.stringify(fixed)+'\n')===pins.seal,'Different input manifest');
 const data=run();
 const audit={raw:collisions(),normalized:collisions(true),mutations:challenge([...data.results.first,...data.results.second]),repairs:data.repairs};
 for(const [name,input] of Object.entries({titles,keys,...data,audit})){
  ensure(await hash(JSON.stringify(input))===fixed.inputs[name],'Different evidence or reader');
 }
 ensure(same(data.results,results),'Review differs');
 const wire=serial(pins.seal,results);
 ensure(await hash(wire)===pins.checkpoint,'Local checkpoint differs');
 return wire;
}
export async function verify(receipt,client,expected=lab){
 const a=client??await agent(),{id,code,proof,wire}=receipt;
 ensure(id===lab&&id===expected,'Unexpected Lab');
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Different Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong certified data');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 if(!client)ensure([p.time,m.time].every(t=>t>=1798848000&&t<1798934400),'Opening outside January 2 UTC');
 ensure(wire===await replay(),'Different checkpoint');
 return {seen:p.time,id};
}
export async function live(id=lab){
 ensure(id===lab,'No separate Lab');
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1,'Unexpected Lab host');
 const receipt={id,wire:reply.wire,code:pack(code.certificate),proof:pack(reply.proof[0])};
 const meta=await verify(receipt,a,id);
 async function check(method,args,expected){
  const values=await api[method](...args);
  const nums=values.map(r=>Array.isArray(r)?r.map(Number):Number(r));
  ensure(same(nums,expected),'Lab calculation mismatch');
  return nums;
 }
 return {meta,receipt,agent:a,
  reviews:async w=>check('reviews',[BigInt(w)],[results.first,results.second][w]??[]),
  scores:async()=>check('scores',[],results.summary),
  calibration:async()=>check('calibration',[],results.gate),
  example:async (w,i)=>check('example',[BigInt(w),BigInt(i)],[results.first,results.second][w]?.[i]??[])
 };
}
