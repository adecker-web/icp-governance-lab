import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {probes,recoveries} from './fixtures.mjs';
const mode=process.argv[2]||'saved';
const saved=mode==='collect'?null:JSON.parse(readFileSync('replan83/opening.json'));
if(saved){
 const x=await verify(saved);
 console.log('Saved checkpoint',x.opened,x.scans,x.rows.length);
 await assert.rejects(verify({...saved,proof:saved.code}));
 await assert.rejects(verify({...saved,wire:saved.wire+'0'}));
}
if(mode!=='saved'){
 const lab=await live(saved?.id??process.argv[3]),{meta}=lab;
 console.log('Lab',lab.receipt.id,meta.seen,'scans',meta.scans,'failures',meta.failures,'forecasts',meta.rows.length);
 for(const [key,rows,n] of [['advise',probes,24],['recover',recoveries,12]])
  for(let i=0;i<rows.length;i+=n)await lab[key](rows.slice(i,i+n));
 console.log('Verified',probes.length,'controlled requests and',recoveries.length,'recovery tests');
 if(mode==='collect')save('opening',lab.receipt);
 if(mode==='live')save('current',lab.receipt);
}
