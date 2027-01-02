import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startDissent110} from '../ui/dissent110.mjs';
import {verify} from '../dissent110/api.mjs';
import {predict} from '../dissent110/model.mjs';
import fixed from '../dissent110/lock.json' with {type:'json'};
import records from '../dissent110/records.json' with {type:'json'};
import receipt from '../dissent110/opening.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?dissent110'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const meta=await verify(receipt);
let broken=false;
await startDissent110(d,w,null,null,{verify,live:async()=>({receipt,meta,
 predict:async rows=>broken?[]:rows.map(x=>predict(fixed.model,x))})});
assert.equal($('health').textContent,'Lab certificate verified');
assert.equal($('value110').textContent,'45.82%');
assert.equal($('base110').textContent,'64.57%');
const old=$('check88').onclick();change('group110','warn');await old;
assert.equal($('message110').textContent,'');
const checks=[...$('lessons110').querySelectorAll('input')];
const expected=[6457,6457,6457,5728,6457,3957,5728,4582];
for(let i=0;i<8;i++){
 checks.forEach((input,k)=>{input.checked=!!(i&(1<<k));input.onchange()});
 assert.equal($('bar110').value,expected[i]);
 assert.equal($('estimate110').textContent,(expected[i]/100).toFixed(2)+'%');
}
checks[0].click();$('reset110').click();
assert.equal($('estimate110').textContent,'45.82%');
assert.ok($('reset110').disabled);
assert.equal($('compare100').children.length,7);
for(const b of $('compare100').children){
 b.click();
 assert.equal(b.getAttribute('aria-pressed'),'true');
 assert.equal($('bars110').querySelectorAll('progress').length,2);
 if(b.value==='blind')assert.equal($('changes110').textContent,'5 fixed · 6 newly wrong');
}
for(const [group,count] of [['fix',1],['warn',11],['adjust',8],['events',4],['all',50]]){
 change('group110',group);
 const seen=new Set();
 for(const id of [...$('case110').options].map(o=>o.value)){
  change('case110',id);
  for(const v of [...$('step110').options].map(o=>o.value)){
   change('step110',v);
   const rec=records.find(r=>r.id===+id&&r.j===+v);
   assert.equal($('record110').textContent,rec.key);seen.add(rec.key);
   assert.equal($('value110').textContent,(rec.answer[2]/100).toFixed(2)+'%');
   assert.equal($('base110').textContent,(rec.answer[3]/100).toFixed(2)+'%');
   assert.ok($('time110').textContent.includes('UTC'));
   await $('check88').onclick();assert.match($('message110').textContent,/Verified the evidence/);
  }
 }
 assert.equal(seen.size,count);
}
change('group110','fix');
assert.equal($('case110').value,'144832');
assert.ok($('memory110').textContent.includes('#144021, #144316, #144468'));
for(const [key,k] of Object.entries({omit:0,other:0,train:1,all:1})){
 change('stress110',key);assert.ok($('impact110').textContent.includes(k+' fixed'));
}
broken=true;await $('check88').onclick();assert.match($('message110').textContent,/failed/);
const offline=page();
await startDissent110(offline.document,offline,null,null,{verify,live:async()=>({meta:{...meta,rule:'wrong'},receipt})});
assert.ok(offline.document.getElementById('check88').disabled);
assert.match(offline.document.getElementById('health').textContent,/offline/);
console.log('Verified 50 records, seven methods, eight memory subsets and offline controls.');
