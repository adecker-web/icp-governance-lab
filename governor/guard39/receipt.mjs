import {Actor,HttpAgent,Certificate,StatePaths,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {record,size,verifyInputs,eventsIn} from './replay.mjs';
import {digest} from '../economics/format.mjs';
import target from './deployment.json' with {type:'json'};
export const ID=target.id;
import manifest from './manifest.json' with {type:'json'};
export const wasm=manifest.wasm;
const canisterId=Principal.fromText(ID),principal={canisterId};
const requireOK=(v,msg)=>{if(!v)throw Error(msg)};
const hex=bytes=>Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('');
const from=s=>{requireOK(typeof s==='string'&&/^(?:[0-9a-f]{2}){1,16384}$/.test(s),'Bad certificate encoding');return Uint8Array.from(s.match(/../g),x=>parseInt(x,16))};
function time(cert){
 const v=lookup(cert.lookup_path(['time']));
 requireOK(v?.length>0&&v.length<=10,'Missing certificate time');
 let n=0n;
 for(let i=0;i<v.length;i++){
   n|=BigInt(v[i]&127)<<BigInt(i*7);
   if(v[i]<128&&i===v.length-1)return Number(n/1000000n);
 }
 throw Error('Bad time');
}
const agent=()=>HttpAgent.create({host:'https://icp-api.io'});
export async function collect(){
 const a=await agent(),h=StatePaths.canisterModuleHash(canisterId);
 const lab=Actor.createActor(()=>IDL.Service({progress:IDL.Func([],[IDL.Vec(IDL.Nat8)],['query'])}),{agent:a,canisterId});
 const [p,m]=await Promise.all([lab.progress(),a.readState(principal,{paths:[h,StatePaths.time]})]);
 requireOK(hex(m.values.get(h))===wasm,'The lab module differs from the published release');
 requireOK(p.length>size+20&&p.length<=size+20+12288,'Missing result certificate');
 return {canister:ID,code:hex(m.certificate),body:hex(p.slice(0,size)),decisions:hex(p.slice(size+20))};
}
export async function verify(r,study,archived=false){
 requireOK(r.canister===ID,'Unexpected lab identity');
 await verifyInputs(); const rootKey=(await agent()).rootKey;
 const proof=s=>Certificate.create({certificate:from(s),rootKey,principal,disableTimeVerification:archived});
 const [m,d]=await Promise.all([proof(r.code),proof(r.decisions)]);
 const leaf=(c,name)=>lookup(c.lookup_path(['canister',canisterId.toUint8Array(),name]));
 requireOK(hex(leaf(m,'module_hash'))===wasm,'Wrong executable');
 const a=time(m),b=time(d);
 requireOK(Math.abs(a-b)<180000&&b>=Date.UTC(2026,11,31,3,51)&&b<=Date.now()+60000,'Inconsistent certificate times');
 const value=leaf(d,'certified_data');
 requireOK(value?.length===32,'Invalid certified state');
 const body=from(r.body);
 requireOK(body.length===size&&await digest(body)===hex(value),'Incorrect certified record');
 const view=new DataView(body.buffer,body.byteOffset,body.byteLength);
 const done=view.getUint32(64,true),count=view.getUint32(68,true);
 const events=eventsIn(view);
 const valid=e=>!e||(e.at/1000000n>=BigInt(Date.UTC(2026,11,31,3,51))&&e.at/1000000n<=BigInt(b));
 requireOK(events.every(valid),'Inconsistent recovery time');
 requireOK(hex(record(study,done,count,events))===r.body,'Panel decision, recovery or ledger mismatch');
 return {count,done,complete:count===43&&done===36,events,stamp:b,hash:hex(value),archived};
}
export async function lodge(copy,field){
 const a=await agent();
 const lab=Actor.createActor(()=>IDL.Service({challenge:IDL.Func([IDL.Nat8,IDL.Nat8],[IDL.Bool],[])}),{agent:a,canisterId});
 return lab.challenge(copy,field);
}
