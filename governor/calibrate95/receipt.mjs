import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {probes as controls} from './controls.mjs';
const mode=process.argv[2]||'saved';
const saved=mode==='collect'?null:JSON.parse(readFileSync('calibrate95/opening.json'));
if(saved){
 const x=await verify(saved);
 console.log('Saved checkpoint',x.seen,x.tag);
 await assert.rejects(verify({...saved,proof:saved.code}));
 await assert.rejects(verify({...saved,wire:saved.wire+'0'}));
}
if(mode!=='saved'){
 const lab=await live(saved?.id??process.argv[3]);
 console.log('Lab',lab.meta);
 for(let i=0;i<controls.length;i+=16)await lab.predict(controls.slice(i,i+16));
 console.log('Verified',controls.length,'controls');
 save(mode==='collect'?'opening':'current',lab.receipt);
}
