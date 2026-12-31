import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startActive55} from '../ui/active55.mjs';
import {relations,actions} from '../semantics54/logic.mjs';
import results from '../active55/summary.json' with {type:'json'};
const url='https://example.org/?active55';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=id=>d.getElementById(id),val=id=>$(id).textContent;
 const change=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
 const answers=()=>[...$('reads55').querySelectorAll('.tag51')].map(el=>el.textContent);
 assert.equal(val('health'),'Study data checked');
 assert.equal($('body55').hidden,false);
 assert.match(val('body55'),/85\.2%/);assert.match(val('body55'),/60\.2%/);
 assert.match(val('prompt55'),/permitted maximum/);
 assert.deepEqual(answers(),['Proceed','Hold','Hold']);
 $('stages55').children[0].click();
 assert.deepEqual(answers(),['Proceed','Proceed','Hold']);
 for(const [i,k] of ['related','distant'].entries()){
  const r=results[k];
  $('sets55').children[i].click();
  assert.equal($('phrase55').options.length,r.rows.length);
  assert.equal($('table55').querySelectorAll('tbody tr').length,6);
  for(let j=0;j<4;j++){
   const button=$('stages55').children[j];button.click();
   assert.equal(button.getAttribute('aria-pressed'),'true');
   assert.ok(button.textContent.includes(r.curve[j].exact+' of '+r.rows.length));
  }
  for(const [j,row] of r.rows.entries()){
   change('phrase55',j);
   assert.ok(val('prompt55').includes(row.s));
   for(const n of [0,1,2]){
    change('amount55',n);
    assert.deepEqual(answers(),[row.base,row.m,row.y].map(m=>actions[(m>>n)&1?0:1]));
   }
   if(j%2===0)$('truth55').click();
   $('lie55').click();
   assert.equal($('lie55').disabled,true);
   $('finish55').click();
   assert.equal(val('ask55'),'Recovered rule · '+relations[row.y]);
   assert.ok($('log55').children.length<=6);
   assert.equal($('chips55').querySelectorAll('.live55').length,1);
   assert.equal($('truth55').disabled,true);
   $('restart55').click();
   assert.equal($('log55').children.length,0);
  }
  const misses=new Set();
  for(let j=0;j<r.rows.length-r.current.exact;j++){
   $('error55').click();misses.add(val('prompt55'));
  }
  assert.equal(misses.size,r.rows.length-r.current.exact);
 }
 change('compareSet55',0);
 assert.match(val('table55'),/97\.2%/);
 assert.doesNotMatch(val('body55'),/NaN|undefined/);
 for(const name of ['README.md','PROTOCOL.md','Evidence55.lean','receipt.json'])
  assert.ok(d.querySelector('a[href$="/active55/'+name+'"]'));
 w.close();
}
const w=page();
for(const p of ['trial','semantics54','active55'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startActive55(w.document,w);test(w);
const bad=page();
await startActive55(bad.document,bad,null,null,async()=>{throw Error('Bad checkpoint')});
assert.equal(bad.document.getElementById('body55').hidden,true);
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
console.log('Four stages, 324 decisions and 108 one-error challenges passed.');
