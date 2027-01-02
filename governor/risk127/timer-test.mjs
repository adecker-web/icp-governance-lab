// Exercise the same timer Wasm with explicit virtual ticks. PocketIC is a separate test.
import {readFileSync as read} from 'node:fs';
const split=process.argv.includes('--split'),steps=split?2:1,offset=split?544:264;
function checkCursor(b,n){
 assert.equal(b.length,offset+9316);
 assert.equal(b.readUInt32LE(),split?1272:127);
 assert.equal(b.readUInt32LE(offset),Math.floor(n/steps));
 if(split){
  assert.equal(b.readUInt32LE(536),n%2);
  assert.equal(b.subarray(520,536).some(v=>v!==0),n%2===1);
 }
}
import assert from 'node:assert/strict';
import {hash} from '../proof112/io.mjs';
const mod=new WebAssembly.Module(read('build/127/'+(split?'partial':'timer')+'.wasm'));
for(const {bits,mid,end} of JSON.parse(read('build/127/adapter.json')).records){
 const arg=Buffer.concat([Buffer.from([bits,0,0,0]),read('build/127/data'+bits+'.bin')]);
 let stable=new Uint8Array(),tick=0n,alarm=0n,x;
 const memory=(p,n)=>new Uint8Array(x.memory.buffer,Number(p),Number(n));
 let out=[];
 const ic0={time:()=>tick,global_timer_set:v=>{const old=alarm;alarm=v;return old},
  stable64_size:()=>BigInt(stable.length/65536),
  stable64_grow:n=>{assert(!stable.length);stable=new Uint8Array(Number(n)*65536);return 0n},
  stable64_read:(p,i,n)=>memory(p,n).set(stable.subarray(Number(i),Number(i+n))),
  stable64_write:(i,p,n)=>stable.set(memory(p,n),Number(i)),
  msg_arg_data_size:()=>arg.length,msg_arg_data_copy:(p,i,n)=>memory(p,n).set(arg.subarray(i,i+n)),
  performance_counter:()=>1n,msg_reply_data_append:(p,n)=>out.push(Buffer.from(memory(p,n))),msg_reply:()=>{}};
 const boot=()=>{x=new WebAssembly.Instance(mod,{ic0}).exports;alarm=0n};
 const view=()=>{out=[];x['canister_query read']();return Buffer.concat(out)};
 boot();x.canister_init();
 for(let n=1;n<=32*steps;n++){
  assert.equal(alarm,tick+1000000000n);tick=alarm;alarm=0n;x.canister_global_timer();
  const before=view();
  checkCursor(before,n);
  if(n===16*steps)assert.equal(hash(before.subarray(offset)),mid);
  boot();x.canister_post_upgrade();assert.deepEqual(view(),before);
 }
 assert.equal(alarm,0n);x.canister_global_timer();assert.equal(hash(view().subarray(offset)),end);
 console.log('Timer fixture matched with upgrade after every timer',bits,end);
}
