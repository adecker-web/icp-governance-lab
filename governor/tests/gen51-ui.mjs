import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startGen51} from '../ui/gen51.mjs';

const url='https://example.org/?gen51';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=x=>d.getElementById(x),value=x=>$(x).textContent;
 const select=(id,v)=>{$(id).value=String(v);$(id).onchange()};
 assert.equal(value('health'),'190 reviews checked');
 assert.equal($('body51').hidden,false);
 assert.match(value('claim51'),/Principal before handover 581/);
 assert.match(value('trace51'),/Gen 2 with all checksDefer/);
 for(const [i,n] of [[1,60],[0,58],[2,72]]){
  select('set51',i);
  assert.equal($('case51').length,n);
  for(let j=0;j<n;j++){
   select('case51',j);
   assert.ok(value('claim51').trim());
   assert.doesNotMatch(value('trace51'),/NaN|undefined/);
   assert.equal($('trace51').children.length,i===2?6:4);
  }
  assert.equal($('scores51').querySelectorAll('tbody tr').length,i===2?8:6);
  const old=value('claim51');
  $('other51').click();
  assert.notEqual(value('claim51'),old);
 }
 select('case51',26);
 assert.match(value('trace51'),/Gen 2 with all checksHold/);
 assert.match(value('trace51'),/Gen 2 modelProceed/);
 assert.equal($('rounds51').children.length,7);
 for(const btn of $('rounds51').children){
  btn.click();
  assert.equal(btn.getAttribute('aria-pressed'),'true');
  assert.equal(d.querySelectorAll('#rounds51 [aria-pressed=true]').length,1);
  assert.match(value('round51'),/576 decoder scales/);
 }
 for(const opt of $('payment51').options){
  select('payment51',opt.value);
  select('type51','0');
  assert.match(value('path51'),/Phase 50 fallback/);
  select('type51','1');
  assert.match(value('path51'),/Protected order/);
 }
 assert.doesNotMatch(value('body51'),/NaN|undefined/);
 for(const p of ['README.md','Gate51.lean','PROTOCOL.md','Decisions51.lean','receipt.json'])
  assert.ok(d.querySelector('a[href$="/gen51/'+p+'"]'));
 w.close();
}

const w=page();
for(const p of ['trial','rsi49','memory50','gen51'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startGen51(w.document,w,null,null,undefined,async()=>0);
await w.document.getElementById('live51').onclick();
assert.match(w.document.getElementById('status51').textContent,/0 certified/);
test(w);
const bad=page();
await startGen51(bad.document,bad,null,null,async()=>{throw Error('Missing archive')});
assert.equal(bad.document.getElementById('body51').hidden,true);
assert.equal(bad.document.getElementById('error').hidden,false);
bad.close();

if(process.argv.includes('--bundle')){
 const site='deploy/dashboard/site/';
 const browser=new JSDOM(read(site+'index.html','utf8'),{url,runScripts:'outside-only'}).window;
 Object.defineProperty(browser,'crypto',{value:webcrypto});
 Object.assign(browser,{TextEncoder,TextDecoder,fetch,Response,Request,Headers,structuredClone});
 browser.eval(read(site+'app.js','utf8'));
 for(let i=0;i<300&&browser.document.getElementById('health')?.textContent==='Checking evidence';i++)
  await new Promise(done=>setTimeout(done,30));
 test(browser);
 console.log('Production bundle passed');
}
console.log('All 190 decisions, training rounds, payment examples and rejection of missing results passed');
