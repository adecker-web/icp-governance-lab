// Counter and time are simulated here. All decoder instructions execute in the actual lab binary.
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {IDL} from '@icp-sdk/core/candid';
import list from '../ledger32/outputs.json' with {type:'json'};
import manifest from '../ledger32/manifest.json' with {type:'json'};
import {hex,digest} from '../economics/format.mjs';
const wasm=read('build/ledger32.wasm');
assert.equal(await digest(wasm),manifest.wasm);
const src=new WebAssembly.Module(wasm);
let clock=1000000000n,alarm=0n,cost=0n,data,out=[];
const inst=new WebAssembly.Instance(src,{ic0:{
 time:()=>clock,global_timer_set:t=>{const old=alarm;alarm=t;return old},
 performance_counter:()=>cost+=2700000000n,
 data_certificate_present:()=>1,data_certificate_size:()=>513,
 data_certificate_copy:(d,off,n)=>{assert.equal(off,0);view().fill(42,d,d+n)},
 certified_data_set:(o,n)=>{data=Buffer.from(view().subarray(o,o+n))},
 msg_reply_data_append:(o,n)=>out.push(Buffer.from(view().subarray(o,o+n))),msg_reply:()=>{}
}});
const api=inst.exports,view=()=>Buffer.from(api.memory.buffer);
assert.ok(!Object.keys(api).some(x=>x.startsWith('canister_update')));
function progress(){out=[];api['canister_query progress']();return Buffer.from(IDL.decode([IDL.Vec(IDL.Nat8)],Buffer.concat(out))[0])}
api.canister_init();
const initial=progress();
assert.equal(initial.length,685);
assert.equal(hex(initial.subarray(0,32)),manifest.pins);
assert.equal(hex(initial.subarray(32,64)),manifest.tip);
assert.equal(hex(data),await digest(initial.slice(0,148)));
assert.ok(initial.slice(64,148).every(x=>!x));
console.log('Inputs and ledger tip match. Actions empty before inference.');

let seen=0,n=0;
while(alarm){
 clock=alarm;alarm=cost=0n;assert.ok(++n<40*list.length);api.canister_global_timer();
 const b=progress();
 assert.equal(b.length,685);assert.deepEqual(b.subarray(172),Buffer.alloc(513,42));
 assert.equal(await digest(b.subarray(0,148)),hex(data));
 assert.deepEqual(b.subarray(0,64),initial.subarray(0,64));
 while(seen<b.readUInt32LE(148)){
   const v=b.readUInt16LE(64+2*seen)-1;
   assert.ok(v>=0);
   assert.deepEqual([v&7,(v>>3)&3],list[seen].slice(0,2),'Mismatch at '+seen);
   seen++;
 }
}
assert.equal(seen,list.length);
const last=progress();api.canister_global_timer();assert.deepEqual(progress(),last);assert.equal(alarm,0n);
const {record,run}=await import('../ledger32/replay.mjs');
assert.deepEqual(last.subarray(0,148),Buffer.from(record(await run())));
console.log('Wasm Phase 32 decisions agree on',seen,'cases after',n,'simulated timer ticks. No update exports or timer left.');
