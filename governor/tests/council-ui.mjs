import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startCouncil} from '../ui/council.mjs';
import {unpack} from '../council/archive.mjs';
import {collect} from '../council/score.mjs';
const data=unpack(JSON.parse(read('council/reports/opening.json','utf8')));
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?council'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.ten-entry').getAttribute('href'),'/?council');
const live=process.argv.includes('--live');
let file,fail=false;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startCouncil(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():data});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proofs16').textContent,/13 of 13/);
 $('past16').click();
 assert.equal(d.querySelectorAll('#board16 tr').length,10);
 assert.equal($('select16').options.length,58);
 assert.match($('basis16').textContent,/13 releases · 1 incident/);
 assert.match($('board16').textContent,/0.02932956/);
 assert.match($('record16').textContent,/144660/);
 assert.equal(d.querySelectorAll('.rail14 button').length,18);
 assert.match(d.querySelector('.trace14').textContent,/960 → 960/);
 d.querySelectorAll('.rail14 button')[17].click();
 assert.match(d.querySelector('.trace14').textContent,/Step 9.*Trigram/);
 assert.match($('totals16').textContent,/8 \/ 24.*23 \/ 24.*24 \/ 24/);
 assert.match($('record16').textContent,/Trigram ranked.*Lexical ranked/);
 assert.equal($('brief16').options.length,24);
 assert.match($('example16').textContent,/snapshot write.*Revised to Timer → Store/);
 for(const o of $('brief16').options){
   $('brief16').value=o.value;$('brief16').onchange();
   assert.doesNotMatch($('example16').textContent,/undefined|NaN/);
   assert.match($('example16').textContent,/After peer review.*Caught/);
 }
 $('cuts16').children[1].click();
 assert.doesNotMatch($('example16').textContent,/Revised to/);
 $('cuts16').children[0].click();assert.equal($('brief16').selectedIndex,11);
 $('short16').children[1].click();assert.match($('record16').textContent,/144756/);
 $('short16').children[2].click();assert.match($('record16').textContent,/Warning inherited from Phase 12/);
 assert.match($('record16').textContent,/Fallback prompt/);
 assert.match($('record16').textContent,/8.14%/);
 $('short16').children[3].click();assert.match($('record16').textContent,/145003/);
 for(const o of $('select16').options){
   $('select16').value=o.value;$('select16').onchange();
   assert.doesNotMatch($('record16').textContent,/undefined|NaN/);
 }
 $('csv16').click();assert.ok(file.size>5000);
 $('live16').click();assert.equal($('live16').getAttribute('aria-pressed'),'true');
 if(!live){assert.equal($('select16').options.length,0);assert.doesNotMatch($('board16').textContent,/0.02932956/)}
 fail=true;const old=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=old}
 assert.match($('error').textContent,/previous verified/);
 console.log('Ten-way dashboard verified',live?'on ICP':'with archived receipts');
}finally{w.close()}
