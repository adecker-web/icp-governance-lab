import {Actor,HttpAgent,StatePaths,Certificate,Cbor,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
export const ID='vfbwk-laaaa-aaack-qaara-cai',MODEL='vcaq6-gyaaa-aaack-qaarq-cai',SOURCE='vld3c-qqaaa-aaack-qaaqa-cai';
export const hashes={[ID]:'a3812c474a11ed32f1d802e0771f6fc5d8ba24be4b21a0b33568f99e63625cf9',[MODEL]:'e959cbd9fa2facef1a6af1b96677fc353cf36b95731583dd365a3d8ceac889a9'};
export const FIT='852f0a89de1275a30c62a54254d6c5c67fc9fb1a69e3a8999b127400ed5729d5';
const {Nat,Nat64,Nat8,Int32,Text,Vec,Record,Bool,Opt,Func}=IDL,blob=Vec(Nat8);
const score=Record({at:Nat64,risk:Nat8,check:Nat8,stance:Nat8,margin:Nat8,tokens:Nat8,steps:Nat8,instructions:Nat64});
const row=Record({id:Nat64,example:Bool,at:Nat64,old:Text,next:Text,prompt:Text,context:Text,second:Text,fallback:Bool,other:score,seen:Nat64,
 score,packet:Text,recorded:Nat64,flags:Nat,control:Nat,receipt:blob});
const page=Record({opened:Nat64,finish:Nat64,clock:Nat64,lastScan:Nat64,scans:Nat,gaps:Nat,missed:Nat,
 count:Nat,waiting:Nat,unstamped:Nat,failedJobs:Nat,active:Nat64,model:Text,fit:Text,source:Text,issues:Vec(Text),items:Vec(row)});
const service=()=>IDL.Service({snapshot:Func([Nat64],[page],['query']),
 forecasts:Func([],[Vec(Record({id:Nat64,election:Nat64,prior:Nat,chance:Nat}))],['query'])});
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
 const s=x.score,b=x.other;
 const fields=[FIT,MODEL,SOURCE,x.example?'example':'trial',x.id,x.at,x.old,x.next,x.prompt,x.context,x.second,x.fallback?'fallback':'release',x.seen,
   s.at,s.risk,s.check,s.stance,s.margin,s.tokens,s.steps,s.instructions,
   b.at,b.risk,b.check,b.stance,b.margin,b.tokens,b.steps,b.instructions,x.packet,x.recorded,x.flags,x.control];
 return 'ssgi14.1|'+fields.map(String).map(v=>Array.from(v).length+':'+v).join('');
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
 const bytes=Uint8Array.from(raw),issued=Number(x.recorded);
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
 if(h.model!==MODEL||h.count>512n||h.source!==SOURCE||h.fit!==FIT)throw Error('Wrong trial');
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
