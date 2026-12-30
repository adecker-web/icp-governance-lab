import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startAdaptive} from '../ui/adaptive.mjs';
import {unpack} from '../adaptive/archive.mjs';
import {collect} from '../adaptive/score.mjs';
const data=unpack(JSON.parse(read('adaptive/reports/opening.json','utf8')));
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?adaptive'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.eight-entry').getAttribute('href'),'/?adaptive');
const live=process.argv.includes('--live');
let file,fail=false;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startAdaptive(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():data});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proofs14').textContent,/13 of 13/);
 $('past14').click();
 assert.equal(d.querySelectorAll('#board14 tr').length,8);
 assert.equal($('select14').options.length,58);
 assert.match($('basis14').textContent,/13 releases · 1 incident/);
 assert.match($('board14').textContent,/0.02932956/);
 assert.match($('record14').textContent,/144660/);
 assert.equal(d.querySelectorAll('.rail14 button').length,18);
 assert.match(d.querySelector('.trace14').textContent,/314 → 314/);
 d.querySelectorAll('.rail14 button')[17].click();
 assert.match(d.querySelector('.trace14').textContent,/Step 9.*Fixed order/);
 assert.match($('totals14').textContent,/19 \/ 39.*24 \/ 39/);
 $('short14').children[1].click();assert.match($('record14').textContent,/144756/);
 $('short14').children[2].click();assert.match($('record14').textContent,/Warning inherited from Phase 12/);
 assert.match($('record14').textContent,/Fallback prompt/);
 assert.match($('record14').textContent,/8.14%/);
 $('short14').children[3].click();assert.match($('record14').textContent,/145003/);
 for(const o of $('select14').options){
   $('select14').value=o.value;$('select14').onchange();
   assert.doesNotMatch($('record14').textContent,/undefined|NaN/);
 }
 $('csv14').click();assert.ok(file.size>5000);
 $('live14').click();assert.equal($('live14').getAttribute('aria-pressed'),'true');
 if(!live){assert.equal($('select14').options.length,0);assert.doesNotMatch($('board14').textContent,/0.02932956/)}
 fail=true;const old=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=old}
 assert.match($('error').textContent,/previous verified/);
 console.log('Eight-way dashboard verified',live?'on ICP':'with archived receipts');
}finally{w.close()}
