import {Actor,HttpAgent,StatePaths,Certificate,Cbor,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {ID as rollback} from '../rollback/api.mjs';
import {ID as probes} from '../regression/api.mjs';
import {ID as differential} from '../differential/api.mjs';
import {ID as adaptive} from '../adaptive/api.mjs';
import {ID as stateful} from '../stateful/api.mjs';
import {ID as council} from '../council/api.mjs';
export const sources=[rollback,probes,differential,adaptive,stateful,council];
export const ID='uipse-eiaaa-aaack-qaawq-cai',MODEL='ubmzy-saaaa-aaack-qaaxa-cai',FIT='12f46e2c5c29958eb6f4833f1b7294fc8f70cdea7b08d24e875951834a1b78d4';
export const hashes={[ID]:'d2e59e5b7133121c4cf4e9e37a597840a9ce1af0cc41dc3aec835c2adef482e7',[MODEL]:'e651a1b59a7c277f8ecb898711b91d3b1cf12d8766f30470a37e8969dd267839'};
const {Nat,Nat64,Nat8,Text,Vec,Record,Opt,Func}=IDL,blob=Vec(Nat8),numbers=Vec(Nat);
export const facts=Record({line:Text,start:Nat,target:Nat,passed:Nat,failed:Nat,before:numbers,after:numbers,tests:numbers});
const row=Record({kind:Nat,seq:Nat,opened:Nat64,at:Nat64,linked:Nat64,parent:blob,receipt:blob,id:Nat64,election:Nat64,
  filed:Nat64,deadline:Nat64,seen:Nat64,registry:Nat64,readAt:Nat64,old:Text,next:Text,sourceA:blob,sourceB:blob,
  input:facts,output:numbers,steps:Nat,instructions:Nat64,call:Text});
const page=Record({count:Nat,clock:Nat64,opened:Nat64,finish:Nat64,settle:Nat64,active:Nat64,lastScan:Nat64,scans:Nat,
  gaps:Nat,failedJobs:Nat,skipped:Nat,late:Nat,pending:Nat,lastCheck:Nat64,issues:Vec(Text),model:Text,fit:Text,sources:Vec(Text),items:Vec(row)});
const service=()=>IDL.Service({snapshot:Func([Nat],[page],['query']),identity:Func([],[Text],['query']),assess:Func([facts,numbers],[Opt(Text)],['query'])});
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
export async function connect(){
 const agent=await HttpAgent.create({host:'https://icp-api.io'});
 await Promise.all(Object.entries(hashes).map(async ([id,expected])=>{
   const canisterId=Principal.fromText(id),p=StatePaths.canisterModuleHash(canisterId);
   const {values}=await agent.readState({canisterId},{paths:[p]});
   if(hex(values.get(p))!==expected)throw Error('Deployment has changed. Check the published module hashes.');
 }));
 return Actor.createActor(service,{agent,canisterId:ID});
}
export function statement(x){
 const i=x.input;
 return ['ssgi21.1',FIT,x.kind,x.seq,x.opened,x.at,x.linked,x.parent.join(','),x.id,x.election,
   x.filed,x.deadline,x.seen,x.registry,x.readAt,x.old,x.next,x.sourceA.join(','),x.sourceB.join(','),
   i.start,i.target,i.passed,i.failed,i.before.join(','),i.after.join(','),i.tests.join(','),
   x.output.join(','),x.steps,x.instructions,x.call,i.line].join('|');
}
export async function digest(x){
 return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(statement(x))));
}
const canisterId=Principal.fromText(ID);
// Reuse only verified, byte-identical certificate + statement pairs in this session.
// The scorer still checks deadline, decision and report window at every refresh.
const checked=new Map();
let root;
function leb(bytes){
 if(!bytes?.length||bytes.length>10)throw Error('Bad time');
 let n=0n;
 for(let i=0;i<bytes.length;i++){
   n|=BigInt(bytes[i]&127)<<BigInt(7*i);
   if(bytes[i]<128&&i===bytes.length-1)return n;
   if(bytes[i]<128)break;
 }
 throw Error('Malformed time');
}
// Archived certificates have no freshness requirement. Enforce their issue window separately.
// Ignore the untrusted transport timestamp, headers and query node's claims.
export async function verify(x){
 const raw=x.receipt;
 if(!raw?.length)return 0;
 if(raw.length>8192)throw Error('Unexpected receipt');
 const bytes=Uint8Array.from(raw),issued=Number(x.at);
 const data=new TextEncoder().encode(statement(x));
 const [digest,proof]=await Promise.all([data,bytes].map(v=>crypto.subtle.digest('SHA-256',v)));
 const key=hex(new Uint8Array(digest))+hex(new Uint8Array(proof));
 const cached=checked.get(key);
 if(cached&&cached>=issued&&issued>0&&cached<=Date.now()/1000+60)return cached;
 const envelope=Cbor.decode(bytes);
 if(envelope.status!=='replied')throw Error('No reply');
 const [certificate]=IDL.decode([blob],envelope.reply.arg);
 root??=(await HttpAgent.create({host:'https://icp-api.io'})).rootKey;
 const cert=await Certificate.create({certificate,rootKey:root,principal:{canisterId},disableTimeVerification:true});
 const leaf=lookup(cert.lookup_path(['canister',canisterId.toUint8Array(),'certified_data']));
 if(!leaf||hex(leaf)!==hex(new Uint8Array(digest)))throw Error('Receipt does not match governance record');
 const t=Number(leb(lookup(cert.lookup_path(['time'])))/1000000000n);
 if(!Number.isSafeInteger(t)||!issued||t<issued||t>Date.now()/1000+60)throw Error('Inconsistent certificate time');
 if(checked.size>=12500)checked.delete(checked.keys().next().value);
 checked.set(key,t);
 return t;
}
export async function read(api){
 const {items,...h}=await api.snapshot(0n);
 if(h.fit!==FIT||h.sources.join()!==sources.join()||h.count>1028n||h.model!==MODEL)throw Error('Wrong SSGI reviewer');
 while(items.length<Number(h.count)){
   const part=await api.snapshot(BigInt(items.length));
   if(!part.items.length||Number(part.items[0].seq)!==items.length)throw Error('Missing reviewer journal page');
   items.push(...part.items.slice(0,Number(h.count)-items.length));
 }
 if(items.length!==Number(h.count)||items.some((x,i)=>Number(x.seq)!==i))throw Error('Router journal order mismatch');
 return {h,items};
}
