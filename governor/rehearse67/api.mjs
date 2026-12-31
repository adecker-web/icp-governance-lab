import {Actor,Certificate,Cbor,HttpAgent,StatePaths,lookupResultToBuffer as bytes} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {unpack} from '../scope57/inference.mjs';
import {ensure,assess,recover,decode} from './kernel.mjs';
import spec from './model.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
export const id='5faeq-yiaaa-aaaeo-qaayq-cai';
const lab='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const canisterId=Principal.fromText(id);
const agentForLab=()=>HttpAgent.create({host:'https://icp-api.io'});
const {Nat,Nat8,Text,Opt,Vec,Func,Record}=IDL,blob=Vec(Nat8);
const snapshot=Record({wire:Text,proof:Opt(blob),clock:Nat,scans:Nat,last:Nat,issue:Text,
 stamps:Vec(Record({count:Nat,envelope:blob})),pending:Nat});
const schema=()=>IDL.Service({
 snapshot:Func([],[snapshot],['query']),assess:Func([Vec(Nat)],[Vec(Nat)],['query']),
 recover:Func([Nat,Nat,Nat,Nat],[Vec(Nat)],['query'])
});
export function parse(wire,tag){
 ensure(typeof wire==='string'&&wire.length<60000&&wire.endsWith('\n'),'Invalid runtime journal');
 const lines=wire.slice(0,-1).split('\n'),issued=Number(lines[0].split(' ')[2]);
 ensure(lines[0]==='SSGI67 '+tag+' '+issued&&Number.isSafeInteger(issued)&&issued>=1798753000&&issued<spec.launch);
 ensure(lines.length>=4&&lines.length<=193);
 const seen=new Set();
 let previous=issued;
 const rows=lines.slice(1).map((line,i)=>{
  const [first,...parts]=line.split(' '),time=Number(first),raw=parts.join(' ');
  ensure(Number.isSafeInteger(time)&&String(time)===first&&time>=previous&&time<=spec.finish+3900);
  if(i<spec.opening.length)ensure(raw===spec.opening[i]&&time===issued,'Opening changed');
  const r=decode(raw);
  ensure(!seen.has(r.next),'Duplicate target');seen.add(r.next);
  previous=time;
  return {index:i+1,time,...r};
 });
 return {issued,lines,rows};
}
function time(cert){
 const data=bytes(cert.lookup_path(['time']));
 ensure(data?.length&&data.length<=10,'missing certificate time');
 let n=0n;
 for(const [i,b] of data.entries()){
  n|=BigInt(b&127)<<BigInt(i*7);
  if(b<128&&i+1===data.length)return Number(n/1000000000n);
 }
 throw Error('Invalid certificate time');
}
const pack=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const certCache=new Map();
const leaf=(c,k)=>hex(bytes(c.lookup_path(['canister',canisterId.toUint8Array(),k])));
const rootOf=wire=>digest(new TextEncoder().encode(wire));
export async function verify(receipt,{agent,earlier}={}){
 ensure(receipt.id===id&&Array.isArray(receipt.stamps)&&receipt.stamps.length<=192,'wrong observer');
 const {rows,lines,issued}=parse(receipt.wire,manifest.model);
 const rootKey=(agent??await agentForLab()).rootKey;
 const check=(s,archive=false)=>{
  ensure(typeof s==='string'&&s.length<32768,'bad proof length');
  return Certificate.create({certificate:unpack(s),principal:{canisterId},rootKey,disableTimeVerification:archive||!agent});
 };
 const [m,p]=await Promise.all([check(receipt.module),check(receipt.proof)]);
 // Old module pins are valid only for archived envelopes. Live reads require the upgrade.
 ensure(leaf(m,'module_hash')===manifest.wasm||(!agent&&leaf(m,'module_hash')==='7c5c49cf3d59848e74200908dbd8e0eb1fada6c539e7b0d751df6d39bc1b4a7f'),'unexpected module');
 ensure(leaf(p,'certified_data')===await rootOf(receipt.wire),'incorrect certified journal');
 const seen=time(p),moduleTime=time(m);
 ensure(Math.abs(seen-moduleTime)<=180&&Math.min(seen,moduleTime)>=issued&&seen>=(rows.at(-1)?.time??issued),'invalid time');
 if(earlier){
  ensure(receipt.wire.startsWith(earlier.wire)&&receipt.stamps.length>=earlier.stamps.length,'journal regression');
  for(const [i,s] of earlier.stamps.entries())ensure(s.count===receipt.stamps[i].count&&s.envelope===receipt.stamps[i].envelope,'changed receipt');
 }
 let prior=0,at=issued;
 for(const s of receipt.stamps){
  ensure(Number.isInteger(s.count)&&prior<s.count&&s.count<=rows.length&&s.envelope.length<=12000,'out of order');
  const root=await rootOf(lines.slice(0,s.count+1).join('\n')+'\n');
  let when=certCache.get(root+s.envelope);
  if(!when){
   const reply=Cbor.decode(unpack(s.envelope));
   ensure(reply.status==='replied','unavailable receipt');
   const [raw]=IDL.decode([blob],reply.reply.arg);
   const c=await check(pack(raw),true);
   ensure(leaf(c,'certified_data')===root,'prefix does not match');
   when=time(c);
   if(certCache.size>512)certCache.clear();
   certCache.set(root+s.envelope,when);
  }
  ensure(when>=rows[s.count-1].time&&when>=at&&when<=seen,'receipt time mismatch');
  for(let i=prior;i<s.count;i++)rows[i].certified=when;
  prior=s.count;at=when;
 }
 // The latest live certificate authenticates the current wire. Timing matches
 // use only archived prefixes so a later refresh cannot move the original stamp.
 return {issued,seen,moduleTime,rows,receipt};
}
export async function live(earlier){
 const agent=await agentForLab(),api=Actor.createActor(schema,{agent,canisterId});
 const [body,code,net]=await Promise.all([
  api.snapshot(),agent.readState({canisterId},{paths:[StatePaths.canisterModuleHash(canisterId),StatePaths.time]}),
  agent.getSubnetIdFromCanister(canisterId)
 ]);
 ensure(net.toText()===lab&&body.proof.length===1,'wrong Training Lab');
 const receipt={id,wire:body.wire,proof:pack(body.proof[0]),module:pack(code.certificate),
  stamps:body.stamps.map(s=>({count:Number(s.count),envelope:pack(s.envelope)}))};
 const status={clock:Number(body.clock),last:Number(body.last),scans:Number(body.scans),
  issue:body.issue,pending:Number(body.pending)};
 const checked=await verify(receipt,{agent,earlier});
 ensure(Math.abs(checked.seen-status.clock)<=90,'stale snapshot');
 async function audit(facts){
  const local=assess(facts),remote=await api.assess(facts.map(BigInt));
  ensure(remote.join(',')===local.join(','),'Live assessment mismatch');
 }
 async function simulate(...v){
  const local=recover(...v),remote=await api.recover(...v.map(BigInt));
  ensure(remote.join(',')===local.join(','),'Live recovery mismatch');
  return local;
 }
 await Promise.all([audit(checked.rows.at(-1).facts),simulate(128,190,62,0)]);
 return {...checked,status,audit,simulate};
}
