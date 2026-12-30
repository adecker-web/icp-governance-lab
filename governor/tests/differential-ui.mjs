import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startDifferential} from '../ui/differential.mjs';
import {unpack} from '../differential/archive.mjs';
import {collect} from '../differential/score.mjs';
const data=unpack(JSON.parse(read('differential/reports/opening.json','utf8')));
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?differential'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.seven-entry').getAttribute('href'),'/?differential');
const live=process.argv.includes('--live');
let file,fail=false;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startDifferential(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():data});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proofs13').textContent,/13 of 13/);
 $('past13').click();
 assert.equal(d.querySelectorAll('#board13 tr').length,7);
 assert.equal($('select13').options.length,58);
 assert.match($('basis13').textContent,/13 releases · 1 incident/);
 assert.match($('board13').textContent,/0.02932956/);
 assert.match($('record13').textContent,/144738/);
 assert.match($('record13').textContent,/7,102,823/);
 assert.equal(d.querySelectorAll('.row13').length,7);
 assert.equal(d.querySelectorAll('.picked13').length,2);
 assert.equal(d.querySelectorAll('.round13').length,6);
 assert.match($('balance13').textContent,/24 \/ 72/);
 assert.match($('record13').textContent,/1.64%/);
 $('short13').children[1].click();assert.match($('record13').textContent,/144667/);
 $('short13').children[2].click();assert.match($('record13').textContent,/Warning inherited from Phase 12/);
 assert.match($('record13').textContent,/8.14%/);
 $('short13').children[3].click();assert.match($('record13').textContent,/145003/);
 assert.doesNotMatch($('control13').textContent,/undefined/);
 $('csv13').click();assert.ok(file.size>2400);
 $('live13').click();assert.equal($('live13').getAttribute('aria-pressed'),'true');
 if(!live){assert.equal($('select13').options.length,0);assert.doesNotMatch($('board13').textContent,/0.02932956/)}
 fail=true;const old=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=old}
 assert.match($('error').textContent,/previous verified/);
 console.log('Seven-way dashboard verified',live?'on ICP':'with archived receipts');
}finally{w.close()}
