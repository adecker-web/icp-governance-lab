import {PocketIcServer,PocketIc} from '@dfinity/pic';
import {resolve} from 'node:path';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import assert from 'node:assert/strict';
const kernel=JSON.parse(read('build/127/adapter.json'));
const wasm=read('build/127/timer.wasm'), runs=[];
const server=await PocketIcServer.start({binPath:resolve('build/127/pocket-ic')});
try{
 const pic=await PocketIc.create(server.getUrl());
 try{
  for(const {bits,fit,mid,end} of kernel.records){
   const canisterId=await pic.createCanister();
   const data=read('build/127/data'+bits+'.bin');assert.equal(hash(data),fit);
   const arg=Buffer.concat([Buffer.from([bits,0,0,0]),data]);
   const view=async n=>{
    const b=Buffer.from(await pic.queryCall({canisterId,method:'read',arg:new Uint8Array()}));
    assert.equal(b.length,9580);assert.equal(b.readUInt32LE(),127);assert.equal(b.readUInt32LE(4),bits);
    assert.equal(b.readUInt32LE(264),n);return b;
   };
   await pic.installCode({wasm,canisterId,arg});
   await view(0);
   for(let n=1;n<=32;n++){
    await pic.advanceTime(1100);await pic.tick(2);
    if([1,16,32].includes(n)){
     const before=await view(n);
     if(n===16)assert.equal(hash(before.subarray(264)),mid);
     await pic.upgradeCanister({wasm,canisterId});
     assert.deepEqual(await view(n),before);
    }
   }
   const b=await view(32);
   assert.equal(hash(b.subarray(264)),end);
   await pic.advanceTime(3000);await pic.tick(3);assert.deepEqual(await view(32),b);
   const counts=Array.from({length:32},(_,i)=>Number(b.readBigUInt64LE(8+i*8)));
   assert(counts.every(n=>n>0&&Number.isSafeInteger(n)));
   const result={bits,bytes:wasm.length,wasm:hash(wasm),checkpoint:end,stableBytes:264+9316+data.length,
    upgrades:[1,16,32],calls:counts.length,peak:Math.max(...counts),total:counts.reduce((a,b)=>a+b),counts};
   runs.push(result);console.log('Timer, upgrades, stable recovery and final bytes agree',bits,result.peak,result.total);
  }
 }finally{await pic.tearDown()}
}finally{await server.stop()}
write('build/127/timers.json',JSON.stringify(runs)+'\n');
if(process.argv.includes('--verify'))assert.deepEqual(runs,JSON.parse(read('risk127/timers.json')));
