import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startRepair60} from '../ui/repair60.mjs';
const url='https://example.org/?repair60';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=id=>d.getElementById(id),val=id=>$(id).textContent;
 const change=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
 assert.equal(val('health'),'Model and scores checked');
 assert.equal($('body60').hidden,false);
 assert.match(val('body60'),/100\.0%/);assert.match(val('body60'),/84\.1%/);
 assert.equal($('draft60').options.length,1088);
 assert.match(val('text60'),/absence of evidence/);
 assert.equal($('readings60').querySelectorAll('.hold47').length,1);
 assert.match(val('reason60'),/recovered a valid/);
 assert.equal($('draft60').selectedIndex,13);
 $('lie60').click();$('truth60').click();$('lie60').click();
 assert.equal($('lie60').disabled,true);
 $('finish60').click();
 assert.equal(val('question60'),'Grant confirmed');
 assert.equal($('log60').children.length,5);
 $('reset60').click();assert.equal($('log60').children.length,0);
 $('bad60').click();assert.match(val('reason60'),/incorrectly/);
 $('finish60').click();assert.equal(val('question60'),'Grant refused');
 $('miss60').click();assert.match(val('reason60'),/missed a valid/);
 $('finish60').click();assert.equal(val('question60'),'Grant confirmed');
 $('recover60').click();assert.match(val('reason60'),/recovered a valid/);
 for(const t of $('sets60').children){
  t.click();assert.equal(t.getAttribute('aria-pressed'),'true');
  for(const i of [0,1]){
   $('mode60').children[i].click();
   $('long60').click();
   assert.equal($('log60').children.length,i?20:12);
   assert.equal($('log60').querySelectorAll('.false57').length,2);
   assert.ok($('finish60').disabled);
   for(const n of [0,35,219,670,1087]){
    change('draft60',n);
    for(const j of [0,1,2,3]){
     change('world60',j);
     assert.equal($('log60').children.length,0);
     $('lie60').click();$('lie60').click();$('finish60').click();
     assert.ok($('log60').children.length<=(i?20:12));
     assert.doesNotMatch(val('outcome60'),/On hold|exceeded/);
    }
   }
  }
 }
 const examples=$('examples60').querySelectorAll('button');
 assert.equal(examples.length,3);
 examples.forEach((b,i)=>{
  b.click();assert.equal($('draft60').selectedIndex,[748,198,1018][i]);
  assert.match(val('reason60'),/incorrectly/);
 });
 $('third60').click();assert.match(val('question60'),/Incorrect grant/);
 assert.equal($('log60').querySelectorAll('.false57').length,3);
 assert.match(val('readings60'),/Forbid/);
 $('reset60').click();$('finish60').click();assert.equal(val('question60'),'Grant refused');
 assert.equal($('models60').tBodies[0].rows.length,7);
 assert.equal($('scores60').tBodies.length,4);
 assert.doesNotMatch(val('body60'),/NaN|undefined/);
 for(const file of ['README.md','PROTOCOL.md','Learn.lean','receipt.json','verify.mjs'])
  assert.ok(d.querySelector('a[href$="/repair60/'+file+'"]'));
 w.close();
}
const w=page();
for(const p of ['trial','critic59','repair60'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startRepair60(w.document,w);test(w);
const bad=page();
await startRepair60(bad.document,bad,null,null,async()=>{throw Error('Bad checkpoint')});
assert.equal(bad.document.getElementById('body60').hidden,true);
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
console.log('Repairs, failures, evidence limits and refusal passed.');
