import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startTiming107} from '../ui/timing107.mjs';
import {verify} from '../timing107/api.mjs';
import {predict} from '../timing107/model.mjs';
import fixed from '../timing107/lock.json' with {type:'json'};
import records from '../timing107/records.json' with {type:'json'};
import receipt from '../timing107/opening.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?timing107'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const meta=await verify(receipt);
let broken=false;
await startTiming107(d,w,null,null,{verify,live:async()=>({receipt,meta,
 predict:async rows=>broken?[]:rows.map(x=>predict(fixed.model,x))})});
assert.equal($('health').textContent,'Lab certificate verified');
const old=$('check88').onclick();change("step107",1);await old;
assert.equal($('message107').textContent,'');
for(const button of $('compare100').children){
 button.click();assert.equal(button.getAttribute('aria-pressed'),'true');
 assert.equal($('table88').querySelectorAll('tr').length,5);
}
for(const [group,count] of [['delay',6],['waves',6],['all',50]]){
 change('group107',group);
 const seen=new Set();
 for(const id of [...$('case107').options].map(o=>o.value)){
  change('case107',id);
  for(const v of [...$('step107').options].map(o=>o.value)){
   change('step107',v);
   const rec=records.find(r=>r.id===+id&&r.j===+v);
   assert.equal($('record107').textContent,rec.key);seen.add(rec.key);
   assert.equal($('value107').textContent,(rec.answer[2]/100).toFixed(2)+'%');
   assert.equal($('plot107').querySelectorAll('circle').length,1);
   assert.equal($('plot107').querySelector('polyline').getAttribute('points').split(' ').length,49);
   assert.ok($('time107').textContent.includes('UTC'));
   await $('check88').onclick();assert.match($('message107').textContent,/Verified the evidence/);
  }
 }
 assert.equal(seen.size,count);
}
change('group107','delay');
assert.equal($('base107').textContent,'86.86%');
assert.equal($('value107').textContent,'79.07%');
assert.match($('outcome107').textContent,/28h 55m 58s/);
assert.equal($('after107').textContent,'False alarm');
const r=records.find(r=>r.id===144468&&r.j===0);
for(let k=1;k<=48;k++){
 $('hours107').value=k;$('hours107').oninput();
 const x=r.x.slice();x[5]=k*3600;
 const p=predict(fixed.model,x)[2];
 assert.equal($('valueAt107').textContent,k+'h · '+(p/100).toFixed(2)+'%');
 assert.equal($('value107').textContent,'79.07%');
}
$('reset107').click();assert.equal($('hours107').value,'24');
change('group107','waves');
assert.equal($('value107').textContent,'49.02%');
assert.match($('switch107').textContent,/56.94% versus 39.81%/);
assert.match($('target107').textContent,/22h 31m 29s/);
$('compare100').children[1].click();assert.match($('result107').textContent,/0.44% higher/);
$('compare100').children[0].click();assert.match($('result107').textContent,/3.24% lower/);
change('method107',3);assert.match($('metric107').textContent,/0.09917/);
change('method107',6);assert.match($('metric107').textContent,/7 false alarms · 0 missed/);
assert.equal($('equal107').textContent,'173 of 173');
assert.equal($('params107').textContent,'8,655 → 6,924');
assert.match($('rankResult107').textContent,/0 of 85 fitting examples and 1 of 13/);
change('rank107',1);assert.match($('rankResult107').textContent,/67 of 85 fitting examples and 11 of 13/);
change('rank107',5);assert.match($('rankResult107').textContent,/0 of 294/);
broken=true;await $('check88').onclick();assert.match($('message107').textContent,/failed/);
const offline=page();
await startTiming107(offline.document,offline,null,null,{verify,live:async()=>({meta:{...meta,rule:'wrong'},receipt})});
assert.ok(offline.document.getElementById('check88').disabled);
assert.match(offline.document.getElementById('health').textContent,/offline/);
console.log('50 forecasts, timing curves, matching rules, changed replies and offline controls verified.');
