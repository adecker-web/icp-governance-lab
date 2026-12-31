import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startRobust48} from '../ui/robust48.mjs';

const url='https://example.org/?robust48';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=id=>d.getElementById(id),get=id=>$(id).textContent;
 const select=(id,v)=>{$(id).value=v;$(id).onchange()};
 assert.equal(get('health'),'17,836 rules checked');
 assert.equal($('body48').hidden,false);
 assert.match(get('conclusion48'),/19 answers.*at 7/);
 assert.equal($('trace48').children.length,19);
 for(const el of $('trace48').children)el.click();
 assert.match(get('left48'),/^1 rule remains/);
 $('jump48').click();assert.match(get('ask48'),/^Question 7 /);
 $('next48').click();assert.match(get('ask48'),/^Question 8 /);
 $('prev48').click();assert.match(get('ask48'),/^Question 7 /);
 select('fault48','1');
 assert.equal(d.querySelectorAll('.probes48 thead th').length,3);
 assert.match(get('question48'),/different/);
 $('max48').click();assert.match(get('conclusion48'),/30 panel evaluations/);
 $('clean48').click();assert.equal($('jump48').hidden,true);
 assert.match(get('conclusion48'),/No false answer/);
 for(const v of [0,-1,1.5,17837,1,17836]){
  $('rule48').value=String(v);$('run48').click();
  assert.equal($('inputError48').hidden,v===1||v===17836);
 }
 $('base48').click();
 assert.equal($('rule48').value,'17067');
 assert.deepEqual(Array.from(d.querySelectorAll('#roster48 b'),x=>x.textContent),['A','A','B','B','C','D','E']);
 assert.match(get('ownerOutcome48'),/3 control groups/);
 for(const opt of $('owners48').options){
  select('owners48',opt.value);
  assert.equal($('roster48').children.length,7);
  assert.match(get('ownerOutcome48'),opt.value==='clear'?/passed/:opt.value==='unseen'?/Missed link/:/Hold/);
 }
 for(const p of ['README.md','Recovery.lean','bound.py','owners.mjs','certificates.json']){
  assert.ok(d.querySelector('a[href$="/robust48/'+p+'"]'));
 }
 w.close();
}

const w=page();
for(const p of ['trial','adapt47','robust48'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startRobust48(w.document,w);
test(w);
const bad=page();
await startRobust48(bad.document,bad,null,null,async()=>{throw Error('Missing results')});
assert.equal(bad.document.getElementById('body48').hidden,true);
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
console.log('Checked every ownership scenario, timeline, selector, evidence failure and links');
