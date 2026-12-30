import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {IDL} from '@icp-sdk/core/candid';
import {digest,hex} from '../economics/format.mjs';
import assert from 'node:assert/strict';
const wasm=read('build/optimizer.wasm'),module=new WebAssembly.Module(wasm);
let certificate=0,response=[],state;
const exports=new WebAssembly.Instance(module,{ic0:{
 data_certificate_present:()=>certificate?1:0,data_certificate_size:()=>certificate,
 data_certificate_copy:(d,off,n)=>{assert.equal(off,0);memory().fill(17,d,d+n)},
 certified_data_set:(pos,n)=>{state=Buffer.from(memory().slice(pos,pos+n))},
 msg_reply_data_append:(pos,n)=>response.push(Buffer.from(memory().slice(pos,pos+n))),msg_reply:()=>{}
}}).exports;
const memory=()=>new Uint8Array(exports.memory.buffer);
assert.deepEqual(Object.keys(exports).sort(),['canister_init','canister_post_upgrade','canister_query proof','canister_query results','memory']);
assert.ok(memory().length<2**21);
function query(name){
 response=[];exports['canister_query '+name]();
 return Buffer.from(IDL.decode([IDL.Vec(IDL.Nat8)],Buffer.concat(response))[0]);
}
exports.canister_init();
const body=query('results'),sha=await digest(body);
const manifest={wasm:await digest(wasm),pins:await digest(read('economics/observations.json'))+await digest(read('optimizer/design.json'))+await digest(read('optimizer/handover.json')),sha};
assert.equal(body.length,96+8*(24*108*4*12+12*8));
assert.equal(body.subarray(0,96).toString('hex'),manifest.pins);
assert.equal(hex(state),sha);
assert.equal(hex(query('proof')),sha);
exports.canister_post_upgrade();
for(certificate of [0,632,16384]){
 for(const [name,expected] of [['proof',state],['results',body]]){
  assert.ok(query(name).equals(Buffer.concat([expected,Buffer.alloc(certificate,17)])));
 }
}
certificate=16385;assert.throws(()=>query('proof'),WebAssembly.RuntimeError);
write('build/25/native.bin',body);
if(process.argv.includes('--freeze'))write('build/25/manifest.json',JSON.stringify(manifest,null,2)+'\n');
else assert.deepEqual(manifest,JSON.parse(read('optimizer/manifest.json')));
for(let k=0;k<12;k++){
 const offset=96+8*(24*108*4*12+k*8);
 const id=Number(body.readBigInt64LE(offset));
 assert.ok(id>=81&&id<108);
}
console.log('Wasm repeated the exact study on upgrade.',sha,memory().length,'bytes of memory');
