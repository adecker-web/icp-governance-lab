import {Actor,StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {fit,review,serialize} from './head.mjs';
import {replay} from './effect.mjs';
import training from './training.json' with {type:'json'};
import input from '../replan83/features.json' with {type:'json'};
import lock from './lock.json' with {type:'json'};
import mature from './mature.json' with {type:'json'};
import base from '../adaptive81/training.json' with {type:'json'};
import reader from '../adaptive81/manifest.json' with {type:'json'};
import settings from '../forward79/model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt}=IDL,blob=Vec(Nat8),V=Vec(Nat),P=Vec(V);
const service=()=>IDL.Service({checkpoint:Func([],[Record({wire:Text,proof:Opt(blob)})],['query']),
 review:Func([Vec(P)],[Vec(P)],['query']),effects:Func([Vec(P)],[Vec(P)],['query']),predict:Func([V],[Vec(P)],['query'])});
const hash=s=>digest(new TextEncoder().encode(s)),state=serialize(pins.tag,lock.model.concat(mature.model));
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
function csv(s){
 const a=s.split(',').map(Number);
 ensure(a.every(v=>Number.isSafeInteger(v)&&v>=0)&&a.join(',')===s,'Bad integers');return a;
}
export function parse(wire,seen){
 ensure(wire.startsWith(state)&&wire.endsWith('\n')&&wire.length<500000,'Incorrect training checkpoint');
 const [first,...records]=wire.slice(state.length,-1).split('\n'),stats=csv(first);
 const [opened,last,scans,failures,skipped,size,close]=stats;
 ensure(stats.length===7&&opened>0&&opened<=seen+3&&last<=seen+3&&(!last||last>=opened)&&size<=256&&
   size===records.length&&close===settings.close,'Invalid ledger counts');
 const ids=new Set();
 const rows=records.map(line=>{
  const cols=line.split('|').map(csv);
  const [info,flags,s,f,t,...a]=cols,[id,filed,checked,issue,deadline,k]=info;
  ensure(cols.length===10&&info.length===6&&!ids.has(id)&&id>0&&filed>0&&filed<=checked&&checked<=issue&&issue<deadline&&
   issue>=opened&&issue<=seen+3&&issue<close&&issue-checked<=120&&k<4,'Invalid entry');
  ids.add(id);
  const packet=[flags,s,f,t];
  ensure(same(a,review(mature.model,packet))&&a[0][2]>0&&flags[2]>=issue-checked,'Forecast mismatch');
  return {id,issue,deadline,k,packet,a};
 });
 return {opened,last,scans,failures,skipped,rows,seen,close,healthy:last>0&&seen-last<=240&&seen<close&&size<256};
}
export async function verify(receipt,client){
 const a=client??await agent(),{id,code,proof,wire}=receipt;
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 ensure(hex(leaf(m.cert,m.canisterId,'module_hash'))===pins.wasm,'Wrong Lab program');
 ensure(hex(leaf(p.cert,p.canisterId,'certified_data'))===await hash(wire),'Wrong certified snapshot');
 ensure(Math.abs(m.time-p.time)<150,'Different observation times');
 ensure(await hash(JSON.stringify([training,input,lock,mature,base,reader.tag,settings.close]))===pins.tag&&
  await hash(state)===pins.checkpoint&&same(fit(training.rows.map(r=>r.slice(1)),input.features),lock.model)&&
  same(fit(mature.rows.map(r=>r.slice(1)),input.features),mature.model),'Training mismatch');
 return parse(wire,p.time);
}
export async function live(id){
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [reply,code,net]=await Promise.all([api.checkpoint(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===subnet&&reply.proof.length===1,'Unexpected Lab host');
 const receipt={id,wire:reply.wire,code:pack(code.certificate),proof:pack(reply.proof[0])};
 const meta=await verify(receipt,a);
 const packRow=r=>r.map(v=>v.map(BigInt));
 async function check(method,rows){
  const tokens=method==='predict';
  ensure(rows.length>0&&rows.length<=(tokens?48:method==='effects'?24:32),'Batch too large');
  const response=await api[method](tokens?rows.map(BigInt):rows.map(packRow));
  const actual=response.map(p=>p.map(v=>v.map(Number)));
  const expected=rows.map(x=>tokens?lock.model[x]??[]:method==='effects'?replay(x):review(mature.model,x));
  ensure(same(actual,expected),'Lab disagrees on '+method);
  return actual;
 }
 return {receipt,meta,predict:rows=>check('predict',rows),review:rows=>check('review',rows),effects:rows=>check('effects',rows)};
}
