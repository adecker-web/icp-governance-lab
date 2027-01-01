import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startEvent106} from '../ui/event106.mjs';
import {verify} from '../event106/api.mjs';
import {predict} from '../event106/model.mjs';
import fixed from '../event106/lock.json' with {type:'json'};
import records from '../event106/records.json' with {type:'json'};
import receipt from '../event106/opening.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?event106'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const meta=await verify(receipt);
let broken=false;
await startEvent106(d,w,null,null,{verify,live:async()=>({receipt,meta,
 predict:async rows=>broken?[]:rows.map(x=>predict(fixed.model,x))})});
assert.equal($('health').textContent,'Lab certificate verified');
const old=$('check88').onclick();change("step106",2);await old;
assert.equal($('message106').textContent,'');
for(const button of $('compare100').children){
 button.click();assert.equal(button.getAttribute('aria-pressed'),'true');
 assert.equal($('table88').querySelectorAll('tr').length,5);
}
for(const [group,count] of [['alarm',6],['one',14],['quiet',30],['all',50]]){
 change('group106',group);
 const seen=new Set();
 for(const id of [...$('case106').options].map(o=>o.value)){
  change('case106',id);
  for(const v of [...$('step106').options].map(o=>o.value)){
   change('step106',v);
   const rec=records.find(r=>r.id===+id&&r.j===+v);
   assert.equal($('record106').textContent,rec.key);seen.add(rec.key);
   assert.equal($('value106').textContent,(rec.answer[1]/100).toFixed(2)+'%');
   assert.equal($('base106').textContent,(rec.x[0]/100).toFixed(2)+'%');
   assert.equal($('plot106').querySelectorAll('circle').length,1);
   assert.equal($('ticks106').querySelector('button[aria-pressed="true"]'),$('ticks106').children[+v]);
   assert.equal($('family106').children.length,rec.x[1]+1);
   assert.equal($('seen106').children.length,rec.x[2]||1);
   await $('check88').onclick();assert.match($('message106').textContent,/Verified the evidence/);
  }
 }
 assert.equal(seen.size,count);
}
change('group106','alarm');
assert.equal($('value106').textContent,'39.81%');
assert.equal($('before106').textContent,'Deployment expected');
for(let k=0;k<=47;k++){
 $('breadth106').value=k;$('breadth106').oninput();
 const pct=[72.57,72.57,39.81,24.85,14.18][Math.min(k,4)];
 assert.ok($('effect106').textContent.includes('→ '+pct+'%'));
 assert.equal($('value106').textContent,'39.81%');
}
$('reset106').click();assert.equal($('number106').textContent,'2');
$('ticks106').lastChild.click();assert.equal($('value106').textContent,'14.18%');
$('compare100').children[1].click();assert.match($('result106').textContent,/identical/);
$('compare100').children[0].click();assert.match($('result106').textContent,/22.4%/);
broken=true;await $('check88').onclick();assert.match($('message106').textContent,/failed/);
const offline=page();
await startEvent106(offline.document,offline,null,null,{verify,live:async()=>({meta:{...meta,rule:'wrong'},receipt})});
assert.ok(offline.document.getElementById('check88').disabled);
assert.match(offline.document.getElementById('health').textContent,/offline/);
console.log('50 forecasts, event timelines, simulations, changed replies and offline controls verified.');
