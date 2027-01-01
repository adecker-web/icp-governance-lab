import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
const mode=process.argv[2]??'saved',past=mode==='collect'?null:JSON.parse(readFileSync('adaptive81/opening.json'));
if(past){
 const r=await verify(past);
 console.log('Saved',past.id,r.seen,r.scans,r.checks);
 await assert.rejects(verify({...past,wire:past.wire+'0'}));
 await assert.rejects(verify({...past,code:past.proof}));
}
if(!past||mode==='live'){
 const {meta,receipt}=await live(past?.id??process.argv[3]);
 console.log('Public snapshot',receipt.id,meta);
 if(past){
  const prior=await verify(past);assert.equal(meta.opened,prior.opened);assert.ok(meta.scans>=prior.scans);
 }
 save(past?'current':'opening',receipt);
 assert.ok(meta.scans&&meta.healthy);
 assert.deepEqual(meta.checks,[3,6,1]);
}
