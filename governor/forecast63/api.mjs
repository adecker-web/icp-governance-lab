import {Actor,HttpAgent,Certificate,StatePaths,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import {unpack} from '../scope57/inference.mjs';
import {parseLedger} from './ledger.mjs';
import manifest from './manifest.json' with {type:'json'};
const schema=()=>IDL.Service({snapshot:IDL.Func([],[IDL.Record({
 wire:IDL.Text,proof:IDL.Opt(IDL.Vec(IDL.Nat8)),last:IDL.Nat,clock:IDL.Nat,scans:IDL.Nat,note:IDL.Text
})],['query'])});
const ensure=(ok,s)=>{if(!ok)throw Error('Forecast verification failed · '+s)};
function time(c){
 const data=lookup(c.lookup_path(['time']));
 ensure(data?.length&&data.length<=10,'certificate time');
 let n=0n;
 for(const [i,b] of data.entries()){
  n|=BigInt(b&127)<<BigInt(7*i);
  if(b<128&&i+1===data.length)return Number(n/1000000000n);
 }
 throw Error('Invalid timestamp');
}
export const lab='oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae';
const create=()=>HttpAgent.create({host:'https://icp-api.io'});
const base64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
export async function validate(snapshot,{live=false,agent,prefix=''}={}){
 const {id,wire,proof,module}=snapshot,canisterId=Principal.fromText(id);
 const rootKey=(agent??await create()).rootKey;
 const read=s=>Certificate.create({certificate:unpack(s),rootKey,principal:{canisterId},disableTimeVerification:!live});
 const [m,v]=await Promise.all([read(module),read(proof)]);
 const leaf=(c,key)=>hex(lookup(c.lookup_path(['canister',canisterId.toUint8Array(),key])));
 const issued=time(v);
 ensure(Math.abs(time(m)-issued)<=180,'concurrent receipts');
 ensure(leaf(m,'module_hash')===manifest.wasm,'deployed module');
 ensure(leaf(v,'certified_data')===await digest(new TextEncoder().encode(wire)),'certified journal');
 ensure(wire.startsWith(prefix),'opening prefix');
 const ledger=parseLedger(wire);
 ensure(ledger.rows.length>=2&&ledger.lastEntry<=issued+2,'event chronology');
 return {...ledger,issued,wire,id};
}
export async function current(id,prefix=''){
 const agent=await create(),canisterId=Principal.fromText(id);
 const api=Actor.createActor(schema,{agent,canisterId});
 const [body,m,net]=await Promise.all([api.snapshot(),agent.readState({canisterId},
  {paths:[StatePaths.canisterModuleHash(canisterId),StatePaths.time]}),agent.getSubnetIdFromCanister(canisterId)]);
 ensure(net.toText()===lab,'wrong Training Lab');
 ensure(body.proof.length===1,'missing IC proof');
 if(body.wire.trim().split('\n').length<3)throw Error(body.note||'Waiting for initial forecast');
 const snapshot={id,wire:body.wire,proof:base64(body.proof[0]),module:base64(m.certificate)};
 const verified=await validate(snapshot,{live:true,agent,prefix});
 return {...verified,snapshot,last:Number(body.last),clock:Number(body.clock),scans:Number(body.scans),note:body.note};
}
