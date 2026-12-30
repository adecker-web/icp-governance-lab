import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startRollback} from '../ui/rollback.mjs';
import {unpack} from '../rollback/archive.mjs';
import {collect} from '../rollback/score.mjs';
const data=unpack(JSON.parse(read('rollback/reports/opening.json','utf8')));
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?rollback'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.five-entry').getAttribute('href'),'/?rollback');
const live=process.argv.includes('--live');
let file,fail=false;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startRollback(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():data});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proofs11').textContent,/4 of 4/);
 $('past11').click();
 assert.equal(d.querySelectorAll('#board11 tr').length,5);
 assert.equal($('select11').options.length,58);
 assert.match($('basis11').textContent,/13 releases · 1 incident/);
 assert.match($('board11').textContent,/0.02945068/);
 assert.match($('record11').textContent,/144946/);
 assert.match($('record11').textContent,/1,100/);
 assert.match($('record11').textContent,/8.04%/);
 $('short11').children[1].click();assert.match($('record11').textContent,/false alarm/);
 $('short11').children[2].click();assert.match($('record11').textContent,/145003/);
 $('csv11').click();assert.ok(file.size>2400);
 $('live11').click();assert.equal($('live11').getAttribute('aria-pressed'),'true');
 if(!live){assert.equal($('select11').options.length,0);assert.doesNotMatch($('board11').textContent,/0.02945068/)}
 fail=true;const old=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=old}
 assert.match($('error').textContent,/previous verified/);
 console.log('Five-way dashboard verified',live?'on ICP':'with archived receipts');
}finally{w.close()}
