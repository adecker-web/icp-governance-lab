import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {probes} from './fixtures.mjs';
const mode=process.argv[2]||'saved';
const saved=mode==='collect'?null:JSON.parse(readFileSync('drafts82/opening.json'));
if(saved){
 console.log('Saved Lab module and checkpoint',await verify(saved));
 await assert.rejects(verify({...saved,proof:saved.code}));
}
if(mode!=='saved'){
 const lab=await live(saved?.id??process.argv[3]);
 const actual=await lab.propose(probes);
 assert.equal(actual.length,probes.length);
 console.log('Live Lab',lab.receipt.id,lab.seen,actual.length,'controls');
 if(mode==='collect')save('opening',lab.receipt);
}
