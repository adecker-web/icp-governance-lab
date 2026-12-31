import {Actor,Certificate,Cbor,HttpAgent,StatePaths,lookupResultToBuffer as bytes} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {unpack} from '../scope57/inference.mjs';
import {ensure,examine,parse} from './kernel.mjs';
import spec from './model.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
export const id='5cbce-vqaaa-aaaeo-qaaya-cai';
const lab='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const canisterId=Principal.fromText(id);
const agentForLab=()=>HttpAgent.create({host:'https://icp-api.io'});
const {Nat,Nat8,Text,Opt,Vec,Func,Record}=IDL,blob=Vec(Nat8);
const snapshot=Record({wire:Text,proof:Opt(blob),clock:Nat,scans:Vec(Nat),last:Vec(Nat),gaps:Vec(Nat),
 errors:Vec(Text),heads:Vec(Text),stamps:Vec(Record({count:Nat,envelope:blob})),proofIssue:Text,pending:Nat});
const schema=()=>IDL.Service({
 snapshot:Func([],[snapshot],['query']),examine:Func([Vec(Nat),Vec(Nat)],[Vec(Nat)],['query'])
});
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
 ensure(receipt.id===id&&Array.isArray(receipt.stamps)&&receipt.stamps.length<=480,'wrong observer');
 const {rows,lines,issued}=parse(receipt.wire,manifest.model);
 const rootKey=(agent??await agentForLab()).rootKey;
 const check=(s,archive=false)=>{
  ensure(typeof s==='string'&&s.length<32768,'bad proof length');
  return Certificate.create({certificate:unpack(s),principal:{canisterId},rootKey,disableTimeVerification:archive||!agent});
 };
 const [m,p]=await Promise.all([check(receipt.module),check(receipt.proof)]);
 // Old module pins are valid only for archived envelopes. Live reads require the upgrade.
 ensure(leaf(m,'module_hash')===manifest.wasm||(!agent&&leaf(m,'module_hash')==='d5d71b8982cc8b527af95910298bbf2f32a43f08a07a56e21e4da41e3299aee3'),'unexpected module');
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
 const status={clock:Number(body.clock),last:body.last.map(Number),scans:body.scans.map(Number),gaps:body.gaps.map(Number),
  errors:body.errors,heads:body.heads,pending:Number(body.pending),proofIssue:body.proofIssue};
 const checked=await verify(receipt,{agent,earlier});
 ensure(Math.abs(checked.seen-status.clock)<=90,'stale snapshot');
 async function audit(a,b){
  const local=examine(a,b);
  const remote=await api.examine(a.map(BigInt),b.map(BigInt));
  ensure(remote.join(',')===local.join(','),'live calculation mismatch');
 }
 if(checked.rows.length)await audit(spec.caps,checked.rows.at(-1).caps);
 return {...checked,status,audit};
}
