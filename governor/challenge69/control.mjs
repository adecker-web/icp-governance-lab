// Use controller lists from certified IC state. No owner declarations enter this test.
import {HttpAgent,Certificate,Cbor,StatePaths,lookupResultToBuffer as bytes} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {unpack} from '../scope57/inference.mjs';
import {hex} from '../economics/format.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import ids from '../swarm41/departments.json' with {type:'json'};
import workers from '../swarm41/workers.json' with {type:'json'};
export const agent=()=>HttpAgent.create({host:'https://icp-api.io'});
export const pack=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
export const leaf=(cert,id,path)=>bytes(cert.lookup_path(['canister',id.toUint8Array(),path]));
export function seconds(c){
 const data=bytes(c.lookup_path(['time']));
 ensure(data?.length&&data.length<=10);
 let t=0n;
 for(const [i,x] of data.entries()){
  t|=BigInt(x&127)<<BigInt(7*i);
  if(x<128&&i===data.length-1)return Number(t/1000000000n);
 }
 throw Error('Invalid observation time');
}
export async function verifyState(a,id,encoded,archived){
 ensure(typeof encoded==='string'&&encoded.length<30000);
 const canisterId=Principal.fromText(id);
 const cert=await Certificate.create({certificate:unpack(encoded),rootKey:a.rootKey,principal:{canisterId},disableTimeVerification:archived});
 return {cert,canisterId,time:seconds(cert)};
}
export async function readControls(saved=null){
 const a=await agent(),proofs={};
 const rows=await Promise.all(Object.entries(ids).map(async ([name,id])=>{
  const who=Principal.fromText(id);
  const raw=saved?saved[name]:pack((await a.readState({canisterId:who},{paths:[StatePaths.canisterControllers(who),
     StatePaths.canisterModuleHash(who),StatePaths.time]})).certificate);
  const {cert,canisterId,time}=await verifyState(a,id,raw,!!saved);
  ensure(hex(leaf(cert,canisterId,'module_hash'))===workers.modules[name],'Module changed');
  const controllers=Cbor.decode(leaf(cert,canisterId,'controllers')).map(x=>Principal.fromUint8Array(x).toText());
  ensure(controllers.length&&controllers.length<=10&&new Set(controllers).size===controllers.length);
  return {name,id,time,controllers,raw};
 }));
 const times=rows.map(r=>r.time),seen=Math.max(...times),start=Math.min(...times);
 ensure(seen-start<=120&&new Set(rows.map(x=>x.id)).size===7);
 const links=new Map();
 for(const r of rows){
  proofs[r.name]=r.raw;
  for(const c of r.controllers)links.set(c,[...(links.get(c)??[]),r.name]);
 }
 const overlap=Array.from(links.values()).sort((a,b)=>b.length-a.length);
 return {proofs,seen,start,rows,overlap,peak:overlap[0].length,keys:links.size,
   disposition:overlap[0].length>2?'Cap exceeded':'Ownership still unverified'};
}
