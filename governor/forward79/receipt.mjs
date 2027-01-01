import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {stamp} from './model.mjs';
const mode=process.argv[2]||'saved';
const saved=mode==='collect'?null:JSON.parse(readFileSync('forward79/opening.json'));
if(saved){
 const x=await verify(saved);
 console.log('Saved IC evidence',saved.id,stamp(x.opened),stamp(x.seen),'bad receipts',x.invalid);
 assert.equal(x.invalid,0);
 await assert.rejects(verify({...saved,wire:saved.wire.replace('9058','9059')}));
 await assert.rejects(verify({...saved,proof:saved.code}));
 await assert.rejects(verify(saved,{id:saved.id,wire:saved.wire+'X'}));
 if(saved.archive.length)assert.equal((await verify({...saved,archive:[{...saved.archive[0],size:1}]})).invalid,1);
}
if(mode!=='saved'){
 const r=await live(saved?.id??process.argv[3],saved);
 console.log(stamp(r.seen),r.receipt.id,r.meta);
 console.log('Ledger',r.opened,r.receipt.wire.length,r.rows.length,'individual',r.skips.length,'skipped',r.gaps.length,'interruptions',r.receipts.length-1,'cached',r.invalid,'invalid');
 console.log('Timing',r.timing,'Field',r.field,'Membership',r.paired);
 save(mode==='collect'?'opening':'current',r.receipt);
 assert.ok(r.meta.scans>0&&!r.meta.note&&r.meta.high>=r.high&&r.meta.clock-r.meta.last<180);
 assert.equal(r.invalid,0);
}
