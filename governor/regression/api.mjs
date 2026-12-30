import {Actor,HttpAgent,StatePaths,Certificate,Cbor,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
export const ID='qqzht-waaaa-aaack-qaapa-cai',MODEL='qxybh-3yaaa-aaack-qaapq-cai',SOURCE='q63k3-nqaaa-aaack-qaaoa-cai';
export const hashes={[ID]:'c31c4b0adc09c6d6fc7a0860d311facbea6498fbc49580690fe6953a47a92d7c',[MODEL]:'5974e25a42da3955102eaa6da1bd8f7a708ec07ceaa9416a43ae6e48befa738b'};
export const FIT='5e0c7490beb2653368deb5571638ccf4e9fa4e7cc659c2b29ef1528fb0aeb743';
const {Nat,Nat64,Nat8,Int32,Text,Vec,Record,Bool,Opt,Func}=IDL,blob=Vec(Nat8);
const pair=Record({old:Text,next:Text,bp:Nat});
const state=Record({pair,version:Nat64,changed:Nat64,read:Nat64});
const score=Record({at:Nat64,risk:Nat8,check:Nat8,stance:Nat8,margin:Nat8,tokens:Nat8,steps:Nat8,instructions:Nat64});
const limit=Record({digest:blob,caps:Vec(Nat),at:Nat64});
const row=Record({id:Nat64,example:Bool,filed:Nat64,deadline:Nat64,requested:pair,seen:Nat64,
 previous:limit,candidate:limit,prompt:Text,context:Text,base:Nat,rules:Nat,prior:Nat,issued:Nat64,
 score,tests:blob,chance:Nat,action:Text,receipt:blob,forced:Bool,ref:Nat64});
const page=Record({opened:Nat64,finish:Nat64,clock:Nat64,lastScan:Nat64,scans:Nat,gaps:Nat,missed:Nat,
 count:Nat,waiting:Nat,unstamped:Nat,failedJobs:Nat,backlog:Bool,active:Nat64,model:Text,fit:Text,source:Text,
 issues:Vec(Text),items:Vec(row)});
const service=()=>IDL.Service({snapshot:Func([Nat64],[page],['query'])});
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
export const limits=x=>[x.at,x.caps.join(','),x.digest.join(',')].join(':');
export function statement(x){
 const s=x.score;
 const fields=[FIT,MODEL,SOURCE,x.example?'example':'trial',x.id,x.filed,x.deadline,x.seen,
   x.requested.old,x.requested.next,x.requested.bp,limits(x.previous),limits(x.candidate),x.prompt,x.context,
   x.base,x.rules,x.prior,x.issued,x.chance,x.action,s.at,s.risk,s.check,s.stance,
   s.margin,s.tokens,s.steps,s.instructions,x.tests.join(','),x.forced?1:0,x.ref];
 return 'ssgi12.1|'+fields.map(String).map(v=>Array.from(v).length+':'+v).join('');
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
 const bytes=Uint8Array.from(raw),issued=Number(x.score.at);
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
 if(!leaf||hex(leaf)!==hex(new Uint8Array(digest)))throw Error('Receipt does not match forecast');
 const t=Number(leb(lookup(cert.lookup_path(['time'])))/1000000000n);
 if(!Number.isSafeInteger(t)||!issued||t<issued||t>Date.now()/1000+60)throw Error('Inconsistent certificate time');
 if(checked.size>=12500)checked.delete(checked.keys().next().value);
 checked.set(key,t);
 return t;
}
export async function read(api){
 const {items,...h}=await api.snapshot(0n);
 if(h.model!==MODEL||h.count>1024n||h.source!==SOURCE||h.fit!==FIT)throw Error('Wrong trial');
 while(items.length<Number(h.count)){
   const id=items.at(-1)?.id;
   if(!id)throw Error('Page missing');
   const next=await api.snapshot(id);
   if(!next.items.length||next.items[0].id>=id)throw Error('Invalid page');
   items.push(...next.items);
 }
 if(items.length!==Number(h.count)||new Set(items.map(x=>x.id)).size!==items.length)throw Error('Duplicate records');
 return {h,items};
}
