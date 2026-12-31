import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startCompose61} from '../ui/compose61.mjs';
const url='https://example.org/?compose61';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=id=>d.getElementById(id),val=id=>$(id).textContent;
 const change=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
 assert.equal(val('health'),'Model and scores checked');
 assert.equal($('body61').hidden,false);
 assert.match(val('body61'),/99\.0%/);assert.match(val('body61'),/97\.4%/);
 assert.equal($('draft61').options.length,1024);
 assert.equal($('draft61').selectedIndex,470);
 assert.match(val('why61'),/Wrong approval/);
 assert.match(val('detail61'),/authority to demand/);
 assert.equal($('decision61').firstElementChild.querySelector('b').textContent,'Approve');
 $('mode61').children[1].click();
 assert.match(val('why61'),/All steps match/);
 assert.equal($('decision61').firstElementChild.querySelector('b').textContent,'Withhold');
 $('second61').click();assert.equal($('draft61').selectedIndex,916);
 assert.equal($('world61').selectedIndex,2);
 assert.match(val('why61'),/Wrong approval/);
 assert.equal($('stages61').querySelectorAll('button').length,9);
 $('stages61').lastElementChild.click();
 assert.match(val('detail61'),/Applies to Amber/);
 $('miss61').click();assert.match(val('why61'),/missed a valid/);
 $('order61').click();assert.equal($('draft61').selectedIndex,514);
 assert.match(val('decision61'),/Withhold/);
 $('swap61').click();
 assert.match(val('why61'),/Reversed/);assert.doesNotMatch(val('decision61'),/Withhold/);
 assert.match(val('decision61'),/Approve/);
 $('reset61').click();assert.match(val('why61'),/Original/);
 assert.equal($('reset61').disabled,true);
 for(const i of [0,55,257,470,525,916,1023]){
  change('draft61',i);
  for(const j of [0,1,2,3]){
   change('world61',j);change('words61',1);
   assert.match(val('why61'),/All steps match/);
   $('swap61').click();assert.match(val('why61'),/All steps match/);
   change('words61',0);$('mode61').children[1].click();
   assert.match(val('why61'),/All steps match/);
  }
 }
 $('first61').click();assert.match(val('why61'),/Wrong approval/);
 assert.equal($('programs61').tBodies[0].rows.length,8);
 assert.equal($('families61').tBodies[0].rows.length,4);
 assert.doesNotMatch(val('body61'),/NaN|undefined/);
 for(const file of ['README.md','PROTOCOL.md','Edits.lean','receipt.json','train.cpp'])
  assert.ok(d.querySelector('a[href$="/compose61/'+file+'"]'));
 w.close();
}
const w=page();
for(const p of ['trial','repair60','compose61'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startCompose61(w.document,w);test(w);
const bad=page();
await startCompose61(bad.document,bad,null,null,async()=>{throw Error('Bad checkpoint')});
assert.equal(bad.document.getElementById('body61').hidden,true);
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
console.log('Amendment history, order changes, checked evidence and failure replays passed.');
