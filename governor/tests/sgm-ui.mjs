import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startSgm} from '../ui/sgm.mjs';
import {unpack} from '../sgm/archive.mjs';
import {collect} from '../sgm/score.mjs';
import {csv} from '../sgm/metrics.mjs';
import {history,trials} from '../sgm/history.mjs';
const data=unpack(JSON.parse(read('sgm/reports/opening.json','utf8')));
const w=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?sgm'}).window;
const d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.sgm-entry').getAttribute('href'),'/?sgm');
const live=process.argv.includes('--live');
let file,fail=false;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startSgm(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():data});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proofs21').textContent,/verified receipts/);
 assert.equal($('startup21').children.length,3);
 $('past21').click();
 assert.equal($('board21').children.length,4);
 assert.equal($('select21').options.length,58);
 assert.match($('delta21').textContent,/13 additional holds or deferrals/);
 assert.match($('record21').textContent,/144973.*Reversed.*Hold/);
 const board=$('board21').innerHTML;
 for(const r of history){
   $('select21').value=r.id;$('select21').onchange();
   assert.equal(d.querySelector('.decision21').dataset.call,r.call);
   assert.equal($('limits21').children.length,6);assert.equal($('facts21').children.length,5);
   assert.ok($('record21').textContent.includes(r.input.line));
   assert.doesNotMatch($('record21').textContent,/undefined|NaN/);
 }
 for(const [j,r] of trials.entries()){
   $('test21').value=String(j);$('test21').onchange();
   assert.ok($('example21').textContent.includes(r.input.line));
   assert.ok($('example21').textContent.includes('Amended decision · '+r.call));
   assert.equal($('board21').innerHTML,board);
 }
 for(const [j,action] of ['Hold','Hold','Defer','Proceed'].entries()){
   $('quick21').children[j].click();assert.equal(d.querySelector('.decision21').dataset.call,action);
 }
 $('csv21').click();
 const body=await new Promise((yes,no)=>{const reader=new w.FileReader();reader.onload=()=>yes(reader.result);reader.onerror=no;reader.readAsText(file)});
 assert.equal(body,csv(history));
 $('live21').click();
 if(!live){
   assert.ok($('csv21').disabled&&$('evidence21').hidden);
   assert.match($('record21').textContent,/No live review/);
   assert.doesNotMatch($('board21').textContent,/43|58/);
 }
 fail=true;const warn=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=warn}
 assert.match($('error').textContent,/previous verified/);
 console.log('Verified startup separation, 58 reviews, 72 test cases, CSV and offline state',live?'on ICP':'from archive');
}finally{w.close()}
