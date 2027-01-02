import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startMix108} from '../ui/mix108.mjs';
import {verify} from '../mix108/api.mjs';
import {predict} from '../mix108/model.mjs';
import fixed from '../mix108/lock.json' with {type:'json'};
import records from '../mix108/records.json' with {type:'json'};
import receipt from '../mix108/opening.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?mix108'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const meta=await verify(receipt);
let broken=false;
await startMix108(d,w,null,null,{verify,live:async()=>({receipt,meta,
 predict:async rows=>broken?[]:rows.map(x=>predict(fixed.model,x))})});
assert.equal($('health').textContent,'Lab certificate verified');
const old=$('check88').onclick();change("step108",1);await old;
assert.equal($('message108').textContent,'');
import rehearsal from '../mix108/rehearsal.json' with {type:'json'};
for(const button of $('compare100').children){
 button.click();assert.equal(button.getAttribute('aria-pressed'),'true');
 assert.equal($('table88').querySelectorAll('tr').length,7);
}
for(const [group,count] of [['variants',6],['waves',6],['errors',10],['all',50]]){
 change('group108',group);
 const seen=new Set();
 for(const id of [...$('case108').options].map(o=>o.value)){
  change('case108',id);
  for(const v of [...$('step108').options].map(o=>o.value)){
   change('step108',v);
   const rec=records.find(r=>r.id===+id&&r.j===+v);
   assert.equal($('record108').textContent,rec.key);seen.add(rec.key);
   assert.equal($('value108').textContent,(rec.answer[2]/100).toFixed(2)+'%');
   assert.equal($('base108').textContent,(rec.x[2]/100).toFixed(2)+'%');
   assert.equal($('fleet108').children.length,47);
   assert.ok($('time108').textContent.includes('UTC'));
   assert.equal($('sim108').hidden,rec.x[0]!==3);
   if(rec.x[0]===3&&group==='variants'){
    const test=rehearsal.scenarios.find(s=>s.id===+id&&s.j===+v);
    for(const [n,[next]] of test.values.entries()){
     $('count108').value=n;$('count108').oninput();
     assert.ok($('what108').textContent.includes((next/100).toFixed(2)+'%'));
     assert.equal($('record108').textContent,rec.key);
     assert.equal($('fleet108').children.length,47);
    }
    $('reset108').click();assert.equal(+$('count108').value,test.observed);
   }
   await $('check88').onclick();assert.match($('message108').textContent,/Verified the evidence/);
  }
 }
 assert.equal(seen.size,count);
}
change('group108','variants');
assert.equal($('value108').textContent,'60.12%');
assert.equal($('count108').value,'3');
assert.match($('outcome108').textContent,/7h 28m 12s/);
$('compare100').children[1].click();assert.match($('result108').textContent,/6.32% lower/);
$('compare100').children[0].click();assert.match($('result108').textContent,/15.94% lower/);
for(const [method,result] of Object.entries(rehearsal.reviews)){
 change('rule108',method);assert.equal($('caught108').textContent,result.caught+' of 5');
 assert.equal($('kept108').textContent,result.kept+' of 46');
}
change('rule108','omit');assert.equal($('caught108').textContent,'1 of 5');
assert.equal($('kept108').textContent,'44 of 46');
broken=true;await $('check88').onclick();assert.match($('message108').textContent,/failed/);
const offline=page();
await startMix108(offline.document,offline,null,null,{verify,live:async()=>({meta:{...meta,rule:'wrong'},receipt})});
assert.ok(offline.document.getElementById('check88').disabled);
assert.match(offline.document.getElementById('health').textContent,/offline/);
console.log('50 forecasts, 234 simulated splits, review costs, altered replies and offline controls verified.');
