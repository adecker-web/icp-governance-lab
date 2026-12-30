import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startEconomics,exportStudy} from '../ui/economics.mjs';
import {cases,horizons,policies} from '../economics/format.mjs';
import {collect,verify} from '../economics/receipt.mjs';
import {compare} from '../sgm/economic-review.mjs';
const live=process.argv.includes('--live');
const w=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?economics'}).window;
const d=w.document,$=key=>d.getElementById(key);
assert.ok(d.querySelector('a[href="/?economics"]'));
assert.ok(read('ui/app.mjs','utf8').includes("params.has('economics')?startEconomics:"));
const saved=JSON.parse(read('economics/receipt.json'));
let fail=!live;
await startEconomics(d,w,null,null,async()=>{
 if(fail)throw Error('offline');
 return collect();
},saved);
if(live){
 assert.equal($('health').textContent,'32 lab paths verified');
 assert.equal($('error').hidden,true);
}
assert.equal($('body24').rows.length,4);
assert.equal($('body24').rows[1].cells[4].textContent,'867.40');
assert.equal($('gap24').textContent,'−122.40M ICP');
assert.equal($('unit24').textContent,'+14.11% per ICP');
assert.equal($('offered24').textContent,'24.39M ICP offered');
assert.equal($('time24').children.length,4);
assert.equal($('cases24').rows.length,8);
assert.equal($('plot24').querySelectorAll('polyline').length,2);
assert.equal($('flowRows24').rows.length,12);
assert.match($('review24').textContent,/8 of 8/);
assert.equal($('verdict24').textContent,'Defer policy action');
assert.match($('need24').textContent,/122,083/);
$('agent24').value='100';$('agent24').onchange();
assert.match($('need24').textContent,/12,209/);
assert.match($('budget24').textContent,/6,974,151/);
assert.ok(d.querySelector('a[href$="/receipt.json"]'));
for(const c of cases){
 $('cases24').querySelector('[data-key="'+c.id+'"]').click();
 assert.equal($('scenario24').value,c.id);
 for(const p of policies.slice(1)){
  $('body24').querySelector('[data-key="'+p.id+'"]').click();
  assert.equal($('policy24').value,p.id);
  for(const y of horizons){
   $('time24').querySelector('[data-key="'+y+'"]').click();
   const r=compare(c.id,p.id,y);
   assert.equal($('time24').querySelector('[aria-pressed=true]').textContent,''+y);
   assert.equal($('flowRows24').rows[8].cells[2].textContent,r.choice.supply.toLocaleString('en-US'));
   assert.equal($('flowRows24').rows[8].cells[1].textContent,r.reference.supply.toLocaleString('en-US'));
   assert.equal($('cover24').textContent,(r.coverage*100).toFixed(2)+'%');
   assert.ok($('plot24').querySelector('svg').getAttribute('aria-label').includes(p.name));
   assert.ok(!d.querySelector('main').textContent.match(/undefined|NaN|Infinity/));
  }
 }
}
$('scenario24').value='flat';$('scenario24').onchange();
$('policy24').value='end';$('policy24').onchange();
$('cap24').value='-20';$('cap24').oninput();
assert.match($('unit24').textContent,/^−8.71%/);
$('sold24').value='100';$('sold24').oninput();
assert.equal($('offered24').textContent,'243.86M ICP offered');
$('reset24').click();
assert.equal($('unit24').textContent,'+14.11% per ICP');
const csv=exportStudy().split('\r\n');
assert.equal(csv.length,641);
assert.ok(csv.every(x=>x.split(',').length===24));
assert.ok(csv[21].startsWith('flat,end,1,'));
assert.equal(csv[40].split(',')[8],'867404781');
fail=true;
await $('sync').onclick();
assert.equal($('health').textContent,'Archived proof verified');
assert.equal($('error').hidden,false);
await assert.rejects(verify({...saved,canister:'aaaaa-aa'},true));
await assert.rejects(verify({...saved,study:saved.code},true));
saved.study=saved.study.slice(0,-2);
await $('sync').onclick();
assert.equal($('health').textContent,'Proof unavailable');
assert.equal($('sync').disabled,false);
assert.match($('error').textContent,/unverified/);
w.close();
console.log('All 96 dashboard comparisons, stress tests, CSV, proof fallback and tamper checks passed.'+(live?' Live lab verified.':''));
