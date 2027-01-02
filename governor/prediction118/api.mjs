import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import fixed from './lock.json' with {type:'json'};
import providers from './providers.json' with {type:'json'};
import history from '../behavior117/history.json' with {type:'json'};
import results from './results.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import {analyze,inputs,matrix,assess,plan,day} from './model.mjs';
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Int,Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,V=Vec(Int),blob=Vec(Nat8);
const query=(args,result)=>Func(args,[result],['query']);
const service=()=>IDL.Service({checkpoint:query([],Record({wire:Text,proof:Opt(blob)})),
 predictions:query([],Vec(V)),backtest:query([],Vec(V)),matches:query([Nat],Vec(V)),errors:query([Nat,Int],V)});
const hash=s=>digest(new TextEncoder().encode(s)),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export const lab='qm32i-oqaaa-aaaeo-qabsa-cai';
export async function verify(receipt,client){
 const a=client??await agent(),{id,code,proof,wire}=receipt;
 ensure(id===lab,'Unexpected Lab');
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Different Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong certified data');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 if(!client)ensure([p.time,m.time].every(t=>t>=plan.cutoff+day&&t<plan.cutoff+7*day),'Opening outside forecast window');
 ensure(await hash(wire)===pins.checkpoint&&await hash(JSON.stringify(fixed)+'\n')===pins.seal,'Changed checkpoint');
 for(const [name,input] of Object.entries({providers,history,results})){
  ensure(await hash(JSON.stringify(input))===fixed[name],'Changed forecast evidence');
 }
 ensure(same(plan,fixed.plan),'Protocol differs');
 const data=analyze(inputs(history,providers));
 ensure(same(data,results),'Different forecast calculations');
 ensure(wire==='SSGI118 '+pins.seal+'\n'+matrix(data).map(r=>r.join(',')+'\n').join(''),'Different checkpoint');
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
  const nums=values.map(r=>Array.isArray(r)?r.map(Number):Number(r));
  ensure(same(nums,expected),'Lab calculation mismatch');
  return nums;
 }
 return {meta,receipt,agent:a,
  predictions:async()=>check('predictions',[],results.forecasts),
  backtest:async()=>check('backtest',[],results.summary),
  matches:async i=>check('matches',[BigInt(i)],results.neighbors[i]??[]),
  errors:async (i,y)=>check('errors',[BigInt(i),BigInt(y)],!results.forecasts[i]||y<0?[]:assess(results.forecasts[i].slice(5,10),y))
 };
}
