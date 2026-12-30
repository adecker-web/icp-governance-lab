import {Actor,HttpAgent,StatePaths,Certificate,Cbor,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
export const ID='utkob-6qaaa-aaack-qaaua-cai',LEX='vzfm3-4aaaa-aaack-qaata-cai',TRI='v6ekp-ryaaa-aaack-qaatq-cai',SOURCE='vld3c-qqaaa-aaack-qaaqa-cai';
export const hashes={[ID]:'3278e355370722d0e4fa2d2cd3ff39b7ca31fd15d0a1b5694cd00745f0d2435a',[LEX]:'677b25dc0779410493d438029647106f26ec13d98b48c0f4a00a4976ab758c35',[TRI]:'ce1e6842519c7bbb8173f2e9e7fde92272b5c783c19c2cf7d7446a9ba0f5e449'};
export const FIT='f203419168ae9e1cb9bbb5721ea243d7371c25c3789a75a621bb50b4717dcb0f';
const {Nat,Nat64,Nat8,Int32,Text,Vec,Record,Bool,Opt,Func}=IDL,blob=Vec(Nat8);
const plans=Record({at:Nat64,proposed:Nat64,word:blob,gram:blob,byWord:blob,byGram:blob});
const row=Record({id:Nat64,example:Bool,at:Nat64,old:Text,next:Text,prompt:Text,context:Text,second:Text,fallback:Bool,seen:Nat64,
 plans,checked:Nat64,packet:Text,recorded:Nat64,flags:Nat,control:Nat,receipt:blob});
const page=Record({opened:Nat64,finish:Nat64,clock:Nat64,lastScan:Nat64,scans:Nat,gaps:Nat,missed:Nat,
 count:Nat,waiting:Nat,unstamped:Nat,failedJobs:Nat,active:Nat64,lexical:Text,trigram:Text,fit:Text,source:Text,issues:Vec(Text),items:Vec(row)});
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
 const p=x.plans;
 const fields=[FIT,LEX,TRI,SOURCE,x.example?'example':'trial',x.id,x.at,x.old,x.next,x.prompt,x.context,x.second,x.fallback?'fallback':'release',x.seen,
   p.proposed,p.word.join(),p.gram.join(),p.at,p.byWord.join(),p.byGram.join(),
   x.packet,x.recorded,x.flags,x.control,x.checked];
 return 'ssgi16.1|'+fields.map(String).map(v=>Array.from(v).length+':'+v).join('');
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
 const bytes=Uint8Array.from(raw),issued=Number(x.checked);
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
 if(h.lexical!==LEX||h.trigram!==TRI||h.count>512n||h.source!==SOURCE||h.fit!==FIT)throw Error('Wrong trial');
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
