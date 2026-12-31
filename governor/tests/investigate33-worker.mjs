// Run the release binary. Supply genuine encoded blocks via a simulated IC callback.
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {IDL} from '@icp-sdk/core/candid';
import list from '../investigate33/outputs.json' with {type:'json'};
import manifest from '../investigate33/manifest.json' with {type:'json'};
import {hex,digest} from '../economics/format.mjs';
import first from '../investigate33/first-manifest.json' with {type:'json'};
const direct=process.argv.includes('--direct');
const wasm=read(direct?'build/investigate33.wasm':'build/proof33.wasm'),wire=read('build/33/wire.bin');
assert.equal(await digest(wire),manifest.evidence);
assert.equal(await digest(wasm),direct?first.wasm:manifest.wasm);
// Expose the hidden callback table to the JS harness only. No code or data section changes.
function harness(b){
 let p=8;
 const leb=n=>n<128?[n]:[n%128+128,...leb(Math.floor(n/128))];
 function next(){let n=0,k=1;do{n+=(b[p]&127)*k;k*=128}while(b[p++]&128);return n}
 while(p<b.length){
   const start=p,tag=b[p++],len=next(),end=p+len;
   if(tag===7){
     const n=next(),name=Buffer.from('__indirect_function_table');
     const payload=Buffer.concat([Buffer.from(leb(n+1)),b.subarray(p,end),Buffer.from(leb(name.length)),name,Buffer.from([1,0])]);
     return Buffer.concat([b.subarray(0,start),Buffer.from([7,...leb(payload.length)]),payload,b.subarray(end)]);
   }
   p=end;
 }
 throw Error('Missing exports');
}
const src=new WebAssembly.Module(direct?harness(wasm):wasm);
const type=IDL.Record({start:IDL.Nat64,length:IDL.Nat64});
const want=IDL.encode([type],[{start:41215735n,length:897n}]);
let clock=1000000000n,alarm=0n,cost=0n,data,out=[],pending=false,attempt=0,body;
const inst=new WebAssembly.Instance(src,{ic0:{
 time:()=>clock,global_timer_set:t=>{const old=alarm;alarm=t;return old},
 performance_counter:()=>cost+=2700000000n,
 data_certificate_present:()=>1,data_certificate_size:()=>513,
 data_certificate_copy:(d,off,n)=>{assert.equal(off,0);view().fill(42,d,d+n)},
 certified_data_set:(o,n)=>{data=Buffer.from(view().subarray(o,o+n))},
 msg_reply_data_append:(o,n)=>out.push(Buffer.from(view().subarray(o,o+n))),msg_reply:()=>{},
 call_new:(p,n,s,m,fn,x,err,y)=>{
  assert.equal(hex(view().subarray(p,p+n)),'00000000000000020101');
  assert.equal(view().subarray(s,s+m).toString(),'query_encoded_blocks');
  assert.equal(x+y,0);pending={fn,err};
 },
 call_data_append:(p,n)=>assert.equal(hex(view().subarray(p,p+n)),hex(want)),
 call_perform:()=>{attempt++;return 0},
 msg_arg_data_size:()=>body.length,msg_arg_data_copy:(p,i,n)=>view().set(body.subarray(i,i+n),p)
}});
const api=inst.exports,view=()=>Buffer.from(api.memory.buffer);
assert.ok(!Object.keys(api).some(x=>x.startsWith('canister_update')));
function progress(){out=[];api['canister_query progress']();return Buffer.from(IDL.decode([IDL.Vec(IDL.Nat8)],Buffer.concat(out))[0])}
function step(){
 clock=alarm;alarm=cost=0n;api.canister_global_timer();
}
api.canister_init();
const initial=progress();
assert.equal(initial.length,1321);
assert.equal(hex(initial.subarray(0,32)),manifest.pins);
assert.equal(hex(data),await digest(initial.slice(0,784)));
assert.ok(initial.slice(32,784).every(x=>!x));
if(direct){
while(alarm&&!pending)step();
assert.equal(attempt,1);assert.ok(pending);
console.log('One ledger call after reading the first claim.',Object.keys(api));
if(process.argv.includes('--reject')){
 api.__indirect_function_table.get(pending.err)(0);
 while(alarm){step();api.__indirect_function_table.get(pending.err)(0)}
 assert.equal(attempt,3);assert.equal(progress().readUInt32LE(128),3);
 assert.ok(progress().slice(144,784).every(x=>!x));
 console.log('Bounded retries passed. No proposal released.');process.exit(0);
}
body=Buffer.from(wire);
if(process.argv.includes('--alter'))body[Math.floor(body.length/2)]^=1;
if(process.argv.includes('--truncate'))body=body.subarray(0,body.length-16);
api.__indirect_function_table.get(pending.fn)(0);
 }else{
   assert.ok(!WebAssembly.Module.imports(src).some(x=>x.name.startsWith('call_')));
   while(alarm&&!progress().readUInt32LE(128))step();
 }
const start=progress();
if(process.argv.includes('--alter')||process.argv.includes('--truncate')){
 assert.equal(start.readUInt32LE(128),4);assert.equal(alarm,0n);
 assert.ok(start.slice(144,784).every(x=>!x));console.log('Corrupt evidence stopped.');process.exit(0);
}
assert.equal(start.readUInt32LE(128),1);
assert.equal(hex(start.slice(32,64)),manifest.tip);
assert.equal(hex(start.slice(64,96)),manifest.projection);
console.log('Ledger accepted. Projection matched.');
let seen=0,n=0;
while(alarm){
 assert.ok(++n<40*list.length);step();
 const b=progress();
 assert.equal(b.length,1321);assert.deepEqual(b.subarray(808),Buffer.alloc(513,42));
 assert.equal(await digest(b.subarray(0,784)),hex(data));
 while(seen<b.readUInt32LE(784)){
    const j=144+16*seen;
    assert.equal(b[j+5],1);
    assert.deepEqual([b[j],b[j+1],b[j+3]],list[seen].slice(0,3),'Mismatch at '+seen);
    seen++;
 }
 if(n===12)console.log('Policy grid hash',hex(b.slice(96,128)));
}
assert.equal(seen,list.length);assert.equal(attempt,direct?1:0);
const last=progress();api.canister_global_timer();assert.deepEqual(progress(),last);assert.equal(alarm,0n);
const {record,run}=await import('../investigate33/replay.mjs');
assert.deepEqual(last.subarray(0,784),Buffer.from(record(await run(),40,2,direct?1:0)));
console.log('All',seen,'investigations and the policy search matched after',n,'simulated ticks.');
