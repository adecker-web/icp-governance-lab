import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {requests,paths} from './fixtures.mjs';
const mode=process.argv[2]||'saved';
const saved=mode==='collect'?null:JSON.parse(readFileSync('causal84/opening.json'));
if(saved){
 const x=await verify(saved);
 console.log('Saved checkpoint',x.opened,x.scans,x.rows.length);
 await assert.rejects(verify({...saved,proof:saved.code}));
 await assert.rejects(verify({...saved,wire:saved.wire+'0'}));
}
if(mode!=='saved'){
 const lab=await live(saved?.id??process.argv[3]),{meta}=lab;
 console.log('Lab',lab.receipt.id,meta.seen,'scans',meta.scans,'failures',meta.failures,'forecasts',meta.rows.length);
 for(const [key,rows,n] of [['review',requests,24],['effects',paths,12]])
  for(let i=0;i<rows.length;i+=n)await lab[key](rows.slice(i,i+n));
 await lab.predict(Array.from({length:31},(_,i)=>i));
 console.log('Verified',requests.length,'controlled requests and',paths.length,'response tests');
 if(mode==='collect')save('opening',lab.receipt);
 if(mode==='live')save('current',lab.receipt);
}
