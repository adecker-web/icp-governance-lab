import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {IDL} from '@icp-sdk/core/candid';
import {hex,digest} from '../economics/format.mjs';
import manifest from '../swarm40/manifest.json' with {type:'json'};
const wasm=read('deploy/swarm40/swarm40.wasm');
assert.equal(await digest(wasm),manifest.wasm);
const src=new WebAssembly.Module(wasm);
let clock=1000000000n,alarm=0n,cost=0n,leaf,out=[];
const inst=new WebAssembly.Instance(src,{ic0:{
 time:()=>clock,global_timer_set:t=>{const old=alarm;alarm=t;return old},
 performance_counter:()=>cost+=240000000n,
 data_certificate_present:()=>1,data_certificate_size:()=>513,
 data_certificate_copy:(d,off,n)=>{assert.equal(off,0);view().fill(42,d,d+n)},
 certified_data_set:(o,n)=>{leaf=Buffer.from(view().subarray(o,o+n))},
 msg_reply_data_append:(o,n)=>out.push(Buffer.from(view().subarray(o,o+n))),msg_reply:()=>{}
}});
const api=inst.exports,view=()=>Buffer.from(api.memory.buffer);
assert.deepEqual(Object.keys(api).filter(k=>k.startsWith('canister_')).sort(),
 ['canister_global_timer','canister_init','canister_query progress']);
assert.ok(!WebAssembly.Module.imports(src).some(r=>r.name.startsWith('call_')));
async function progress(){
 out=[];api['canister_query progress']();
 const body=Buffer.from(IDL.decode([IDL.Vec(IDL.Nat8)],Buffer.concat(out))[0]);
 assert.equal(body.length,6224+513);
 assert.equal(await digest(body.subarray(0,6224)),hex(leaf));
 assert.ok(body.subarray(6224).every(x=>x===42));
 return body.subarray(0,6224);
}
api.canister_init();
let state=await progress(),steps=0;
while(alarm){
 clock=alarm;alarm=cost=0n;api.canister_global_timer();
 const current=await progress();
 for(const offset of [32,36,40,44])assert.ok(current.readUInt32LE(offset)>=state.readUInt32LE(offset));
 state=current;
 if(++steps%30===0)console.log(steps,state.readUInt32LE(32),state.readUInt32LE(40));
 assert.ok(steps<1600);
}
assert.equal(state.readUInt32LE(32),49);
assert.equal(state.readUInt32LE(40),768);
assert.equal(state.readUInt32LE(52),1);
api.canister_global_timer();assert.equal(alarm,0n);
assert.deepEqual(state,await progress());
console.log('Completed all 49 prompts and 768 private steps in',steps,'emulated ticks');
const {run,decode}=await import('../swarm40/replay.mjs');
const result=decode(state,await run());
assert.ok(result.closed);
console.log('Native and resumed Wasm markers, tallies and model decisions all agree.');
