// Counter and time are simulated here. All decoder instructions execute in the actual lab binary.
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {IDL} from '@icp-sdk/core/candid';
import prior from '../sgm3/known.json' with {type:'json'};
const fixture=process.argv.includes('--fixture');
const list=['C17','C25','C35'].map(id=>prior[id]);
if(!fixture)list.push(...Object.values(JSON.parse(read('sgm3/blind.json'))));
const src=new WebAssembly.Module(read(fixture?'build/23/fixture.wasm':'build/sgm3.wasm'));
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
assert.deepEqual(data,Buffer.alloc(32));
let seen=0,n=0;
while(alarm){
 clock=alarm;alarm=cost=0n;assert.ok(++n<40*list.length);api.canister_global_timer();
 const b=progress();
 assert.equal(b.length,569);assert.deepEqual(b.subarray(56),Buffer.alloc(513,42));assert.deepEqual(b.subarray(0,32),data);
 while(seen<b.readUInt32LE(32)){
   const row=list[seen],value=(data[seen>>1]>>(4*(seen%2)))&15;
   assert.equal(value,1+row[2]+4*(1+row[8]),'Mismatch at index '+seen);
   seen++;
 }
}
assert.equal(seen,list.length);
const last=progress();api.canister_global_timer();assert.deepEqual(progress(),last);assert.equal(alarm,0n);
console.log('Wasm raw and guarded decisions agree on',seen,'cases after',n,'simulated timer ticks. No update exports or timer left.');
