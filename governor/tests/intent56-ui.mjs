import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startIntent56} from '../ui/intent56.mjs';
import {target} from '../intent56/logic.mjs';
const url='https://example.org/?intent56';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=id=>d.getElementById(id),val=id=>$(id).textContent;
 const change=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
 const answers=()=>[...$('result56').querySelectorAll('strong')].map(el=>el.textContent);
 assert.equal(val('health'),'Model replay checked');assert.equal($('body56').hidden,false);
 assert.match(val('body56'),/82\.8%/);assert.match(val('body56'),/49\.5%/);
 assert.match(val('explain56'),/unpaid/);assert.match(val('checks56'),/Hold/);
 assert.match(val('origin56'),/Recomputed/);assert.match(val('distance56'),/0\.67/);
 assert.equal($('models56').querySelectorAll('tbody tr').length,8);
 assert.deepEqual(answers(),['Allow','Block','Defer']);
 $('presets56').children[0].click();assert.match(val('checks56'),/Pass/);
 $('presets56').children[2].click();assert.match(val('what56'),/Rule missing/);
 $('reset56').click();
 for(let k=0;k<8;k++)for(let i=0;i<3;i++){
  change('duty56-'+k,i);
  assert.equal(val('checks56').includes('Pass'),[true,false,null][i]===target[k]);
  $('reset56').click();
 }
 change('verb56',0);assert.deepEqual(answers(),['Allow','Allow','Allow']);
 $('proof56').click();assert.deepEqual(answers(),['Allow','Allow','Defer']);
 $('proof56').click();
 assert.equal($('verb56').options.length,12);
 assert.equal($('noun56').options.length,48);
 for(let i=0;i<25;i++){$('next56').click();assert.match(val('example56'),/exposes/);assert.equal(answers()[2],'Defer');}
 assert.doesNotMatch(val('body56'),/NaN|undefined/);
 for(const name of ['README.md','PROTOCOL.md','Settlement56.lean','receipt.json'])
  assert.ok(d.querySelector('a[href$="/intent56/'+name+'"]'));
 w.close();
}
const w=page();
for(const p of ['trial','active55','intent56'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startIntent56(w.document,w);test(w);
const bad=page();
await startIntent56(bad.document,bad,null,null,async()=>{throw Error('Bad checkpoint')});
assert.equal(bad.document.getElementById('body56').hidden,true);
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
console.log('Tested eight obligations, evidence removal, model replay, saved readings and failure behavior.');
