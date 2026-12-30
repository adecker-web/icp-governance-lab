// The only executable workload is the local fixture matched to a public digest.
import {PocketIc,PocketIcServer} from '@dfinity/pic';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const wasm=read('build/13/workloads.wasm');
export const fixture=createHash('sha256').update(wasm).digest('hex');
assert.equal(fixture,read('differential/workloads.sha256','utf8').trim());
const word=n=>{const x=Buffer.alloc(4);x.writeUInt32LE(n);return x};
const cast=b=>{assert.equal(b.length,4);return Buffer.from(b).readUInt32LE()};
export async function once(url,shape){
 const p=await PocketIc.create(url);
 try{
   await p.setTime(1790000000000);
   const canisterId=await p.createCanister(),peer=await p.createCanister();
   for(const id of [canisterId,peer])await p.installCode({canisterId:id,wasm});
   const step=(method,arg=new Uint8Array())=>p.updateCall({canisterId,method,arg});
   const inspect=method=>p.queryCall({canisterId,method});
   const value=137+shape;
   const pre=cast(await step('store',word(value)));
   await p.upgradeCanister({canisterId,wasm});
   const stable=cast(await inspect('read'));
   const calc=Buffer.from(await step('compute',word(3000*(shape+1))));
   assert.equal(calc.length,12);
   const counter=Number(calc.readBigUInt64LE(4));
   const initial=cast(await step('arm',word(shape+1)));
   await p.advanceTime(1000*(shape+1));await p.tick(2);
   const early=cast(await inspect('ticks'));
   await p.advanceTime(2000);await p.tick(3);
   const late=cast(await inspect('ticks'));
   const routed=cast(await step('forward',Buffer.concat([word(value),peer.toUint8Array()])));
   await p.tick(2);const start=await p.getCyclesBalance(canisterId);
   const heap=cast(await step('touch',word(12*(shape+1)-1)));
   await p.tick(2);const cycles=Number(start-await p.getCyclesBalance(canisterId));
   const a=cast(await step('record',word(value))),b=cast(await inspect('result'));
   return [[pre,stable],[calc.readUInt32LE(),counter],[initial,early,late],[routed],[heap,cycles],[a,b]];
 }finally{await p.tearDown()}
}
export async function measure(rev,shapes=[0,1,2],n=3){
 assert.match(rev,/^[0-9a-f]{40}$/);
 const s=await PocketIcServer.start({binPath:resolve('build/13/runtime',rev,'pocket-ic')});
 try{
   const results={};
   for(const shape of shapes){
     const rows=[];
     for(let i=0;i<n;i++)rows.push(await once(s.getUrl(),shape));
     results[shape]=rows;
   }
   return results;
 }finally{await s.stop()}
}
