import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startEvidence} from '../ui/evidence.mjs';
import {unpack} from '../evidence/archive.mjs';
import {collect} from '../evidence/score.mjs';
const s=JSON.parse(read('evidence/reports/opening.json','utf8'));
const html=read('ui/index.html','utf8');
const dom=new JSDOM(html,{url:'https://example.org/?evidence'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.four-entry').getAttribute('href'),'/?evidence');
const live=process.argv.includes('--live');
let fail=false,file=null;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startEvidence(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():unpack(s)});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proof10').textContent,/12 of 12/);
 $('past10').click();
 assert.equal(d.querySelectorAll('#board10 tr').length,4);
 assert.equal($('select10').options.length,283);
 assert.match($('record10').textContent,/144987/);
 assert.match($('record10').textContent,/false alarm/);
 assert.match($('board10').textContent,/0.00868609/);
 assert.match($('board10').textContent,/0.01000795/);
 $('select10').value='145501';$('select10').onchange();
 assert.match($('record10').textContent,/Removed target/);
 assert.match($('record10').textContent,/145097/);
 $('forward10').click();assert.notEqual($('select10').value,'145501');
 $('back10').click();assert.equal($('select10').value,'145501');
 $('csv10').click();assert.ok(file.size>3500);
 $('roll10').click();assert.equal($('select10').options.length,58);
 assert.equal($('select10').value,'144973');
 assert.match($('record10').textContent,/144987/);
 $('live10').click();assert.equal($('live10').getAttribute('aria-pressed'),'true');
 if(!live){
   assert.match($('record10').textContent,/Waiting/);
   assert.equal($('csv10').disabled,true);
   assert.ok(!$('board10').textContent.includes('0.00868609'));
 }
 $('fail10').click();$('past10').click();
 assert.match($('calibration10').textContent,/observed/);
 console.log($('health').textContent,$('proof10').textContent,$('last').textContent);
 fail=true;await $('sync').onclick();
 assert.equal($('health').textContent,'Verification unavailable');
 assert.match($('error').textContent,/last verified snapshot/);
 assert.equal($('sync').disabled,false);
}finally{w.close()}
