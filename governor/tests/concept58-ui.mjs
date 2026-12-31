import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startConcept58} from '../ui/concept58.mjs';
const url='https://example.org/?concept58';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=id=>d.getElementById(id),val=id=>$(id).textContent;
 const change=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
 assert.equal(val('health'),'Model and evidence checked');
 assert.equal($('body58').hidden,false);
 assert.match(val('body58'),/93\.0%/);assert.match(val('body58'),/55\.7%/);
 assert.equal($('draft58').options.length,544);
 assert.match(val('text58'),/place a moratorium/);
 assert.equal($('matrix58').querySelectorAll('.wrong58').length,8);
 assert.match(val('reason58'),/incorrectly allow/);
 $('conflict58').click();
 assert.match(val('reason58'),/during a conflict/);
 $('gain58').click();
 assert.match(val('reason58'),/corrected/);
 change('draft58',182);
 assert.match(val('reason58'),/during a conflict/);
 assert.equal($('group58').options.length,16);
 $('worst58').click();
 assert.equal($('log58').children.length,13);
 assert.equal($('log58').querySelectorAll('.false57').length,1);
 assert.match(val('outcome58'),/470 to 494/);
 assert.match(val('outcome58'),/96 to 47/);
 assert.match(val('counts58'),/13 \/ 13/);
 assert.equal($('truth58').disabled,true);
 $('reset58').click();assert.equal($('log58').children.length,0);
 for(let i=0;i<16;i++){
  change('group58',i);$('truth58').click();$('lie58').click();
  assert.equal($('lie58').disabled,true);
  $('finish58').click();
  assert.match(val('question58'),/recovered/);
  assert.ok($('log58').children.length<=13);
  assert.equal($('log58').querySelectorAll('.false57').length,1);
  assert.match(val('counts58'),/1 \/ 32/);
 }
 $('critical58').click();assert.equal($('group58').selectedIndex,1);
 assert.equal($('spread58').options.length,112);assert.match(val('risk58'),/140 complete/);
 change('spread58',111);assert.doesNotMatch(val('risk58'),/140 complete/);
 assert.equal($('scores58').tBodies[0].rows.length,9);
 assert.doesNotMatch(val('body58'),/NaN|undefined/);
 for(const file of ['README.md','PROTOCOL.md','Concepts.lean','receipt.json','bound.mjs'])
  assert.ok(d.querySelector('a[href$="/concept58/'+file+'"]'));
 w.close();
}
const w=page();
for(const p of ['trial','scope57','concept58'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startConcept58(w.document,w);test(w);
const bad=page();
await startConcept58(bad.document,bad,null,null,async()=>{throw Error('Bad checkpoint')});
assert.equal(bad.document.getElementById('body58').hidden,true);
assert.equal(bad.document.getElementById('error').hidden,false);
bad.close();
if(process.argv.includes('--bundle')){
 const site='deploy/dashboard/site/';
 const browser=new JSDOM(read(site+'index.html','utf8'),{url,runScripts:'outside-only'}).window;
 Object.defineProperty(browser,'crypto',{value:webcrypto});
 Object.assign(browser,{TextEncoder,TextDecoder,fetch,Response,Request,Headers,structuredClone});
 browser.eval(read(site+'app.js','utf8'));
 for(let i=0;i<200&&browser.document.getElementById('health')?.textContent==='Checking evidence';i++)
  await new Promise(done=>setTimeout(done,20));
 test(browser);
 console.log('Production bundle passed');
}
console.log('Reader comparison, 16 evidence groups, propagated mistakes, recovery, reset and failure display passed.');
