import {Actor,HttpAgent,StatePaths,Certificate,Cbor,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
export const ID='rgs7y-dqaaa-aaack-qaaka-cai',MODEL='rbtzm-oiaaa-aaack-qaakq-cai';
export const hashes={[ID]:'867b299e1f5db2c3650a970e2b97f73c0c39dd8645637718dd08d5cf56fe5abb',
  [MODEL]:'fa1ec5758733e9f3ad967bad9d4c499ad381058d59ffd9b9fc13d23944c65f1f'};
const {Nat,Nat64,Nat8,Int32,Text,Vec,Record,Bool,Opt,Func}=IDL,blob=Vec(Nat8);
const pair=Record({old:Text,next:Text,bp:Nat});
const state=Record({pair,version:Nat64,changed:Nat64,read:Nat64});
const score=Record({at:Nat64,risk:Nat8,check:Nat8,stance:Nat8,margin:Nat8,tokens:Nat8,steps:Nat8,instructions:Nat64});
const row=Record({id:Nat64,title:Text,action:Text,engine:Bool,filed:Nat64,seen:Nat64,example:Bool,initial:Int32,
  deadline:Nat64,issued:Nat64,prior:state,requested:pair,signal:Text,score,early:blob,slow:blob,status:Int32,
  decided:Nat64,executed:Nat64,failed:Nat64});
const reward=Record({actual_timestamp_seconds:Nat64,day_after_genesis:Nat64,rounds_since_last_distribution:Opt(Nat64),
  distributed_e8s_equivalent:Nat64,total_available_e8s_equivalent:Nat64});
const page=Record({opened:Nat64,finish:Nat64,close:Nat64,clock:Nat64,lastScan:Nat64,scans:Nat,gaps:Nat,missed:Nat,
  backlog:Bool,count:Nat,failedJobs:Nat,waiting:Nat,unstamped:Nat,active:Nat64,model:Text,registry:state,
  econ:Opt(Record({at:Nat64,reward,supply:Nat})),items:Vec(row),issues:Vec(Text)});
const service=()=>IDL.Service({snapshot:Func([Nat64],[page],['query']),simulate:Func([pair,pair],[Text],['query'])});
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
export const printPair=p=>[p.old,p.next,p.bp].join(':');
export function statement(x,slow){
 const a=x.prior,s=x.score;
 const prediction=slow?['model',s.at,s.risk,s.check,s.stance,s.margin,s.tokens,s.steps,s.instructions].join(':'):'rule';
 return ['ssgi7.1',MODEL,x.example?'example':'trial',x.id,x.filed,x.seen,x.deadline,x.initial,x.issued,
    a.version,a.changed,a.read,printPair(a.pair),printPair(x.requested),x.signal,prediction,x.title].join('|');
}
const canisterId=Principal.fromText(ID);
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
export async function verify(x,slow){
 const raw=slow?x.slow:x.early;
 if(!raw?.length)return 0;
 if(raw.length>8192||!x.engine)throw Error('Unexpected receipt');
 const envelope=Cbor.decode(Uint8Array.from(raw));
 if(envelope.status!=='replied')throw Error('No reply');
 const [certificate]=IDL.decode([blob],envelope.reply.arg);
 root??=(await HttpAgent.create({host:'https://icp-api.io'})).rootKey;
 const cert=await Certificate.create({certificate,rootKey:root,principal:{canisterId},disableTimeVerification:true});
 const leaf=lookup(cert.lookup_path(['canister',canisterId.toUint8Array(),'certified_data']));
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(statement(x,slow)));
 if(!leaf||hex(leaf)!==hex(new Uint8Array(digest)))throw Error('Receipt does not match forecast');
 const t=Number(leb(lookup(cert.lookup_path(['time'])))/1000000000n);
 const issued=Number(slow?x.score.at:x.issued);
 if(!Number.isSafeInteger(t)||!issued||t<issued||t>Date.now()/1000+60)throw Error('Inconsistent certificate time');
 return t;
}
export async function read(api){
 const {items,...h}=await api.snapshot(0n);
 if(h.model!==MODEL||h.count>6003n)throw Error('Wrong trial');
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
