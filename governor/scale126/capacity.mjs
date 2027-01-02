import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
const width=Number(process.argv[2]),base='build/126/'+width+'/';
const ref=JSON.parse(read(base+'reference.json'));
const pocket=process.argv.includes('--pic');
const code=read(base+(pocket?'pocket':'local')+'.wasm');
async function run(call){
 let seq=0,phase=0,completed=0,state;
 const cost=[],steps=[];
 while(phase!==12){
  const before=phase;
  state=Buffer.from(await call(seq));
  assert.equal(state.length,32);assert.equal(state.readUInt32LE(),++seq);assert(seq<200);
  phase=state.readUInt32LE(4);
  if(pocket)cost.push([before,Number(state.readBigUInt64LE(24))]);
  if(state.readUInt32LE(8)>completed){
   const row=[12,16,20].map(i=>state.readUInt32LE(i));
   assert.deepEqual(row,ref.steps[completed++]);steps.push(row);
   console.log('Matched update',width,completed,seq,row);
  }
  if(seq===1||phase!==before&&phase===3||phase===12){
   for(const n of [seq-1,seq+1])assert(state.subarray(0,24).equals(Buffer.from(await call(n)).subarray(0,24)));
  }
 }
 assert.equal(completed,2);assert.deepEqual(steps,ref.steps);
 assert(state.subarray(0,24).equals(Buffer.from(await call(seq)).subarray(0,24)));
 return {calls:seq,cost};
}
if(!pocket){
 let mod,arg,answer;
 const mem=()=>mod.exports.memory.buffer;
 const ic0={performance_counter:()=>0n,msg_arg_data_size:()=>4,
  msg_arg_data_copy:p=>new DataView(mem()).setUint32(p,arg,true),
  msg_reply_data_append:(p,n)=>{answer=Buffer.from(new Uint8Array(mem(),p,n))},msg_reply:()=>{}};
 mod=new WebAssembly.Instance(new WebAssembly.Module(code),{ic0});
 mod.exports.canister_init();
 const {calls}=await run(n=>{arg=n;mod.exports['canister_update step']();return answer});
 const sha=createHash('sha256'),start=mod.exports.address()>>>0,size=ref.parameters*4;
 for(let i=0;i<size;i+=16777216)sha.update(new Uint8Array(mem(),start+i,Math.min(16777216,size-i)));
 assert.equal(sha.digest('hex'),ref.sha256);
 const local={...ref,calls,heap:mem().byteLength};
 write(base+'local.json',JSON.stringify(local)+'\n');
 console.log('All final weight bytes match',width,ref.sha256);
}else{
 const {PocketIcServer,PocketIc}=await import('@dfinity/pic');
 const server=await PocketIcServer.start({binPath:resolve('build/126/pocket-ic')});
 try{
  const pic=await PocketIc.create(server.getUrl());
  try{
   // The 11,200 fixture exceeded the 3 GiB default on install. Simulator only.
   const canisterId=await pic.createCanister({cycles:50000000000000n,...(width===11200?{wasmMemoryLimit:4294967296n}:{})});
   await pic.installCode({canisterId,wasm:code});
   const {calls,cost}=await run(async n=>{
    const arg=Buffer.alloc(4);arg.writeUInt32LE(n);
    return pic.updateCall({canisterId,method:'step',arg});
   });
   const local=JSON.parse(read(base+'local.json'));
   assert.equal(calls,local.calls);
   assert(cost.every(v=>v[1]>0));
   const record={...local,wasm:createHash('sha256').update(code).digest('hex'),cost};
   console.log('CAPACITY126 '+JSON.stringify(record));
  }finally{await pic.tearDown()}
 }finally{await server.stop()}
}
