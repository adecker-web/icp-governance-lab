import {Actor,HttpAgent,StatePaths,Certificate,Cbor,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
export const ID='qc7qk-2qaaa-aaack-qaama-cai',MODEL='qf6w6-xiaaa-aaack-qaamq-cai';
export const hashes={[ID]:'ab893601c5996a6566ab9d3d61451eb598d343b68dbc5c73d7a372cc8ae8ad00',
  [MODEL]:'4f104cb9a86341f85a89bd5abb60867bf1da753533b8ff65b769d0c8b3f5f0f9'};
const {Nat,Nat64,Nat8,Int32,Text,Vec,Record,Bool,Opt,Func}=IDL,blob=Vec(Nat8);
const pair=Record({old:Text,next:Text,bp:Nat});
const state=Record({pair,version:Nat64,changed:Nat64,read:Nat64});
const score=Record({at:Nat64,risk:Nat8,check:Nat8,stance:Nat8,margin:Nat8,tokens:Nat8,steps:Nat8,instructions:Nat64});
const budget=Record({at:Nat64,event:Nat64,rounds:Nat64,pool:Nat64,paid:Nat64,supply:Nat,metricsAt:Nat64,staked:Nat64,locked:Nat64,maturity:Nat64});
export const FIT='112e762334c483735f1ea41f2dafc8a34d6e183365b5b11415359975b22660ba';
const alert=Record({id:Nat64,pair,at:Nat64,seen:Nat64,failure:Bool});
const row=Record({group:Nat,long:Bool,recentFailure:Nat64,index:Nat,chance:Nat,cohort:Nat,roll:Nat,historyCount:Nat,incident:Nat64,
  advice:Text,focus:Nat,observedDecision:Nat64,resolvedAt:Nat64,budget,call:Text,card:Nat,context:Text,control:Text,evidence:Text,explanation:Text,facts:Text,prompt:Text,reason:Text,
  refs:Vec(Nat64),request:Text,source:Text,topic:Text,id:Nat64,title:Text,action:Text,engine:Bool,filed:Nat64,seen:Nat64,example:Bool,initial:Int32,
  deadline:Nat64,issued:Nat64,prior:state,requested:pair,signal:Text,score,early:blob,slow:blob,status:Int32,
  decided:Nat64,executed:Nat64,failed:Nat64});
const page=Record({fit:Text,alerts:Vec(alert),daily:Vec(budget),uncertain:Vec(Nat64),pending:Nat,loss:Nat64,through:Nat64,opened:Nat64,finish:Nat64,close:Nat64,clock:Nat64,lastScan:Nat64,scans:Nat,gaps:Nat,missed:Nat,
  backlog:Bool,count:Nat,failedJobs:Nat,waiting:Nat,unstamped:Nat,active:Nat64,model:Text,registry:state,
  version:Text,history:Nat,budget,items:Vec(row),issues:Vec(Text)});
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
 const record=['ssgi7.1',MODEL,x.example?'example':'trial',x.id,x.filed,x.seen,x.deadline,x.initial,x.issued,
    a.version,a.changed,a.read,printPair(a.pair),printPair(x.requested),x.signal,prediction,x.title].join('|');
 const b=x.budget;
 const data=[record,x.action,x.topic,x.context,x.source,x.prompt,x.evidence,x.facts,x.card,x.refs.join(','),
    x.control,x.reason,x.request,b.at,b.event,b.rounds,b.pool,b.paid,b.supply,b.metricsAt,b.staked,b.locked,b.maturity,
    slow?x.call:'',slow?x.explanation:''];
 const common='ssgi8.1|'+data.map(String).map(s=>Array.from(s).length+':'+s).join('');
 return ['ssgi9.1',FIT,x.engine?1:0,x.group,x.long?1:0,x.recentFailure,x.index,x.chance,x.cohort,x.roll,x.historyCount,x.incident,x.advice,x.focus,common].join('|');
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
export async function verify(x,slow){
 const raw=slow?x.slow:x.early;
 if(!raw?.length)return 0;
 if(raw.length>8192)throw Error('Unexpected receipt');
 const bytes=Uint8Array.from(raw),issued=Number(slow?x.score.at:x.issued);
 const data=new TextEncoder().encode(statement(x,slow));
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
 if(h.model!==MODEL||h.count>6008n||h.version!=='0.9.0'||h.fit!==FIT)throw Error('Wrong trial');
 while(items.length<Number(h.count)){
   const id=items.at(-1)?.id;
   if(!id)throw Error('Page missing');
   const next=await api.snapshot(id);
   if(!next.items.length||next.items[0].id>=id)throw Error('Invalid page');
   items.push(...next.items);
 }
 if(items.length!==Number(h.count)||new Set(items.map(x=>x.id)).size!==items.length)throw Error('Duplicate records');
 return {h:{...h,uncertain:Array.from(h.uncertain)},items};
}
