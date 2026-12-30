import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startStateful} from '../ui/stateful.mjs';
import {unpack} from '../stateful/archive.mjs';
import {collect} from '../stateful/score.mjs';
const data=unpack(JSON.parse(read('stateful/reports/opening.json','utf8')));
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?stateful'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.nine-entry').getAttribute('href'),'/?stateful');
const live=process.argv.includes('--live');
let file,fail=false;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startStateful(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():data});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proofs15').textContent,/13 of 13/);
 $('past15').click();
 assert.equal(d.querySelectorAll('#board15 tr').length,9);
 assert.equal($('select15').options.length,58);
 assert.match($('basis15').textContent,/13 releases · 1 incident/);
 assert.match($('board15').textContent,/0.02932956/);
 assert.match($('record15').textContent,/144660/);
 assert.equal(d.querySelectorAll('.rail14 button').length,18);
 assert.match(d.querySelector('.trace14').textContent,/585 → 585/);
 d.querySelectorAll('.rail14 button')[17].click();
 assert.match(d.querySelector('.trace14').textContent,/Step 9.*Fixed order/);
 assert.match($('totals15').textContent,/1 \/ 18.*2 \/ 18.*3 \/ 18.*3 \/ 18/);
 assert.match($('variants15').textContent,/39 \/ 39.*39 \/ 39/);
 assert.equal($('brief15').options.length,18);
 const buttons=d.querySelectorAll('#unique15 button');
 assert.equal(buttons.length,6);
 for(const [i,b] of [...buttons].entries()){
   b.click();assert.ok($('inspect15').open);
   assert.match($('example15').textContent,i<3?/Phase 15 AI.*Step 5.*Phase 15 fixed.*No/:/Phase 15 AI.*No.*Phase 15 fixed.*Step 5/);
 }
 $('short15').children[1].click();assert.match($('record15').textContent,/144756/);
 $('short15').children[2].click();assert.match($('record15').textContent,/Warning inherited from Phase 12/);
 assert.match($('record15').textContent,/Fallback prompt/);
 assert.match($('record15').textContent,/8.14%/);
 $('short15').children[3].click();assert.match($('record15').textContent,/145003/);
 for(const o of $('select15').options){
   $('select15').value=o.value;$('select15').onchange();
   assert.doesNotMatch($('record15').textContent,/undefined|NaN/);
 }
 $('csv15').click();assert.ok(file.size>5000);
 $('live15').click();assert.equal($('live15').getAttribute('aria-pressed'),'true');
 if(!live){assert.equal($('select15').options.length,0);assert.doesNotMatch($('board15').textContent,/0.02932956/)}
 fail=true;const old=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=old}
 assert.match($('error').textContent,/previous verified/);
 console.log('Nine-way dashboard verified',live?'on ICP':'with archived receipts');
}finally{w.close()}
