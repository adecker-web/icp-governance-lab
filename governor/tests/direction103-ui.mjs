import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startDirection103} from '../ui/direction103.mjs';
import {verify} from '../direction103/api.mjs';
import {predict} from '../direction103/model.mjs';
import fixed from '../direction103/lock.json' with {type:'json'};
import records from '../direction103/records.json' with {type:'json'};
import receipt from '../direction103/opening.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?direction103'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const meta=await verify(receipt);
let broken=false;
await startDirection103(d,w,null,null,{verify,live:async()=>({receipt,meta,
 predict:async rows=>broken?[]:rows.map(x=>predict(fixed.model,x))})});
assert.equal($('health').textContent,'Lab certificate verified');
const old=$('check88').onclick();change('step103',3);await old;
assert.equal($('message103').textContent,'');
for(const button of $('compare100').children){
 button.click();assert.equal(button.getAttribute('aria-pressed'),'true');
 assert.equal($('table88').querySelectorAll('tr').length,8);
}
for(const [filter,n] of [['flip',2],['limits',4],['changed',52],['parent',26],['child',52],['all',94]]){
 change('group103',filter);
 const keys=new Set();
 for(const item of [...$('case103').options]){
  change('case103',item.value);
  for(const point of [...$('step103').options]){
   change('step103',point.value);
   const r=records.find(v=>v.id===Number(item.value)&&v.j===Number(point.value));
   keys.add(r.key);
   if(filter==='limits')assert.match($('limit103').textContent,/False alarm/);
   assert.equal($('record103').textContent,r.key);
   assert.equal($('value103').textContent,(r.answer[1]/100).toFixed(2)+'%');
   assert.equal($('base103').textContent,(r.x[3]/100).toFixed(2)+'%');
   assert.equal($('family103').querySelectorAll('a').length,r.x[0]?2:1);
   assert.equal($('plot103').querySelectorAll('polyline').length,2);
   await $('check88').onclick();assert.match($('message103').textContent,/Verified the evidence/);
  }
 }
 assert.equal(keys.size,n);
}
assert.equal($('scenario103').options.length,19);
for(const option of $('scenario103').options){
 change('scenario103',option.value);
 assert.ok(Number($('loss103').textContent)>0);
 assert.ok(Number($('oldloss103').textContent)>0);
 assert.ok($('explain103').textContent.length>10);
}
change('scenario103','flip-144740');assert.match($('effect103').textContent,/higher/);
change('scenario103','group-1');assert.match($('effect103').textContent,/Tied/);
change('scenario103','base');assert.equal($('effect103').textContent,'14.4% lower');
broken=true;await $('check88').onclick();assert.match($('message103').textContent,/failed/);
const offline=page();
await startDirection103(offline.document,offline,null,null,{verify,live:async()=>({meta:{...meta,rule:'wrong'},receipt})});
assert.ok(offline.document.getElementById('check88').disabled);
assert.match(offline.document.getElementById('health').textContent,/offline/);
console.log('94 records, evidence links, group filters, replay, changed replies and offline controls verified.');
