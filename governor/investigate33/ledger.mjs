import {Actor,HttpAgent,Certificate,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL as I} from '@icp-sdk/core/candid';
import {bytes,hex} from '../economics/format.mjs';
import proof from './proof.json' with {type:'json'};
import sample from './blocks.json' with {type:'json'};
import {trace} from '../ledger32/blocks.mjs';
export {proof,sample};
const id=Principal.fromText('ryjl3-tyaaa-aaaaa-aaaba-cai');
const agent=()=>HttpAgent.create({host:'https://icp-api.io'});
const req=I.Record({start:I.Nat64,length:I.Nat64});
const blocks=I.Vec(I.Vec(I.Nat8));
const archive=I.Func([req],[I.Variant({Ok:blocks,Err:I.Reserved})],['query']);
const archived=I.Record({start:I.Nat64,length:I.Nat64,callback:archive});
const query=I.Func([req],[I.Record({blocks,first_block_index:I.Nat64,archived_blocks:I.Vec(archived)})],['query']);
const ok=(v,why)=>{if(!v)throw Error(why)};
export async function verifyTip(p=proof){
 ok(p.canister===id.toText()&&p.start===41215735&&p.end===41216631,'Unexpected ledger or range');
 const rootKey=(await agent()).rootKey;
 const cert=await Certificate.create({certificate:bytes(p.certificate),rootKey,principal:{canisterId:id},disableTimeVerification:true});
 const leaf=path=>lookup(cert.lookup_path(path));
 ok(hex(leaf(['canister',id.toUint8Array(),'certified_data']))===p.tip,'Incorrect ledger certificate');
 const t=leaf(['time']);let ns=0n;
 for(let i=0;i<t.length;i++)ns|=BigInt(t[i]&127)<<BigInt(i*7);
 const stamp=Number(ns/1000000n);
 ok(stamp>=sample.at(-1)[1]*1000&&stamp<=Date.now()+60000,'Invalid sample time');
 return stamp;
}
// The archive endpoints return unchanged historical encoded blocks. Always
// check the chain against the historical certificate, never a moving tip.
export async function retrieve(){
 const a=await agent(),ledger=Actor.createActor(()=>I.Service({query_encoded_blocks:query}),{agent:a,canisterId:id});
 const start=BigInt(proof.start),length=BigInt(proof.end-proof.start+1);
 const stream=Array(Number(length)).fill(null);
 function add(first,items){
  items.forEach((b,i)=>{
   const pos=Number(first-start)+i;
   ok(pos>=0&&pos<stream.length&&!stream[pos],'Overlapping or unrelated block');
   stream[pos]=b;
  });
 }
 const reply=await ledger.query_encoded_blocks({start,length});
 add(reply.first_block_index,reply.blocks);
 for(const entry of reply.archived_blocks){
  const [archiveId,name]=entry.callback;
  ok(name==='get_encoded_blocks'&&entry.start>=start&&entry.start+entry.length<=start+length,'Unexpected archive');
  const caller=Actor.createActor(()=>I.Service({get_encoded_blocks:archive}),{agent:a,canisterId:archiveId});
  let first=entry.start,end=first+entry.length;
  while(first<end){
   const {Ok}=await caller.get_encoded_blocks({start:first,length:end-first});
   ok(Ok?.length>0&&BigInt(Ok.length)<=end-first,'Incomplete archive response');
   add(first,Ok);first+=BigInt(Ok.length);
  }
 }
 ok(stream.every(Boolean),'Incomplete block interval');return stream;
}
export async function verifyLedger(load=retrieve){
 const stamp=await verifyTip(),encoded=await load();
 const result=await trace(encoded,proof.start,proof.tip);
 ok(JSON.stringify(result)===JSON.stringify(sample),'Normalized ledger mismatch');
 return {count:result.length,stamp};
}
