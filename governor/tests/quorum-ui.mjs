import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {startQuorum} from '../ui/quorum.mjs';
import {unpack} from '../quorum/archive.mjs';
import {collect} from '../quorum/score.mjs';
import {csv} from '../quorum/metrics.mjs';
import {history} from '../quorum/history.mjs';
import {decide} from '../quorum/model.mjs';
const data=unpack(JSON.parse(read('quorum/reports/opening.json','utf8')));
const dom=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?quorum'});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);
assert.equal(d.querySelector('.quorum-entry').getAttribute('href'),'/?quorum');
const live=process.argv.includes('--live');
let file,fail=false;
try{
 w.URL.createObjectURL=b=>{file=b;return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=()=>{};
 await startQuorum(d,w,null,null,()=>{if(fail)throw Error('offline');return live?collect():data});
 assert.notEqual($('health').textContent,'Verification unavailable');
 assert.match($('proofs20').textContent,/verified receipt/);
 $('past20').click();
 assert.equal(d.querySelectorAll('#board20 tr').length,4);
 assert.equal($('select20').options.length,58);
 assert.match($('basis20').textContent,/13 releases · 1 incident/);
 assert.match($('delta20').textContent,/5 decisions sensitive/);
 assert.match($('record20').textContent,/144263.*No observed reversal/);
 assert.match($('verdict20').textContent,/4 \/ 7.*Hold.*Defer/);
 const board=$('board20').innerHTML,headline=$('delta20').innerHTML;
 for(const o of $('select20').options){
   $('select20').value=o.value;$('select20').onchange();
   const row=history.find(v=>String(v.id)===o.value),record=$('record20').textContent;
   const panels=[...$('rotations20').children];
   assert.equal(panels.length,8);
   assert.ok($('reset20').disabled);
   for(const [k,b] of panels.entries()){
     const p=decide(row.input,k);
     b.click();
     assert.equal(b.dataset.omit,String(k));
     assert.equal(b.dataset.call,p.call);
     assert.equal(b.getAttribute('aria-pressed'),'true');
     assert.equal($('reset20').disabled,k===row.omit);
     assert.deepEqual([...d.querySelectorAll('#verdict20 strong')].map(n=>n.textContent),
       [p.approvals+' / 7',p.support+' / 4',p.call,p.strict]);
     assert.equal(d.querySelectorAll('#seats20>div').length,7);
     assert.equal(d.querySelectorAll('#facts20>div').length,7);
     assert.equal(d.querySelectorAll('#seats20 [data-vote=yes]').length,p.approvals);
     assert.doesNotMatch($('panel20').textContent,/undefined|NaN/);
     assert.equal($('record20').textContent,record);
     assert.equal($('board20').innerHTML,board);
     assert.equal($('delta20').innerHTML,headline);
   }
   $('reset20').click();
   assert.equal(panels[row.omit].getAttribute('aria-pressed'),'true');
 }
 $('short20').children[1].click();assert.match($('record20').textContent,/144218/);
 assert.match($('verdict20').textContent,/5 \/ 7.*Proceed/);
 $('short20').children[2].click();assert.match($('record20').textContent,/144973.*Reversed/);
 assert.match($('why20').textContent,/Mandatory hold/);
 $('short20').children[3].click();assert.match($('record20').textContent,/144192/);
 assert.match($('verdict20').textContent,/7 \/ 7.*Proceed/);
 $('short20').children[0].click();$('rotations20').children[1].click();
 assert.match($('verdict20').textContent,/Preview onlyProceed/);
 $('csv20').click();
 const body=await new Promise((yes,no)=>{const reader=new w.FileReader();reader.onload=()=>yes(reader.result);reader.onerror=no;reader.readAsText(file)});
 assert.equal(body,csv(history));
 $('live20').click();assert.equal($('live20').getAttribute('aria-pressed'),'true');
 if(!live){
   assert.equal($('select20').options.length,0);
   assert.doesNotMatch($('board20').textContent,/56|58/);
   assert.ok($('panel20').hidden);assert.ok($('csv20').disabled);
   assert.match($('record20').textContent,/No live panel/);
 }
 fail=true;const warn=console.warn;console.warn=()=>{};try{await $('sync').onclick()}finally{console.warn=warn}
 assert.match($('error').textContent,/previous verified/);
 console.log('Four policies, 464 panel rotations and unmodified CSV verified',live?'on ICP':'with archived receipts');
}finally{w.close()}
