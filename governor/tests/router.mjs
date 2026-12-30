import {readFileSync} from 'node:fs';
import {IDL} from '@icp-sdk/core/candid';
import assert from 'node:assert/strict';
let input,output,mem;
const sys={msg_arg_data_size:()=>input.length,msg_arg_data_copy:(p,o,n)=>mem().set(input.subarray(o,o+n),p),trap:()=>{throw Error('invalid batch')},msg_reply_data_append:(p,n)=>{output=mem().slice(p,p+n)},msg_reply:()=>{}};
const {instance:{exports:e}}=await WebAssembly.instantiate(readFileSync('build/router.wasm'),{ic0:sys});
mem=()=>new Uint8Array(e.memory.buffer);
e.canister_init();
const read=batch=>{
 input=new Uint8Array(IDL.encode([IDL.Vec(IDL.Text)],[batch]));
 e['canister_query classify']();
 return [...IDL.decode([IDL.Vec(IDL.Nat8)],output)[0]]
};
const cases=['Update subnet tdb26 to replica version 9d7a33f\nUpdate subnet tdb26-jop6k-aogll to replica version','Upgrade Internet Identity Backend Canister\nBackend Canister Upgrade','Revise the minimum stake\nWhat economics should the network use?'];
const scores=read(cases);
console.log(scores);
assert.equal(scores.length,6);assert.equal(scores[0],0);
assert.deepEqual(read([]),[]);assert.throws(()=>read(Array(61).fill('x')));
e.canister_post_upgrade();assert.deepEqual(scores,read(cases));
