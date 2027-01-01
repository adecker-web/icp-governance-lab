import {Actor,StatePaths,Cbor} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {hex} from '../economics/format.mjs';
import {agent,pack,verifyState,leaf} from '../challenge69/control.mjs';
import {check,replay,grade} from './ledger.mjs';
import pins from './manifest.json' with {type:'json'};
const subnet='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const {Nat,Nat8,Vec,Record,Text,Func,Opt,Tuple}=IDL,blob=Vec(Nat8);
const service=()=>IDL.Service({
 snapshot:Func([],[Record({wire:Text,proof:Opt(blob),last:Nat,scans:Nat,clock:Nat,high:Nat,note:Text,stored:Nat,missed:Nat,probe:Text})],['query']),
 stamps:Func([Nat],[Vec(Tuple(Nat,blob))],['query'])
});
const field=(x,k)=>hex(leaf(x.cert,x.canisterId,k));
export async function verify(receipt,previous=null,client=null){
 const {id,wire,code,proof,archive}=receipt;
 if(previous)check(previous.id===id&&wire.startsWith(previous.wire),'Ledger rollback or wrong observer');
 const a=client??await agent();
 const [m,p]=await Promise.all([code,proof].map(c=>verifyState(a,id,c,!client)));
 check(field(m,'module_hash')===pins.wasm,'Wrong Lab module');
 check(Math.abs(m.time-p.time)<=150,'Different observation times');
 const state=await replay(wire,p.time);
 check(field(p,'certified_data')===state.root,'Invalid ledger certificate');
 const receipts=[{size:wire.length,time:p.time}];
 // An invalid cached proof cannot make an entry scoreable. Validate every prefix anew.
 check(Array.isArray(archive)&&archive.length<=state.rows.length+1);
 let invalid=0;
 for(const item of archive){
  try{
   const {size,certificate}=item,r=state.roots.get(size);
   const v=await verifyState(a,id,certificate,true);
   check(r&&field(v,'certified_data')===r.root&&v.time>=r.time&&v.time<=p.time);
   receipts.push({size,time:v.time});
  }catch{invalid++}
 }
 return {...grade(state,receipts),invalid,receipt};
}
export async function live(id,previous=null){
 const a=await agent(),canisterId=Principal.fromText(id),api=Actor.createActor(service,{agent:a,canisterId});
 const [body,code,net]=await Promise.all([api.snapshot(),
  a.readState({canisterId},{paths:[StatePaths.time,StatePaths.canisterModuleHash(canisterId)]}),
  a.getSubnetIdFromCanister(canisterId)]);
 check(net.toText()===subnet&&body.proof.length===1&&body.stored<=10000n,'Unexpected Lab');
 const {wire,note,probe}=body,archive=[];
 for(let pos=0;pos<Number(body.stored);pos+=64){
  const page=await api.stamps(BigInt(pos));
  check(page.length>0&&page.length<=64);
  for(const [len,raw] of page.slice(0,Number(body.stored)-pos)){
   const size=Number(len);
   try{
    const res=Cbor.decode(raw);check(res.status==='replied');
    const [b]=IDL.decode([blob],res.reply.arg);
    archive.push({size,certificate:pack(b)});
   }catch{archive.push({size,certificate:''})}
  }
 }
 const receipt={id,wire,proof:pack(body.proof[0]),code:pack(code.certificate),archive};
 const result=await verify(receipt,previous,a);
 // Poll counters are live query metadata, not signed ledger history.
 const meta=Object.fromEntries(['scans','clock','last','high','missed'].map(k=>[k,Number(body[k])]));
 return {...result,meta:{...meta,note,probe}};
}
