import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startVeto} from '../ui/veto.mjs';
import {unpack} from '../veto/archive.mjs';
import {collect} from '../veto/score.mjs';
import {csv} from '../veto/metrics.mjs';
import {history} from '../veto/history.mjs';
const data=unpack(JSON.parse(read('veto/reports/opening.json','utf8')));
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?veto'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.veto-entry').getAttribute('href'),'/?veto');
const live=process.argv.includes('--live');
let file,fail=false;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startVeto(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():data});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proofs19').textContent,/verified receipt/);
 $('past19').click();
 assert.equal(d.querySelectorAll('#board19 tr').length,4);
 assert.equal($('select19').options.length,58);
 assert.match($('basis19').textContent,/13 releases · 1 incident/);
 assert.match($('delta19').textContent,/0 AI approvals blocked/);
 assert.match($('record19').textContent,/144192.*Adopted.*Proceed/);
 const board=$('board19').innerHTML,headline=$('delta19').innerHTML;
 const controls=[...$('ballot19').children];
 for(const o of $('select19').options){
   $('select19').value=o.value;$('select19').onchange();
   const record=$('record19').textContent;
   assert.doesNotMatch(record,/undefined|NaN/);
   assert.equal(d.querySelectorAll('#record19 .flow19>div').length,4);
   const row=history.find(v=>v.id===o.value);
   for(const [j,b] of controls.entries()){
     b.click();
     assert.equal(b.getAttribute('aria-pressed'),'true');
     assert.equal($('preview19').dataset.call,row.plan.ai==='Hold'?'Hold':['Proceed','Veto','Proceed','Waiting'][j]);
     assert.equal($('record19').textContent,record);
     assert.equal($('board19').innerHTML,board);
     assert.equal($('delta19').innerHTML,headline);
   }
 }
 $('short19').children[1].click();assert.match($('record19').textContent,/144962.*Reversed.*Hold/);
 $('short19').children[2].click();assert.match($('record19').textContent,/144973.*Reversed.*Hold/);
 $('short19').children[0].click();controls[1].click();
 assert.equal($('preview19').dataset.call,'Veto');
 $('csv19').click();
 const body=await new Promise((yes,no)=>{const reader=new w.FileReader();reader.onload=()=>yes(reader.result);reader.onerror=no;reader.readAsText(file)});
 assert.equal(body,csv(history));
 $('live19').click();assert.equal($('live19').getAttribute('aria-pressed'),'true');
 if(!live){
   assert.equal($('select19').options.length,0);
   assert.doesNotMatch($('board19').textContent,/56|58/);
   assert.ok($('adjust19').hidden);assert.ok($('csv19').disabled);
   assert.match($('record19').textContent,/No live rollout/);
 }
 fail=true;const warn=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=warn}
 assert.match($('error').textContent,/previous verified/);
 console.log('Four governance systems, 232 responses and unmodified CSV verified',live?'on ICP':'with archived receipts');
}finally{w.close()}
