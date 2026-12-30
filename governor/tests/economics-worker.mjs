import {readFileSync as read, writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex,pack,unpack,size} from '../economics/format.mjs';
const wasm=read('build/economics.wasm');
const mod=new WebAssembly.Module(wasm);
let state,reply,certificate=0;
const inst=new WebAssembly.Instance(mod,{ic0:{
 data_certificate_present:()=>certificate?1:0,data_certificate_size:()=>certificate,
 data_certificate_copy:(d,off,n)=>{assert.equal(off,0);view().fill(42,d,d+n)},
 certified_data_set:(o,n)=>{state=Buffer.from(view().slice(o,o+n))},
 msg_reply_data_append:(o,n)=>reply.push(Buffer.from(view().slice(o,o+n))),msg_reply:()=>{}
}});
const api=inst.exports,view=()=>new Uint8Array(api.memory.buffer);
assert.deepEqual(Object.keys(api).sort(),['canister_init','canister_post_upgrade','canister_query study','memory']);
assert.ok(view().length<=512*1024);
const query=()=>{
 reply=[];api['canister_query study']();
 return Buffer.from(IDL.decode([IDL.Vec(IDL.Nat8)],Buffer.concat(reply))[0]);
};
api.canister_init();
const b=query(),data=unpack(b),result=await digest(b);
assert.equal(b.length,size);
assert.equal(data.inputs,await digest(read('economics/observations.json'))+await digest(read('economics/design.json')));
assert.equal(hex(state),result);
assert.ok(b.equals(pack(data)));
api.canister_post_upgrade();
assert.equal(hex(state),result);
for(certificate of [0,540,16384])assert.deepEqual(query(),Buffer.concat([b,Buffer.alloc(certificate,42)]));
certificate=16385;assert.throws(()=>query(),WebAssembly.RuntimeError);
const body=JSON.stringify({wasm:await digest(wasm),result,...data})+'\n';
if(process.argv.includes('--record'))write('build/24/generated.json',body);
else assert.equal(body,read('economics/results.json','utf8'));
console.log('Replayed and authenticated the output format in Wasm.',result,view().length,'bytes of linear memory');
