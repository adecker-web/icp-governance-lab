import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync} from 'node:fs';
import {Principal} from '@icp-sdk/core/principal';
import {digest,hex} from '../economics/format.mjs';
import {worker,unpack} from './departments41.mjs';
import {teams,expected,alteredMask} from '../swarm41/dockets.mjs';
import targets from '../swarm41/departments.json' with {type:'json'};
import manifest from '../expert42/manifest.json' with {type:'json'};
import features from '../expert42/features.json' with {type:'json'};
import outputs from '../expert42/outputs.json' with {type:'json'};
const wasm=read('deploy/expert42/expert42.wasm');
assert.equal(await digest(wasm),manifest.wasm);
// Expose the existing indirect callback table to the local host. Leave the deployed file and code sections unchanged.
function testModule(b){
 let i=8;
 while(i<b.length){
   const tag=b[i++];let size=0,p=0;
   do{size|=(b[i]&127)<<p;p+=7}while(b[i++]>127);
   if(tag===7){
     const item=Buffer.from([2,99,98,1,0]);
     assert.ok(size+item.length<128&&b[i]<127&&b[i-1]===size);
     return new WebAssembly.Module(Buffer.concat([b.subarray(0,i-1),Buffer.from([size+item.length,b[i]+1]),b.subarray(i+1,i+size),item,b.subarray(i+size)]));
   }
   i+=size;
 }
 throw Error('Missing exports');
}
const mod=testModule(wasm);
const w=await Promise.all(teams.map((_,j)=>worker(j)));
const ids=teams.map(t=>targets[t.name]);
let clock=1000000000n,alarm=0n,cost=0n,leaf,out=[],packet,batch=[],input;
const span=(i,n)=>Buffer.from(api.memory.buffer,i,n);
const inst=new WebAssembly.Instance(mod,{ic0:{
 time:()=>clock,global_timer_set:t=>{const old=alarm;alarm=t;return old},
 performance_counter:()=>cost+=240000000n,
 data_certificate_present:()=>1,data_certificate_size:()=>513,
 data_certificate_copy:(d,off,n)=>{assert.equal(off,0);span(d,n).fill(42)},
 certified_data_set:(o,n)=>{leaf=Buffer.from(span(o,n))},
 msg_reply_data_append:(o,n)=>out.push(Buffer.from(span(o,n))),msg_reply:()=>{},
 call_new:(p,n,m,k,ok,a,err,e)=>{
   const id=Principal.fromUint8Array(span(p,n)).toText(),j=ids.indexOf(id),method=span(m,k).toString();
   assert.ok(j>=0&&a===e&&a%7===j&&method===(a<7?'review':'challenge'));
   packet={j,method,ok,a,err,args:[]};
 },
 call_data_append:(o,n)=>packet.args.push(Buffer.from(span(o,n))),
 call_perform:()=>{batch.push(packet);return 0},
 msg_arg_data_size:()=>input.length,msg_arg_data_copy:(d,s,n)=>{span(d,n).set(input.subarray(s,s+n))}
}});
const api=inst.exports;
async function progress(){
 out=[];api['canister_query progress']();
 const body=unpack(Buffer.concat(out));
 assert.equal(body.length,12248+513);assert.ok(body.subarray(12248).every(x=>x===42));
 assert.equal(await digest(body.subarray(0,12248)),hex(leaf));
 return body.subarray(0,12248);
}
const tick=()=>{clock=alarm;alarm=cost=0n;api.canister_global_timer()};
api.canister_init();
let i=0;
while(!batch.length){
 assert.ok(alarm>clock&&i++<100);tick();
 if(i%5===0)console.log('Timer',i,(await progress()).readUInt32LE(104));
}
assert.equal(batch.length,7);
const snap=Buffer.from(new Uint8Array(api.memory.buffer));
async function step(p,mode){
 input=w[p.j](p.method,Buffer.concat(p.args));
 if(p.method==='review')assert.equal(await digest(unpack(Buffer.concat(p.args))),features[0]);
 if(mode==='malformed')input=input.subarray(0,22);
 api.cb.get(mode==='reject'?p.err:p.ok)(p.a);
}
const first=batch;batch=[];
await step(first[0],'malformed');
assert.equal((await progress()).readUInt32LE(108),4);
Buffer.from(api.memory.buffer).set(snap);
await step(first[3],'reject');tick();
assert.deepEqual(batch.map(p=>p.a),[3]);batch=[];
for(const p of first.slice().reverse())await step(p);
await step(first[3]);tick();
assert.equal(batch.length,7);
for(const p of batch)await step(p);
batch=[];tick();
assert.equal(alarm,0n);
const b=await progress();
assert.equal(b.readUInt32LE(108),3);assert.equal(b.readUInt32LE(124),0);
assert.equal(hex(b.subarray(32,64)),features[0]);
for(let i=0;i<32;i++){
 assert.equal(b.readUInt16LE(152+2*i),expected[i]);
 assert.equal(b.readUInt16LE(216+2*i),expected[i]^alteredMask[i]);
 assert.equal(b.readUInt16LE(280+2*i),alteredMask[i]);
}
for(let i=0;i<48;i++){
 const k=344+i*112;
 const [old,bits,score]=outputs[i];
 assert.equal(b.readBigInt64LE(k),BigInt(score));
 assert.equal(hex(b.subarray(k+8,k+40)),old);
 assert.equal(hex(b.subarray(k+40,k+104)),bits);
}
writeFileSync('build/42/local.bin',b);
console.log('Replayed all eight modules. 14 calls, rejected input, retry, duplicate, reversed replies, prior votes, new scores and flags passed.');
const {decode,run}=await import('../expert42/replay.mjs');
assert.ok(decode(b,await run()).closed);
console.log('All 13 router scores per problem, selected tools, outputs and appeals matched.');
