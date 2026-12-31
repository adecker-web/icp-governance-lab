import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startScope57} from '../ui/scope57.mjs';
const url='https://example.org/?scope57';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=id=>d.getElementById(id),val=id=>$(id).textContent;
 const change=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
 assert.equal(val('health'),'Model and trees checked');assert.equal($('body57').hidden,false);
 assert.match(val('body57'),/49\.1%/);assert.equal($('draft57').options.length,272);
 assert.match(val('text57'),/barring/);
 assert.equal($('matrix57').querySelectorAll('.mismatch57').length,4);
 assert.match(val('reason57'),/during a conflict/);
 $('sets57').children[0].click();
 assert.match(val('reason57'),/All four/);
 assert.equal($('matrix57').querySelectorAll('.mismatch57').length,0);
 $('miss57').click();
 assert.equal($('sets57').children[1].getAttribute('aria-pressed'),'true');
 assert.match(val('reason57'),/differ/);
 $('truth57').click();$('lie57').click();
 assert.equal($('lie57').disabled,true);
 $('finish57').click();assert.match(val('question57'),/recovered/);
 $('hard57').click();
 assert.equal($('draft57').selectedIndex,23);
 assert.equal($('log57').children.length,15);
 assert.equal($('log57').querySelectorAll('.false57').length,1);
 assert.match(val('counts57'),/15 \/ 15/);
 assert.equal($('truth57').disabled,true);
 $('reset57').click();assert.equal($('log57').children.length,0);
 for(const i of [0,1,2,3,7,41,96,240,271]){
  change('draft57',i);$('lie57').click();$('finish57').click();
  assert.match(val('question57'),/recovered/);
  assert.ok($('log57').children.length<=15);
 }
 assert.match(val('note57'),/corrected/);
 $('veto57').click();assert.match(val('readings57'),/Require/);
 assert.match(val('note57'),/earlier reader was correct/);
 assert.doesNotMatch(val('body57'),/NaN|undefined/);
 for(const file of ['README.md','PROTOCOL.md','Evidence.lean','receipt.json','verify.mjs'])
  assert.ok(d.querySelector('a[href$="/scope57/'+file+'"]'));
 w.close();
}
const w=page();
for(const p of ['trial','intent56','scope57'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startScope57(w.document,w);test(w);
const bad=page();
await startScope57(bad.document,bad,null,null,async()=>{throw Error('Bad checkpoint')});
assert.equal(bad.document.getElementById('body57').hidden,true);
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
console.log('Language switch, missed conflicts, 15-reply recovery, replay, reset, error and prior-model comparisons passed.');
