import {Actor,HttpAgent,StatePaths,Certificate,Cbor,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {ID as rollback} from '../rollback/api.mjs';
import {ID as simulator} from '../simulation/api.mjs';
export const sources=[rollback,simulator];
export const ID='u2jf5-iyaaa-aaack-qaavq-cai',FIT='5872af924061e81f2851cf9fb06ac616ed64305296385645bb070399adc94b62';
export const hashes={[ID]:'4e1f796e5cdd28a032262218563da62ee6dfa0aee3b08a13b63239a8ed05997b'};
const {Nat,Nat64,Nat8,Bool,Text,Vec,Record,Func,Opt}=IDL,blob=Vec(Nat8),numbers=Vec(Nat);
const input=Record({control:Nat,chance:Nat,guard:Bool,choice:Nat,votes:numbers});
const plan=Record({rules:Text,ai:Text,pending:Text,adopt:Text,reject:Text,reason:Text});
const row=Record({id:Nat64,at:Nat64,seq:Nat,opened:Nat64,linked:Nat64,parent:blob,input,plan,
  filed:Nat64,deadline:Nat64,election:Nat64,old:Text,next:Text,sourceIndex:Nat,sourceAt:Nat64,
  start:Nat,target:Nat,instructions:Nat64,receipt:blob});
const page=Record({opened:Nat64,finish:Nat64,clock:Nat64,lastScan:Nat64,lastCheck:Nat64,cursor:Nat,skipped:Nat,
  late:Nat,count:Nat,scans:Nat,failedJobs:Nat,pending:Nat,gaps:Nat,fit:Text,sources:Vec(Text),issues:Vec(Text),items:Vec(row)});
const service=()=>IDL.Service({snapshot:Func([Nat],[page],['query']),
  simulate:Func([input],[Opt(plan)],['query']),replay:Func([],[Vec(Record({id:Nat64,plan}))],['query'])});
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
 const i=x.input,p=x.plan;
 return ['ssgi19.1',FIT,x.seq,x.opened,x.at,x.linked,x.parent.join(','),x.id,x.election,x.filed,x.deadline,
 x.old,x.next,x.sourceIndex,x.sourceAt,x.start,x.target,x.instructions,i.control,i.chance,i.guard,i.choice,i.votes.join(','),
 p.rules,p.ai,p.pending,p.adopt,p.reject,p.reason].join('|');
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
 if(h.fit!==FIT||h.sources.join()!==sources.join()||h.count>1025n)throw Error('Wrong veto observer');
 while(items.length<Number(h.count)){
   const part=await api.snapshot(BigInt(items.length));
   if(!part.items.length||Number(part.items[0].seq)!==items.length)throw Error('Missing veto journal page');
   items.push(...part.items.slice(0,Number(h.count)-items.length));
 }
 if(items.length!==Number(h.count)||items.some((x,i)=>Number(x.seq)!==i))throw Error('Veto journal order mismatch');
 return {h,items};
}
