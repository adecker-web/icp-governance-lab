import {Actor,HttpAgent,Certificate,StatePaths,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {hex,bytes,digest} from '../economics/format.mjs';
import {size,pack} from './replay.mjs';
import results from './manifest.json' with {type:'json'};

export const ID='zbslw-5aaaa-aaaeo-qaada-cai';
const canisterId=Principal.fromText(ID),principal={canisterId};
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const makeAgent=()=>HttpAgent.create({host:'https://icp-api.io'});
function time(cert){
 const v=lookup(cert.lookup_path(['time']));
 check(v?.length>0&&v.length<=10,'Missing certificate time');
 let n=0n;
 for(let i=0;i<v.length;i++){
  n|=BigInt(v[i]&127)<<BigInt(i*7);
  if(v[i]<128&&i===v.length-1)return Number(n/1000000n);
 }
 throw Error('Invalid certificate time');
}
export async function collect(full=false){
 const agent=await makeAgent(),hash=StatePaths.canisterModuleHash(canisterId);
 const method=full?'results':'proof',length=full?size:32;
 const lab=Actor.createActor(()=>IDL.Service({[method]:IDL.Func([],[IDL.Vec(IDL.Nat8)],['query'])}),{agent,canisterId});
 const [body,module]=await Promise.all([lab[method](),agent.readState(principal,{paths:[hash,StatePaths.time]})]);
 check(hex(module.values.get(hash))===results.wasm,'Lab module differs from the pinned build');
 check(body.length>length&&body.length<=length+16384,'Missing IC proof');
 check((full?await digest(body.slice(0,size)):hex(body.slice(0,32)))===results.sha,'Optimizer output mismatch');
 return {canister:ID,code:hex(module.certificate),study:hex(body.slice(length))};
}
export function verify(r,study,archived=false){
 return verifyRecord(r,pack(study),results,archived);
}
// Only the current build above is accepted by the dashboard. The historical
// test uses the previous pins, module and result with their original receipt.
export async function verifyRecord(r,record,manifest,archived){
 check(r.canister===ID,'Unexpected Training Lab identity');
 const rootKey=(await makeAgent()).rootKey;
 const proof=s=>Certificate.create({certificate:bytes(s),rootKey,principal,disableTimeVerification:archived});
 const [m,d]=await Promise.all([proof(r.code),proof(r.study)]);
 const leaf=(cert,key)=>lookup(cert.lookup_path(['canister',canisterId.toUint8Array(),key]));
 check(hex(leaf(m,'module_hash'))===manifest.wasm,'Incorrect lab module');
 const a=time(m),stamp=time(d);
 check(Math.abs(a-stamp)<180000&&stamp>=Date.UTC(2026,11,30,22,32)&&stamp<=Date.now()+60000,'Inconsistent certificate times');
 const hash=hex(leaf(d,'certified_data'));
 check(hash===manifest.sha&&hash===await digest(record),'Certified output mismatch');
 return {stamp,hash,archived};
}
