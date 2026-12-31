import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startReasoning52} from '../ui/reasoning52.mjs';

const url='https://example.org/?reasoning52';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=x=>d.getElementById(x),value=x=>$(x).textContent;
 const select=(id,v)=>{$(id).value=String(v);$(id).onchange()};
 assert.equal(value('health'),'1,000 cases checked');
 assert.equal($('body52').hidden,false);
 assert.equal($('table52').querySelectorAll('tbody tr').length,8);
 assert.equal($('topic52').value,'4');
 for(let topic=0;topic<8;topic++){
  select('topic52',topic);
  assert.ok($('group52').options.length>=31);
  select('group52',$('group52').options[1].value);
  for(const [i,button] of [...$('variants52').children].entries()){
   button.click();
   assert.equal(button.getAttribute('aria-pressed'),'true');
   assert.ok(value('answers52').endsWith(['Proceed','Hold','Defer','Proceed'][i]));
   assert.match(value('proof52'),/Decision certified/);
   $('cut52').click();
   assert.match(value('proof52'),/Ambiguous/);
   assert.equal($('cut52').getAttribute('aria-pressed'),'true');
   $('cut52').click();
  }
 }
 $('mistake52').click();
 assert.match(value('reason52'),/valid request/);
 assert.ok(value('answers52').endsWith('Hold'));
 const input=$('fields52').querySelector('input');
 input.value='-1';input.oninput();
 assert.equal(input.getAttribute('aria-invalid'),'true');
 assert.match(value('reason52'),/No simulated decision/);
 input.value='<script>';input.oninput();
 assert.ok(!$('answers52').querySelector('script'));
 input.value='';input.oninput();
 assert.ok(value('answers52').endsWith('Defer'));
 assert.doesNotMatch(value('body52'),/NaN|undefined/);
 for(const file of ['README.md','PROTOCOL.md','receipt.json','Reports52.lean'])
  assert.ok(d.querySelector('a[href$="/reasoning52/'+file+'"]'));
 w.close();
}
const w=page();
for(const p of ['trial','gen51','reasoning52'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startReasoning52(w.document,w);
test(w);
const bad=page();
await startReasoning52(bad.document,bad,null,null,async()=>{throw Error('Missing archive')});
assert.equal(bad.document.getElementById('body52').hidden,true);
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
console.log('Eight responsibilities, all four edits, incorrect redemptions and ambiguous reports passed');
