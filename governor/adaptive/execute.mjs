// The only executable workload is the local fixture matched to a public digest.
import {PocketIc,PocketIcServer} from '@dfinity/pic';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const wasm=read('build/14/workloads.wasm');
export const fixture=createHash('sha256').update(wasm).digest('hex');
assert.equal(fixture,read('adaptive/workloads.sha256','utf8').trim());
const word=n=>{const x=Buffer.alloc(4);x.writeUInt32LE(n);return x};
const cast=b=>{assert.equal(b.length,4);return Buffer.from(b).readUInt32LE()};
export async function once(url,ops,shape){
 const p=await PocketIc.create(url);
 try{
   await p.setTime(1790000000000);
   const canisterId=await p.createCanister(),peer=await p.createCanister();
   for(const id of [canisterId,peer])await p.installCode({canisterId:id,wasm});
   const step=(method,arg=new Uint8Array())=>p.updateCall({canisterId,method,arg});
   const inspect=method=>p.queryCall({canisterId,method});
   let seed=100+shape;
   assert.equal(cast(await step('store',word(seed))),seed);
   const trace=[];
   for(const op of ops){
     let reply;
     switch(op){
       case 0: reply=cast(await step('store',word(seed)));break;
       case 1:{
         const b=Buffer.from(await step('compute',word(3000*(shape+1))));
         assert.equal(b.length,12);reply=b.readUInt32LE();break;
       }
       case 2:{
         const initial=cast(await step('arm',word(shape+1)));
         await p.advanceTime(1000*(shape+1));await p.tick(2);
         const early=cast(await inspect('ticks'));
         await p.advanceTime(2000);await p.tick(3);
         reply=100*initial+10*early+cast(await inspect('ticks'));break;
       }
       case 3:reply=cast(await step('forward',Buffer.concat([word(seed),peer.toUint8Array()])));break;
       case 4:reply=cast(await step('touch',word(12*(shape+1)-1)));break;
       case 5:reply=cast(await step('record',word(seed)));break;
       case 6:await p.upgradeCanister({canisterId,wasm});reply=0;break;
       default:throw Error('Unknown action');
     }
     const stable=cast(await inspect('read')),state=cast(await inspect('result')),ticks=cast(await inspect('ticks'));
     trace.push(reply,stable,state,ticks);
     seed=(seed*31+reply%997+stable+state+ticks)%1000+100;
   }
   return trace;
 }finally{await p.tearDown()}
}
export async function measure(rev,plan){
 assert.match(rev,/^[0-9a-f]{40}$/);
 const server=await PocketIcServer.start({binPath:resolve('build/13/runtime',rev,'pocket-ic')});
 try{
   const result=[];
   for(const actions of [plan.adaptive,plan.control]){
     const runs=[];
     for(let i=0;i<3;i++)runs.push(await once(server.getUrl(),actions,plan.shape));
     result.push(runs);
   }
   return result;
 }finally{await server.stop()}
}
