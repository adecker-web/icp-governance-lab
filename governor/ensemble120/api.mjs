import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {verify as verifyParent} from '../adaptive119/api.mjs';
import prior from '../adaptive119/opening.json' with {type:'json'};
import parent from '../adaptive119/manifest.json' with {type:'json'};
import providers from '../prediction118/providers.json' with {type:'json'};
import history from '../behavior117/history.json' with {type:'json'};
import {day,cutoff} from '../prediction118/model.mjs';
export const lab='qczxa-vaaaa-aaaeo-qabta-cai';
import fixed from './lock.json' with {type:'json'};
import results from './results.json' with {type:'json'};
import design from './design.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import {inputs,train,matrix,errors} from './model.mjs';
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Int,Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,V=Vec(Int),blob=Vec(Nat8);
const query=(args,result)=>Func(args,[result],['query']);
const service=()=>IDL.Service({checkpoint:query([],Record({wire:Text,proof:Opt(blob)})),
 predictions:query([],Vec(V)),backtest:query([],Vec(V)),rationale:query([Nat],Vec(V)),errors:query([Nat,Int],V)});
const hash=s=>digest(new TextEncoder().encode(s)),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export async function replay(){
 await verifyParent(prior);
 ensure(parent.checkpoint===fixed.parent&&same(design,fixed.design),'Different source or weighting rules');
 ensure(await hash(JSON.stringify(fixed)+'\n')===pins.seal,'Changed input manifest');
 const data=train(inputs(history,providers));
 for(const [name,input] of Object.entries({providers,history,results,matched:data.matched,priorReceipt:prior})){
  ensure(await hash(JSON.stringify(input))===fixed[name],'Different forecast evidence');
 }
 ensure(same(data.results,results),'Ensemble results differ');
 const wire='SSGI120 '+pins.seal+'\n'+matrix(data.results).map(r=>r.join(',')+'\n').join('');
 ensure(await hash(wire)===pins.checkpoint,'Local checkpoint differs');
 return wire;
}
export async function verify(receipt,client,expected=lab){
 const a=client??await agent(),{id,code,proof,wire}=receipt;
 ensure(id===lab&&id===expected&&id!==prior.id,'Unexpected Lab');
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Different Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong certified data');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 if(!client)ensure([p.time,m.time].every(t=>t>=cutoff+day&&t<cutoff+7*day),'Opening outside forecast window');
 ensure(wire===await replay(),'Different checkpoint');
 return {seen:p.time,id};
}
export async function live(id=lab){
 ensure(id===lab&&id!==prior.id,'No separate Lab');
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
  predictions:async()=>check('predictions',[],results.forecasts),
  backtest:async()=>check('backtest',[],results.summary),
  rationale:async i=>check('rationale',[BigInt(i)],results.details[i]?[...results.details[i],...results.evidence[i]]:[]),
  errors:async (i,y)=>check('errors',[BigInt(i),BigInt(y)],!results.forecasts[i]||y<0||!Number.isSafeInteger(y)?[]:errors(results.forecasts[i],y))
 };
}
