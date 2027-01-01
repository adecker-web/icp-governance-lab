import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startPaired102} from '../ui/paired102.mjs';
import {verify} from '../paired102/api.mjs';
import {predict} from '../paired102/model.mjs';
import fixed from '../paired102/lock.json' with {type:'json'};
import records from '../paired102/records.json' with {type:'json'};
import receipt from '../paired102/opening.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?paired102'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const meta=await verify(receipt);
let broken=false;
await startPaired102(d,w,null,null,{verify,live:async()=>({receipt,meta,
 predict:async rows=>broken?[]:rows.map(x=>predict(fixed.model,x))})});
assert.equal($('health').textContent,'Lab certificate verified');
const old=$('check88').onclick();change('step102',3);await old;
assert.equal($('message102').textContent,'');
for(const button of $('compare100').children){
 button.click();assert.equal(button.getAttribute('aria-pressed'),'true');
 assert.equal($('table88').querySelectorAll('tr').length,6);
}
for(const [filter,n] of [['flip',4],['changed',48],['parent',26],['child',52],['all',94]]){
 change('group102',filter);
 const keys=new Set();
 for(const item of [...$('case102').options]){
  change('case102',item.value);
  for(const point of [...$('step102').options]){
   change('step102',point.value);
   const r=records.find(v=>v.id===Number(item.value)&&v.j===Number(point.value));
   keys.add(r.key);
   assert.equal($('record102').textContent,r.key);
   assert.equal($('value102').textContent,(r.answer[1]/100).toFixed(2)+'%');
   assert.equal($('base102').textContent,(r.x[4]/100).toFixed(2)+'%');
   assert.equal($('family102').querySelectorAll('a').length,r.x[0]?2:1);
   const bars=[...$('paths102').querySelectorAll('meter')];
   assert.equal(bars.length,r.x[0]?4:0);
   if(bars.length){
    assert.equal(bars.reduce((a,m)=>a+m.value,0),bars[0].max);
    assert.equal($('paths102').querySelectorAll('.actual102').length,1);
   }
   await $('check88').onclick();assert.match($('message102').textContent,/Verified the evidence/);
  }
 }
 assert.equal(keys.size,n);
}
broken=true;await $('check88').onclick();assert.match($('message102').textContent,/failed/);
const offline=page();
await startPaired102(offline.document,offline,null,null,{verify,live:async()=>({meta:{...meta,rule:'wrong'},receipt})});
assert.ok(offline.document.getElementById('check88').disabled);
assert.match(offline.document.getElementById('health').textContent,/offline/);
console.log('94 records, evidence links, group filters, replay, changed replies and offline controls verified.');
