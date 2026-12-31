// Counter and time are simulated here. All decoder instructions execute in the actual lab binary.
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {IDL} from '@icp-sdk/core/candid';
import list from '../policy31/outputs.json' with {type:'json'};
import manifest from '../policy31/manifest.json' with {type:'json'};
import {hex,digest} from '../economics/format.mjs';
const wasm=read('build/policy31.wasm');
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
assert.equal(initial.length,801);
assert.equal(hex(initial.subarray(0,32)),manifest.pins);
assert.equal(hex(initial.subarray(32,64)),manifest.ledger);
assert.equal(hex(data),await digest(initial.slice(0,264)));
assert.ok(initial.slice(184,264).every(x=>!x));
console.log('Full prior ledger reproduced. Actions empty before inference.');

let seen=0,n=0;
while(alarm){
 clock=alarm;alarm=cost=0n;assert.ok(++n<40*list.length);api.canister_global_timer();
 const b=progress();
 assert.equal(b.length,801);assert.deepEqual(b.subarray(288),Buffer.alloc(513,42));
 assert.equal(await digest(b.subarray(0,264)),hex(data));
 assert.deepEqual(b.subarray(0,184),initial.subarray(0,184));
 while(seen<b.readUInt32LE(264)){
   const v=b.readUInt16LE(184+2*seen)-1;
   assert.ok(v>=0);
   assert.deepEqual([v&3,(v>>2)&3,(v>>4)&7],list[seen].slice(0,3),'Mismatch at '+seen);
   seen++;
 }
}
assert.equal(seen,list.length);
const last=progress();api.canister_global_timer();assert.deepEqual(progress(),last);assert.equal(alarm,0n);
const {record,run}=await import('../policy31/replay.mjs');
assert.deepEqual(last.subarray(0,264),Buffer.from(record(await run())));
console.log('Wasm Phase 30 and 31 decisions agree on',seen,'cases after',n,'simulated timer ticks. No update exports or timer left.');
