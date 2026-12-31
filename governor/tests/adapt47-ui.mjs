import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startAdapt47} from '../ui/adapt47.mjs';

const url='https://example.org/?adapt47',html=read('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url}).window;

function test(w){
 const d=w.document,$=id=>d.getElementById(id),get=id=>$(id).textContent;
 const set=(id,v)=>{$(id).value=v;$(id).onchange()};
 assert.equal(get('health'),'17,836 rules replayed');
 assert.equal($('body47').hidden,false);
 assert.match(get('verdict47'),/Verified for simulation/);
 assert.equal(d.querySelectorAll('#pair47 .hold47').length,1);
 $('owner47').click();
 assert.equal(d.querySelectorAll('#pair47 .pass47').length,2);
 $('owner47').click();
 assert.match(get('meaning47'),/Only panel B/);
 for(const name of ['Authority.lean','Watch.lean','Optimal.lean','README.md']){
  assert.ok(d.querySelector('a[href$="/adapt47/'+name+'"]'));
 }
 for(const v of ['stale','missing','mismatch']){
  set('spec47',v);assert.match(get('verdict47'),/Hold/);
 }
 set('spec47','match');
 for(const [v,expected] of [['long',/22 distinct/],['four',/check 7/],['six',/check 1/],['last',/check 8/],['old',/monitoring only/]]){
  set('preset47',v);
  assert.match(get('summary47'),expected);
  if(v==='four')assert.match(get('verdict47'),/weaker/);
  assert.equal($('prev47').disabled,true);
  assert.equal($('watch47').children.length,8);
  assert.equal($('roster47').rows.length,7);
  const n=Number(get('progress47').split('/')[1]);
  assert.ok(n>=12&&n<=15);
  for(let i=1;i<n;i++)$('next47').click();
  assert.equal(get('left47'),'1 rule left');
  assert.equal($('next47').disabled,true);
  $('prev47').click();
  assert.equal($('next47').disabled,false);
 }
 for(const v of ['0','-1','1.1','','17837','1','17836']){
  $('id47').value=v;$('id47').oninput();$('run47').click();
  const valid=v==='1'||v==='17836';
  assert.equal($('inputError47').hidden,valid);
  if(valid)assert.ok(get('summary47').includes('Rule '+Number(v).toLocaleString('en-US')+' ·'));
 }
 w.close();
}
const w=page();
for(const p of ['trial','adapt47','curriculum46'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startAdapt47(w.document,w);
test(w);
const bad=page();
await startAdapt47(bad.document,bad,null,null,async()=>{throw Error('Missing results')});
assert.equal(bad.document.getElementById('body47').hidden,true);
assert.equal(bad.document.getElementById('error').hidden,false);
bad.close();

if(process.argv.includes('--bundle')){
 const site='deploy/dashboard/site/';
 const browser=new JSDOM(read(site+'index.html','utf8'),{url,runScripts:'outside-only'}).window;
 Object.defineProperty(browser,'crypto',{value:webcrypto});
 Object.assign(browser,{TextEncoder,TextDecoder,fetch,Response,Request,Headers,structuredClone});
 browser.eval(read(site+'app.js','utf8'));
 for(let n=0;n<300&&browser.document.getElementById('health')?.textContent==='Checking evidence';n++){
  await new Promise(r=>setTimeout(r,30));
 }
 test(browser);
 console.log('Production bundle passed');
}
console.log('Exercised the owner example, all presets, evidence checks, guard and rule selector');
