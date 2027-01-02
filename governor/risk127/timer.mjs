import {PocketIcServer,PocketIc} from '@dfinity/pic';
import {resolve} from 'node:path';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {hash} from '../proof112/io.mjs';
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
const kernel=JSON.parse(read('build/127/adapter.json'));
const wasm=read('build/127/'+(split?'partial':'timer')+'.wasm'), runs=[];
const upgrades=split?[1,31,32,63,64]:[1,16,32];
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
    checkCursor(b,n);assert.equal(b.readUInt32LE(4),bits);
    return b;
   };
   await pic.installCode({wasm,canisterId,arg});
   await view(0);
   for(let n=1;n<=32*steps;n++){
    await pic.advanceTime(1100);await pic.tick(2);
    if(upgrades.includes(n)){
     const before=await view(n);
     if(n===16*steps)assert.equal(hash(before.subarray(offset)),mid);
     await pic.upgradeCanister({wasm,canisterId});
     assert.deepEqual(await view(n),before);
    }
   }
   const b=await view(32*steps);
   assert.equal(hash(b.subarray(offset)),end);
   await pic.advanceTime(3000);await pic.tick(3);assert.deepEqual(await view(32*steps),b);
   const counts=Array.from({length:32*steps},(_,i)=>Number(b.readBigUInt64LE(8+i*8)));
   assert(counts.every(n=>n>0&&Number.isSafeInteger(n)));
   const result={bits,bytes:wasm.length,wasm:hash(wasm),checkpoint:end,stableBytes:offset+9316+data.length,
    upgrades,calls:counts.length,peak:Math.max(...counts),total:counts.reduce((a,b)=>a+b),counts};
   runs.push(result);console.log('Timer, upgrades, stable recovery and final bytes agree',bits,result.peak,result.total);
  }
 }finally{await pic.tearDown()}
}finally{await server.stop()}
const out=split?'partial.json':'timers.json';
write('build/127/'+out,JSON.stringify(runs)+'\n');
if(process.argv.includes('--verify'))assert.deepEqual(runs,JSON.parse(read('risk127/'+out)));
