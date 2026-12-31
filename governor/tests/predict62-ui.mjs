import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startPredict62} from '../ui/predict62.mjs';
const url='https://example.org/?predict62';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=id=>d.getElementById(id),val=id=>$(id).textContent;
 const change=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
 const decisions=()=>[...$('outcomes62').querySelectorAll('b')].map(b=>b.textContent);
 const checked=()=>[...$('evidence62').querySelectorAll('tbody tr td:first-of-type')].map(b=>b.textContent);
 const corrected=['Approve','Withhold','Withhold'];
 assert.equal(val('health'),'Model and scores checked');
 assert.equal($('body62').hidden,false);
 assert.match(val('body62'),/49\.8%/);assert.match(val('body62'),/465 wrong approvals/);
 assert.equal($('program62').options.length,1024);
 assert.equal($('program62').selectedIndex,470);
 assert.deepEqual(decisions(),corrected);
 assert.match(val('quote62'),/authority to demand settlement/);
 assert.match(val('forecast62'),/above the 0.1 threshold/);
 assert.equal($('forecast62').querySelectorAll('.dispute62').length,2);
 $('initial62').click();assert.deepEqual(decisions(),['Approve','Approve','Approve']);
 $('next62').click();$('next62').click();assert.deepEqual(decisions(),corrected);
 $('back62').click();assert.equal($('seek62').value,'1');
 $('seek62').value='3';$('seek62').oninput();assert.match(val('progress62'),/Edit 3 of 4/);
 $('second62').click();assert.equal($('program62').selectedIndex,916);
 assert.deepEqual(decisions(),corrected);assert.equal($('world62').selectedIndex,2);
 $('wrong62').click();assert.match(val('quote62'),/it is false that/);
 assert.deepEqual(decisions(),['Approve','Approve','Withhold']);
 assert.deepEqual(checked(),['Withhold','Withhold','Withhold']);
 $('breach62').click();assert.match(val('evidence62'),/does not apply/);
 assert.deepEqual(checked(),['Approve','Withhold','Withhold']);
 for(let bank=0;bank<3;bank++){
  change('bank62',bank);
  for(const j of [0,257,516,894,1023]){
   change('program62',j);
   for(let i=0;i<4;i++){
    change('world62',i);
    assert.equal(checked()[1],decisions()[2]);
    assert.equal(checked()[2],decisions()[2]);
    if(bank<2)assert.equal(decisions()[1],decisions()[2]);
    change('term62',$('term62').options.length-1);
    assert.ok(val('quote62').length>0);
   }
  }
  $('scores62').children[bank].click();
  assert.equal($('metrics62').querySelectorAll('tbody tr').length,6);
  assert.match(val('metrics62'),[/97\.4%/,/100\.0%/,/49\.8%/][bank]);
 }
 $('first62').click();assert.deepEqual(decisions(),corrected);
 assert.doesNotMatch(val('body62'),/NaN|undefined/);
 for(const file of ['README.md','PROTOCOL.md','STRESS.md','Challenge.lean','receipt.json','train.cpp'])
  assert.ok(d.querySelector('a[href$="/predict62/'+file+'"]'));
 w.close();
}
const w=page();
for(const p of ['trial','compose61','predict62'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startPredict62(w.document,w);test(w);
const bad=page();
await startPredict62(bad.document,bad,null,null,async()=>{throw Error('Bad checkpoint')});
assert.equal(bad.document.getElementById('body62').hidden,true);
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
console.log('Forecasts, reversals, interacting errors and backward checks passed.');
