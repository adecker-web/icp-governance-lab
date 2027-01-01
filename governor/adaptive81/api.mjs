import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {serialize,forecast,plan} from './model.mjs';
import pins from './manifest.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import counts from './model.json' with {type:'json'};
import settings from '../forward79/model.json' with {type:'json'};
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8),V=Vec(Nat);
const service=()=>IDL.Service({snapshot:Func([],[Record({wire:Text,proof:Opt(blob)})],['query']),
 review:Func([Vec(Vec(V))],[Vec(Vec(V))],['query']),forecast:Func([Vec(V)],[Vec(V)],['query'])});
const hash=s=>digest(new TextEncoder().encode(s)),model=serialize(pins.tag,counts);
function csv(s){
 if(s==='')return [];
 const a=s.split(',').map(Number);
 ensure(a.every(x=>Number.isSafeInteger(x)&&x>=0)&&a.join(',')===s,'Malformed values');return a;
}
export function parse(wire,time){
 ensure(wire.startsWith(model)&&wire.endsWith('\n')&&wire.length<250000,'Unexpected model or incomplete data');
 const [top,...lines]=wire.slice(model.length,-1).split('\n');
 const [raw,probes,...extra]=top.split('|'),meta=csv(raw);
 ensure(!extra.length&&meta.length===11&&lines.length<=6,'Malformed snapshot');
 const [opened,last,scans,failures,total,eligible,skipped,limited,rechecks,revised,ok]=meta;
 ensure(opened>0&&opened<=last&&last<=time+3&&eligible<=total&&total<=40&&lines.length+skipped===eligible&&limited<2&&ok<2&&revised<=rechecks,'Invalid counts');
 const seen=new Set(),checks=csv(probes);ensure(!checks.length||checks.length===3);
 const rows=lines.map(s=>{
  const parts=s.split('|');ensure(parts.length===10);
  const [head,key,ids,...vectors]=parts,info=csv(head),[id,k,filed,checked,deadline]=info;
  ensure(info.length===5&&id>0&&!seen.has(id)&&k<=3&&filed>0&&filed<=checked&&checked<=last&&checked<deadline);
  seen.add(id);
  const dict=ids.split(','),packet=vectors.slice(0,4).map(csv),out=vectors.slice(4).map(csv);
  ensure(/^[a-z0-9-]{1,64}$/.test(key)&&dict.length<=320&&new Set(dict).size===dict.length);
  for(const a of dict)ensure(k===3?Principal.fromText(a).toText()===a:/^[a-f0-9]{40}$/.test(a));
  ensure(packet[0].length===6&&JSON.stringify(plan(packet))===JSON.stringify(out),'Plan disagreement');
  const stale=time>=deadline||time-checked+packet[0][2]>120;
  return {id,k,key,dict,packet,out,checked,deadline,stale};
 });
 return {opened,last,scans,failures,total,eligible,skipped,limited,rechecks,revised,rows,checks,
   healthy:ok===1&&time-last<=180&&time<settings.close,seen:time};
}
export async function verify(receipt,client){
 const a=client??await agent();
 const {id,code,proof,wire}=receipt;
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Wrong Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong live snapshot');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await hash(JSON.stringify([training,counts,settings.close]))===pins.tag&&await hash(model)===pins.checkpoint,'Training mismatch');
 return parse(wire,p.time);
}
export async function live(id){
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.snapshot(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1,'Unexpected Lab host');
 const receipt={id,wire:reply.wire,code:pack(code.certificate),proof:pack(reply.proof[0])},meta=await verify(receipt,a);
 const vector=x=>x.map(BigInt),bundle=b=>b.map(vector);
 async function check(method,rows){
  const sim=method==='review';
  ensure(rows.length>0&&rows.length<=(sim?48:128),'Invalid size');
  const response=await api[method](rows.map(sim?bundle:vector));
  const actual=response.map(r=>sim?r.map(x=>x.map(Number)):r.map(Number));
  const expected=rows.map(x=>sim?plan(x):forecast(counts,x));
  ensure(JSON.stringify(actual)===JSON.stringify(expected),'Different '+method+' result');
  return actual;
 }
 return {receipt,meta,review:b=>check('review',b),forecast:x=>check('forecast',x)};
}
