import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {IDL} from '@icp-sdk/core/candid';
import {hex,digest} from '../economics/format.mjs';
import {run,record,size,manifest} from '../valuation35/replay.mjs';
const wasm=read('deploy/valuation35/valuation35.wasm');
assert.equal(await digest(wasm),manifest.wasm);
const src=new WebAssembly.Module(wasm),study=await run();
let clock=1000000000n,alarm=0n,cost=0n,leaf,out=[];
const inst=new WebAssembly.Instance(src,{ic0:{
 time:()=>clock,global_timer_set:t=>{const old=alarm;alarm=t;return old},
 performance_counter:()=>cost+=2700000000n,
 data_certificate_present:()=>1,data_certificate_size:()=>513,
 data_certificate_copy:(d,off,n)=>{assert.equal(off,0);view().fill(42,d,d+n)},
 certified_data_set:(o,n)=>{leaf=Buffer.from(view().subarray(o,o+n))},
 msg_reply_data_append:(o,n)=>out.push(Buffer.from(view().subarray(o,o+n))),msg_reply:()=>{}
}});
const api=inst.exports,view=()=>Buffer.from(api.memory.buffer);
assert.deepEqual(Object.keys(api).filter(k=>k.startsWith('canister_')).sort(),
 ['canister_global_timer','canister_init','canister_post_upgrade','canister_query progress']);
async function progress(){
 out=[];api['canister_query progress']();
 const body=Buffer.from(IDL.decode([IDL.Vec(IDL.Nat8)],Buffer.concat(out))[0]);
 assert.equal(body.length,size+20+513);
 const w=body.readUInt32LE(64),n=body.readUInt32LE(68);
 assert.equal(await digest(body.subarray(0,size)),hex(leaf));
 assert.equal(hex(body.subarray(0,size)),hex(record(study,w,n)));
 assert.ok(body.subarray(size+20).every(x=>x===42));
 return [w,n];
}
api.canister_init();
assert.deepEqual(await progress(),[0,0]);
let state,steps=0;
while(alarm){
 clock=alarm;alarm=cost=0n;api.canister_global_timer();
 state=await progress();
 if(++steps===20)console.log('Twenty economic searches match',study.hash);
 assert.ok(steps<1600);
}
assert.deepEqual(state,[20,42]);
api.canister_global_timer();
assert.equal(alarm,0n);
assert.deepEqual(await progress(),[20,42]);
console.log('Wasm inference, numerical outputs, certified progress and timer stop all agree.',steps);
