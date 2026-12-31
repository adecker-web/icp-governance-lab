import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {IDL} from '@icp-sdk/core/candid';
import {hex,digest} from '../economics/format.mjs';
import {run,record,size,manifest,eventsIn} from '../guard39/replay.mjs';
const wasm=read('deploy/guard39/guard39.wasm');
assert.equal(await digest(wasm),manifest.wasm);
const src=new WebAssembly.Module(wasm),study=await run();
let clock=1000000000n,alarm=0n,cost=0n,leaf,out=[];
import {fault} from '../guard39/policy.mjs';
let request=new Uint8Array(),accepted=0,method='challenge';
const inst=new WebAssembly.Instance(src,{ic0:{
 time:()=>clock,global_timer_set:t=>{const old=alarm;alarm=t;return old},
 performance_counter:()=>cost+=2700000000n,
 data_certificate_present:()=>1,data_certificate_size:()=>513,
 data_certificate_copy:(d,off,n)=>{assert.equal(off,0);view().fill(42,d,d+n)},
 certified_data_set:(o,n)=>{leaf=Buffer.from(view().subarray(o,o+n))},
 msg_reply_data_append:(o,n)=>out.push(Buffer.from(view().subarray(o,o+n))),msg_reply:()=>{},
 msg_arg_data_size:()=>request.length,msg_arg_data_copy:(d,o,n)=>view().set(request.slice(o,o+n),d),
 msg_method_name_size:()=>method.length,msg_method_name_copy:(d,o,n)=>view().set(Buffer.from(method).slice(o,o+n),d),
 accept_message:()=>accepted++
}});
const api=inst.exports,view=()=>Buffer.from(api.memory.buffer);
assert.deepEqual(Object.keys(api).filter(k=>k.startsWith('canister_')).sort(),
 ['canister_global_timer','canister_init','canister_inspect_message','canister_query progress','canister_update challenge']);
const restored=Array(8).fill(null);
async function progress(){
 out=[];api['canister_query progress']();
 const body=Buffer.from(IDL.decode([IDL.Vec(IDL.Nat8)],Buffer.concat(out))[0]);
 assert.equal(body.length,size+20+513);
 const w=body.readUInt32LE(64),n=body.readUInt32LE(68);
 assert.equal(await digest(body.subarray(0,size)),hex(leaf));
 assert.deepEqual(eventsIn(new DataView(body.buffer,body.byteOffset,size)),restored);
 assert.equal(hex(body.subarray(0,size)),hex(record(study,w,n,restored)));
 assert.ok(body.subarray(size+20).every(x=>x===42));
 return [w,n];
}
function challenge(i,k,ok,invalid=false){
 out=[];request=invalid?new Uint8Array(i):IDL.encode([IDL.Nat8,IDL.Nat8],[i,k]);
 accepted=0;api.canister_inspect_message();assert.equal(accepted,+ok);
 api['canister_update challenge']();
 assert.equal(IDL.decode([IDL.Bool],Buffer.concat(out))[0],ok);
 if(ok)restored[i]={at:clock,field:k};
}
api.canister_init();
assert.deepEqual(await progress(),[0,0]);challenge(0,1,false);
let state,steps=0;
while(alarm){
 clock=alarm;alarm=cost=0n;api.canister_global_timer();
 state=await progress();
 if(++steps===1)console.log('All 78,732 pattern outcomes and ledger transitions match',study.hash);
 assert.ok(steps<1600);
}
assert.deepEqual(state,[36,43]);api.canister_global_timer();assert.equal(alarm,0n);
console.log('Seven reviewers match 43 prompts, timer halted after',steps,'ticks');
for(const n of [0,1,9,10,11,250])challenge(n,0,false,true);
challenge(8,0,false);challenge(1,10,false);
for(let i=0;i<8;i++){
 for(let j=0;j<10;j++)if(!fault(i,j))challenge(i,j,false);
 await progress();
 for(let j=0;j<10;j++)if(fault(i,j)){challenge(i,j,true);challenge(i,j,false)}
 await progress();
}
assert.equal(restored.filter(Boolean).length,7);
console.log('Verified 80 field challenges, ingress and repeated objections, full recovery and clean control');
