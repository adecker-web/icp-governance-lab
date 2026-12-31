import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startMemory50} from '../ui/memory50.mjs';

const url='https://example.org/?memory50';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=x=>d.getElementById(x),value=x=>$(x).textContent;
 const select=(id,v)=>{$(id).value=String(v);$(id).onchange()};
 assert.equal(value('health'),'6,144 test cases replayed');
 assert.equal($('body50').hidden,false);
 assert.equal($('stages50').children.length,7);
 assert.equal($('kinds50').children.length,8);
 assert.equal($('arms50').children.length,6);
 assert.equal($('kinds50').querySelectorAll('.fall50').length,1);
 assert.match(value('how50'),/1,827 of 4,384/);
 for(const [i,btn] of [...$('stages50').children].entries()){
  btn.click();
  assert.equal(btn.getAttribute('aria-pressed'),'true');
  assert.equal(d.querySelectorAll('#stages50 [aria-pressed=true]').length,1);
  assert.doesNotMatch(value('why50'),/NaN|undefined/);
  if(i>0)assert.equal([...d.querySelectorAll('#why50 meter')].reduce((a,m)=>a+m.value,0),192);
 }
 assert.match(value('why50'),/adapter/);
 for(const [k,losses] of [['aggregate',4],['fixed',0],['protected',0],['adaptive',1]]){
  select('view50',k);
  assert.equal($('kinds50').querySelectorAll('.fall50').length,losses);
  assert.equal($('kinds50').children.length,8);
 }
 for(const [i,total] of ['4,268','4,274','4,268'].entries()){
  select('stream50',i);
  assert.match(value('armNote50'),new RegExp(String(50100+100*i)));
  assert.equal(d.querySelector('#arms50 .focus49 td').textContent,total);
 }
 for(const k of ['gain','loss','tag']){
  $(k+'50').click();
  const [a,b]=[...d.querySelectorAll('#trace50 strong')].map(x=>Number(x.textContent.split(' ')[2]));
  assert.equal(a<=5,k==='loss');
  assert.equal(b<=5,k!=='loss');
  assert.ok(value('label50').length>0);
 }
 for(const p of ['README.md','Guard50.lean','PROTOCOL.md','Decisions50.lean'])
  assert.ok(d.querySelector('a[href$="/memory50/'+p+'"]'));
 w.close();
}

const w=page();
for(const p of ['trial','rsi49','memory50'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startMemory50(w.document,w);
test(w);
const bad=page();
await startMemory50(bad.document,bad,null,null,async()=>{throw Error('Missing archive')});
assert.equal(bad.document.getElementById('body50').hidden,true);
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
console.log('Checked rounds, all streams, losses, trusted inputs, case traces and refusal on corruption');
