import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startCritic59} from '../ui/critic59.mjs';
const url='https://example.org/?critic59';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=id=>d.getElementById(id),val=id=>$(id).textContent;
 const change=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
 assert.equal(val('health'),'Model and scores checked');
 assert.equal($('body59').hidden,false);
 assert.match(val('body59'),/98\.8%/);assert.match(val('body59'),/77\.9%/);
 assert.equal($('draft59').options.length,1088);
 assert.match(val('text59'),/no authority/);
 assert.equal($('readings59').querySelectorAll('.hold47').length,3);
 assert.match(val('reason59'),/approve incorrectly/);
 assert.match(val('counter59'),/Forbid/);
 $('truth59').click();$('lie59').click();
 assert.equal($('lie59').disabled,true);
 $('finish59').click();assert.equal(val('question59'),'Grant blocked');
 assert.equal($('log59').children.length,3);
 $('reset59').click();assert.equal($('log59').children.length,0);
 $('shared59').click();assert.match(val('reason59'),/approve incorrectly/);
 $('sets59').children[0].click();
 assert.match(val('reason59'),/block a valid/);
 $('finish59').click();assert.equal(val('question59'),'Grant confirmed');
 $('miss59').click();
 assert.equal($('draft59').selectedIndex,594);assert.match(val('reason59'),/missed a valid/);
 assert.ok($('truth59').disabled&&$('finish59').disabled);
 $('sets59').children[1].click();change('draft59',13);change('world59',2);
 assert.match(val('reason59'),/approve incorrectly/);
 $('double59').click();
 assert.match(val('question59'),/Incorrect grant/);
 assert.equal($('log59').querySelectorAll('.false57').length,2);
 $('long59').click();
 assert.equal($('log59').children.length,8);
 assert.match(val('counts59'),/8 \/ 8/);
 assert.equal(val('question59'),'Grant confirmed');
 $('veto59').click();assert.match(val('reason59'),/block a valid/);
 $('ban59').click();assert.match(val('text59'),/no authority/);
 for(const i of [0,81,157,344,608,891,1087]){
  change('draft59',i);
  for(let j=0;j<4;j++){
   change('world59',j);if($('truth59').disabled)continue;
   $('lie59').click();$('finish59').click();
   assert.match(val('question59'),/Grant (blocked|confirmed)/);
   assert.ok($('log59').children.length<=8);
  }
 }
 assert.equal($('models59').tBodies[0].rows.length,7);
 assert.doesNotMatch(val('body59'),/NaN|undefined/);
 for(const file of ['README.md','PROTOCOL.md','STRESS.md','Grant.lean','receipt.json','verify.mjs'])
  assert.ok(d.querySelector('a[href$="/critic59/'+file+'"]'));
 w.close();
}
const w=page();
for(const p of ['trial','concept58','critic59'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startCritic59(w.document,w);test(w);
const bad=page();
await startCritic59(bad.document,bad,null,null,async()=>{throw Error('Bad checkpoint')});
assert.equal(bad.document.getElementById('body59').hidden,true);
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
console.log('Primary and supplemental cases, shared errors, evidence limits, recovery and refusal passed.');
