import {Actor,HttpAgent,Certificate,StatePaths,lookupResultToBuffer as lookup} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {IDL} from '@icp-sdk/core/candid';
import {digest} from '../economics/format.mjs';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';

const out='build/54/',src='semantics54/';
const get=p=>JSON.parse(read(p));
const collect=process.argv[2]==='collect',local=process.argv[2]==='local';
const manifest=get((local||collect?out:src)+'manifest.json');
const size=105808;
const certificateTime=c=>{
 const data=lookup(c.lookup_path(['time']));
 assert.ok(data?.length>0&&data.length<=10);
 let n=0n;
 for(const [j,b] of data.entries()){
  n|=BigInt(b&127)<<BigInt(7*j);
  if(b<128&&j===data.length-1)return Number(n/1000000n);
 }
 throw Error('Invalid time');
};
async function simulate(){
 const wasm=read('deploy/semantics54/train.wasm');
 assert.equal(await digest(wasm),manifest.wasm);
 const {IDL}=await import('@icp-sdk/core/candid');
 let cert,bytes=[],replies=0;
 const mem=(p,n)=>Buffer.from(new Uint8Array(instance.exports.memory.buffer,p,n));
 const {instance}=await WebAssembly.instantiate(wasm,{ic0:{
  certified_data_set:(p,n)=>{cert=mem(p,n)},data_certificate_present:()=>0,
  data_certificate_copy:()=>assert.fail(),data_certificate_size:()=>0,
  msg_reply_data_append:(p,n)=>bytes.push(mem(p,n)),msg_reply:()=>replies++
 }});
 assert.deepEqual(Object.keys(instance.exports).sort(),['canister_init','canister_post_upgrade','canister_query checkpoint','memory']);
 instance.exports.canister_init();
 instance.exports['canister_query checkpoint']();
 const [decoded]=IDL.decode([IDL.Vec(IDL.Nat8)],Buffer.concat(bytes));
 assert.equal(replies,1);
 assert.equal(decoded.length,size);
 assert.equal(cert.toString('hex'),manifest.model);
 assert.equal(await digest(decoded),manifest.model);
 assert.deepEqual(Buffer.from(decoded),read(out+'native.bin'));
 console.log('Wasm and native training agree, all bytes certified',manifest.model);
}
async function verify(){
 const agent=await HttpAgent.create({host:'https://icp-api.io'});
 let receipt=collect?null:get(src+'receipt.json');
 const id=collect?process.argv[3]:receipt.id;
 const canisterId=Principal.fromText(id),principal={canisterId};
 assert.equal(canisterId.toText(),id);
 if(collect){
  const actor=Actor.createActor(()=>IDL.Service({checkpoint:IDL.Func([],[IDL.Vec(IDL.Nat8)],['query'])}),{agent,canisterId});
  const path=StatePaths.canisterModuleHash(canisterId);
  const [bytes,m,subnet]=await Promise.all([actor.checkpoint(),agent.readState(principal,{paths:[path,StatePaths.time]}),agent.getSubnetIdFromCanister(canisterId)]);
  assert.equal(subnet.toText(),'oyk5m-iftyu-iiapa-rdqdz-bzd77-tu3ys-ai4pz-f3jeg-4x5wa-7zufi-lae');
  assert.ok(bytes.length>size&&bytes.length<size+16384);
  receipt={id,module:Buffer.from(m.certificate).toString('base64'),proof:Buffer.from(bytes.slice(size)).toString('base64'),checkpoint:Buffer.from(bytes.slice(0,size)).toString('base64')};
 }
 const proof=s=>Certificate.create({certificate:new Uint8Array(Buffer.from(s,'base64')),rootKey:agent.rootKey,principal,disableTimeVerification:!collect});
 const [m,r]=await Promise.all([proof(receipt.module),proof(receipt.proof)]);
 const leaf=(c,k)=>Buffer.from(lookup(c.lookup_path(['canister',canisterId.toUint8Array(),k]))).toString('hex');
 const a=certificateTime(m),b=certificateTime(r);
 assert.ok(Math.abs(a-b)<180000&&b>=Date.UTC(2026,11,31)&&b<Date.now()+60000);
 assert.equal(leaf(m,'module_hash'),manifest.wasm);
 const data=Buffer.from(receipt.checkpoint,'base64');
 assert.equal(data.length,size);
 assert.equal(leaf(r,'certified_data'),manifest.model);
 assert.equal(await digest(data),manifest.model);
 if(collect||process.argv.includes('--full'))assert.deepEqual(data,read(out+'native.bin'));
 if(collect)write(out+'receipt.json',JSON.stringify(receipt)+'\n');
 console.log('Verified IC module and all trained parameters',id,new Date(b).toISOString());
}
if(local)await simulate();else await verify();
