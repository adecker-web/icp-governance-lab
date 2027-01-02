import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import fixed from './records.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import {summary,matrix,fees,price} from './model.mjs';
const data=summary(fixed);
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,V=Vec(Nat),blob=Vec(Nat8);
const query=args=>Func(args,[V],['query']);
const service=()=>IDL.Service({checkpoint:Func([],[Record({wire:Text,proof:Opt(blob)})],['query']),
 fee:query([Nat,Nat]),price:query([Nat,Nat,Nat]),month:query([Nat])});
const hash=s=>digest(new TextEncoder().encode(s)),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export const lab='qx6gn-uiaaa-aaaeo-qabqq-cai';
export async function verify(receipt,client){
 const a=client??await agent(),{id,code,proof,wire}=receipt;
 ensure(id===lab,'Unexpected Lab');
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Different Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong certified data');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await hash(wire)===pins.checkpoint&&await hash(JSON.stringify(fixed)+'\n')===pins.seal,'Changed checkpoint');
 const lines=wire.trimEnd().split('\n');
 ensure(lines[0]==='SSGI115 '+pins.seal,'Wrong phase');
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
  const values=(await api[method](...args.map(BigInt))).map(Number);
  ensure(same(values,expected),'Calculation disagrees with Lab');
  return values;
 }
 return {meta,receipt,
  fee:async(...v)=>check('fee',v,fees(data.fields[0],...v)),
  price:async(...v)=>check('price',v,price(data.inputs,...v)),
  month:async m=>{
   ensure(Number.isInteger(m)&&m>=4&&m<=12,'Unsupported period');
   return check('month',[m],data.test[m-4]);
  }
 };
}
