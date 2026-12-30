import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startRegression} from '../ui/regression.mjs';
import {unpack} from '../regression/archive.mjs';
import {collect} from '../regression/score.mjs';
const data=unpack(JSON.parse(read('regression/reports/opening.json','utf8')));
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?regression'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.six-entry').getAttribute('href'),'/?regression');
const live=process.argv.includes('--live');
let file,fail=false;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startRegression(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():data});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proofs12').textContent,/9 of 9/);
 $('past12').click();
 assert.equal(d.querySelectorAll('#board12 tr').length,6);
 assert.equal($('select12').options.length,58);
 assert.match($('basis12').textContent,/13 releases · 1 incident/);
 assert.match($('board12').textContent,/0.02932956/);
 assert.match($('record12').textContent,/144946/);
 assert.match($('record12').textContent,/1,101/);
 assert.equal(d.querySelectorAll('.set12 tbody tr').length,6);
 assert.equal(d.querySelectorAll('.negative12').length,1);
 assert.match($('record12').textContent,/8.14%/);
 $('short12').children[1].click();assert.match($('record12').textContent,/Required coverage/);
 $('short12').children[2].click();assert.match($('record12').textContent,/Watchlist/);
 $('short12').children[3].click();assert.match($('record12').textContent,/145003/);
 assert.doesNotMatch($('control12').textContent,/undefined/);
 $('csv12').click();assert.ok(file.size>2400);
 $('live12').click();assert.equal($('live12').getAttribute('aria-pressed'),'true');
 if(!live){assert.equal($('select12').options.length,0);assert.doesNotMatch($('board12').textContent,/0.02932956/)}
 fail=true;const old=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=old}
 assert.match($('error').textContent,/previous verified/);
 console.log('Six-way dashboard verified',live?'on ICP':'with archived receipts');
}finally{w.close()}
