import {Actor,HttpAgent,StatePaths,Certificate,Cbor,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {ID as veto} from '../veto/api.mjs';
import {ID as simulator} from '../simulation/api.mjs';
import {ID as probes} from '../regression/api.mjs';
import {ID as differential} from '../differential/api.mjs';
import {ID as adaptive} from '../adaptive/api.mjs';
import {ID as stateful} from '../stateful/api.mjs';
import {ID as council} from '../council/api.mjs';
export const sources=[veto,simulator,probes,differential,adaptive,stateful,council];
export const ID='upouq-jqaaa-aaack-qaawa-cai',FIT='f8944d9857762bcee4dafaacae4e1642f53ae4465b1e73b80433ea34322372f6';
export const hashes={[ID]:'8d2482717ce25cec7201b9bcc4c0c16776039b5de3dee5b6c2d2c518e091a765'};
const {Nat,Nat64,Nat8,Bool,Text,Vec,Record,Func,Opt}=IDL,blob=Vec(Nat8),numbers=Vec(Nat);
const input=Record({start:Nat,target:Nat,control:Nat,guard:Bool,risks:numbers,tests:numbers});
const seat=Record({model:Nat,family:Nat,owner:Nat,operator:Nat,host:Nat,yes:Bool});
const result={approvals:Nat,families:Nat,support:Nat,independent:Bool,reason:Text,call:Text,strict:Text};
const plan=Record({...result,members:numbers,votes:Vec(Bool)});
const row=Record({id:Nat64,at:Nat64,seq:Nat,opened:Nat64,linked:Nat64,parent:blob,input,plan,
  filed:Nat64,deadline:Nat64,election:Nat64,old:Text,next:Text,sourceIndex:Nat,sourceAt:Nat64,
  kind:Nat,registry:Nat64,seed:blob,seals:Vec(blob),commit:Nat,decision:Nat64,instructions:Nat64,receipt:blob});
const page=Record({opened:Nat64,finish:Nat64,clock:Nat64,lastScan:Nat64,lastCheck:Nat64,cursor:Nat,skipped:Nat,
  settle:Nat64,hidden:Nat,late:Nat,count:Nat,scans:Nat,failedJobs:Nat,pending:Nat,gaps:Nat,fit:Text,sources:Vec(Text),issues:Vec(Text),items:Vec(row)});
const service=()=>IDL.Service({snapshot:Func([Nat],[page],['query']),
  assess:Func([Vec(seat),Nat,Bool],[Opt(Record(result))],['query']),
  simulate:Func([input,Nat],[Opt(plan)],['query']),replay:Func([],[Vec(Record({id:Nat64,plan}))],['query'])});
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
export function action(x){
 const i=x.input;
 return ['ssgi20.1',FIT,'increase',x.id,x.election,x.filed,x.deadline,x.old,x.next,x.registry,x.sourceIndex,x.sourceAt,
  i.start,i.target,i.control,i.guard,i.risks.join(','),i.tests.join(',')].join('|');
}
export async function seal(x,seed,p){
 const prefix=action(x)+'|'+seed.join(',')+'|';
 return Promise.all(p.members.map(async (m,i)=>{
   const text=prefix+[i,m,p.votes[i]].join('|');
   return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)));
 }));
}
export function statement(x){
 const p=x.plan;
 return [action(x),x.seq,x.kind,x.opened,x.at,x.linked,x.parent.join(','),x.instructions,
   x.seals.map(s=>s.join(',')).join('/'),x.seed.join(','),x.commit,x.decision,p.members.join(','),p.votes.join(','),
   p.approvals,p.families,p.support,p.independent,p.reason,p.call,p.strict].join('|');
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
 if(h.fit!==FIT||h.sources.join()!==sources.join()||h.count>2049n)throw Error('Wrong quorum observer');
 while(items.length<Number(h.count)){
   const part=await api.snapshot(BigInt(items.length));
   if(!part.items.length||Number(part.items[0].seq)!==items.length)throw Error('Missing router journal page');
   items.push(...part.items.slice(0,Number(h.count)-items.length));
 }
 if(items.length!==Number(h.count)||items.some((x,i)=>Number(x.seq)!==i))throw Error('Router journal order mismatch');
 return {h,items};
}
