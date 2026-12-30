import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {startRapid} from '../ui/rapid.mjs';
import {history7} from '../rapid/history.mjs';
import {collect} from '../rapid/data.mjs';
import {END,SETTLE} from '../trial/core.mjs';
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?rapid'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
const past=history7(read('rapid/replay.csv','utf8'));
const fake={items:[],a:{rows:[],clock:1798638250},b:{rows:[],h:{clock:1798638250}},h:{
    opened:1798638078n,finish:BigInt(END),clock:1798638250n,close:BigInt(SETTLE),issues:[],scans:4n,
    lastScan:1798638240n,gaps:0n,missed:0n,unstamped:0n,registry:{read:1798638240n,version:1n,pair:{old:'a'.repeat(40),next:'b'.repeat(40),bp:10000n}},
    econ:[{supply:100000000000000000n,reward:{rounds_since_last_distribution:[1n],actual_timestamp_seconds:1798620000n,
      distributed_e8s_equivalent:0n,total_available_e8s_equivalent:100000000n}}]}};
const live=process.argv.includes('--live');
let off=false;
try{
 await startRapid(d,w,null,null,async()=>{if(off)throw Error('offline');return live?collect():fake},past);
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.equal(d.querySelectorAll('.rsegments button').length,124);
 assert.equal(d.querySelectorAll('.rsegments .false').length,54);
 assert.ok($('detail7').textContent.includes('false alarm'));
 assert.ok($('proposal').href.endsWith('144987'));
 $('forward').click();assert.ok($('proposal').href.endsWith('144991'));
 $('change').value='same';$('change').onchange();assert.ok($('result').textContent.includes('Identical releases'));
 $('change').value='rollback';$('change').onchange();assert.ok($('result').textContent.includes('Compatible'));
 if(live)assert.equal($('proofs').textContent,'6 of 6 replay receipts verified');
 else{
   assert.match($('projection').textContent,/^365 /);
   $('basis').value='actual';$('basis').onchange();assert.match($('projection').textContent,/^0 /);
 }
 console.log($('health').textContent,$('proofs').textContent,$('last').textContent);
 off=true;await $('sync').onclick();assert.equal($('error').hidden,false);
}finally{w.close()}
