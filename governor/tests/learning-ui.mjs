import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startLearning} from '../ui/learning.mjs';
import {unpack} from '../learning/archive.mjs';
import {collect} from '../learning/score.mjs';
const data=unpack(JSON.parse(read('learning/reports/opening.json','utf8')));
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?learning'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.eleven-entry').getAttribute('href'),'/?learning');
const live=process.argv.includes('--live');
let file,fail=false;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startLearning(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():data});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proofs17').textContent,/verified receipt/);
 $('past17').click();
 assert.equal(d.querySelectorAll('#board17 tr').length,11);
 assert.equal($('select17').options.length,58);
 assert.match($('basis17').textContent,/13 releases · 1 incident/);
 assert.match($('board17').textContent,/0.02926359/);
 assert.match($('record17').textContent,/145764.*1.34%.*0.89%/);
 assert.equal(d.querySelectorAll('#record17 .refs17 a').length,10);
 assert.equal(d.querySelectorAll('#record17 .eforecasts>div').length,11);
 assert.equal(d.querySelectorAll('#chart17 button').length,13);
 for(const [i,b] of Array.from($('chart17').children).entries()){
   b.click();assert.equal(b.getAttribute('aria-pressed'),'true');
   assert.ok($('active17').textContent.includes($('select17').value));
 }
 for(const o of $('select17').options){
   $('select17').value=o.value;$('select17').onchange();
   assert.doesNotMatch($('record17').textContent,/undefined|NaN/);
   assert.equal(d.querySelectorAll('#record17 .eforecasts>div').length,11);
 }
 $('short17').children[1].click();assert.match($('record17').textContent,/144192.*Unchanged/);
 $('short17').children[2].click();assert.match($('record17').textContent,/144962.*8.14%.*Reversal observed/);
 $('short17').children[3].click();assert.match($('record17').textContent,/144973.*8.04%.*Reversal observed/);
 $('csv17').click();assert.ok(file.size>5000);
 $('live17').click();assert.equal($('live17').getAttribute('aria-pressed'),'true');
 if(!live){
   assert.equal($('select17').options.length,0);
   assert.doesNotMatch($('board17').textContent,/0.02926359/);
   assert.equal($('chart17').children.length,0);assert.ok($('csv17').disabled);
   assert.doesNotMatch($('bins17').textContent,/[1-9]/);
 }
 fail=true;const old=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=old}
 assert.match($('error').textContent,/previous verified/);
 console.log('Eleven-way dashboard verified',live?'on ICP':'with archived receipts');
}finally{w.close()}
