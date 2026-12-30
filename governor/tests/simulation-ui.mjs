import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startSimulation} from '../ui/simulation.mjs';
import {unpack} from '../simulation/archive.mjs';
import {collect} from '../simulation/score.mjs';
const data=unpack(JSON.parse(read('simulation/reports/opening.json','utf8')));
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?simulation'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.twelve-entry').getAttribute('href'),'/?simulation');
const live=process.argv.includes('--live');
let file,fail=false;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startSimulation(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():data});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proofs18').textContent,/verified receipt/);
 $('past18').click();
 assert.equal(d.querySelectorAll('#board18 tr').length,12);
 assert.equal($('select18').options.length,58);
 assert.match($('basis18').textContent,/13 releases · 1 incident/);
 assert.match($('board18').textContent,/0.02926359/);
 assert.match($('delta18').textContent,/0.00147209.*Worse.*56 advance.*2 stage.*22 stages/);
 assert.match($('record18').textContent,/144973.*Stage.*30%.*5.87%/);
 assert.equal(d.querySelectorAll('#record18 .eforecasts>div').length,12);
 assert.equal(d.querySelectorAll('#matrix18 button').length,9);
 const grid=$('matrix18').querySelectorAll('button');
 for(const b of grid){
   b.click();assert.equal(b.getAttribute('aria-pressed'),'true');
   assert.ok(d.querySelector('.verdict18 strong').textContent.startsWith(b.textContent));
 }
 grid[6].click();
 assert.match($('record18').textContent,/Preview only.*Hold.*20%.*default remains Stage/);
 $('reset18').click();
 assert.equal(grid[5].getAttribute('aria-pressed'),'true');
 for(const o of $('select18').options){
   $('select18').value=o.value;$('select18').onchange();
   assert.doesNotMatch($('record18').textContent,/undefined|NaN/);
   assert.equal(d.querySelectorAll('#record18 .eforecasts>div').length,12);
   assert.equal(d.querySelectorAll('#record18 .best18').length,1);
 }
 $('short18').children[1].click();assert.match($('record18').textContent,/144962.*10%.*Reversal observed/);
 $('short18').children[2].click();assert.match($('record18').textContent,/144218.*Advance.*4.14%.*Stage/);
 $('short18').children[3].click();assert.match($('record18').textContent,/145764.*100%.*1.26%/);
 $('csv18').click();assert.ok(file.size>5000);
 $('live18').click();assert.equal($('live18').getAttribute('aria-pressed'),'true');
 if(!live){
   assert.equal($('select18').options.length,0);
   assert.doesNotMatch($('board18').textContent,/0.02926359/);
   assert.ok($('adjust18').hidden);assert.ok($('csv18').disabled);
   assert.match($('record18').textContent,/No live rollout/);
 }
 fail=true;const old=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=old}
 assert.match($('error').textContent,/previous verified/);
 console.log('Twelve-way dashboard verified',live?'on ICP':'with archived receipts');
}finally{w.close()}
