import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startEvidence101} from '../ui/evidence101.mjs';
import {verify} from '../evidence101/api.mjs';
import {predict} from '../evidence101/model.mjs';
import fixed from '../evidence101/lock.json' with {type:'json'};
import records from '../evidence101/records.json' with {type:'json'};
import receipt from '../evidence101/opening.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?evidence101'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const meta=await verify(receipt);
let broken=false;
await startEvidence101(d,w,null,null,{verify,live:async()=>({receipt,meta,
 predict:async rows=>broken?[]:rows.map(x=>predict(fixed.trained.robust.w,x))})});
assert.equal($('health').textContent,'Lab certificate verified');
const old=$('check88').onclick();change('step101',3);await old;
assert.equal($('message101').textContent,'');
for(const button of $('compare100').children){
 button.click();assert.equal(button.getAttribute('aria-pressed'),'true');
 assert.equal($('table88').querySelectorAll('tr').length,6);
}
for(const [filter,n] of [['changed',4],['disputed',9],['all',94]]){
 change('group101',filter);
 const keys=new Set();
 for(const item of [...$('case101').options]){
  change('case101',item.value);
  for(const point of [...$('step101').options]){
   change('step101',point.value);
   const r=records.find(v=>v.id===Number(item.value)&&v.j===Number(point.value));
   keys.add(r.key);
   assert.equal($('record101').textContent,r.key);
   assert.equal($('value101').textContent,(r.answers[0][1]/100).toFixed(2)+'%');
   assert.equal($('memory101').querySelectorAll('a').length,r.evidence.context.memory.length);
   assert.equal($('family101').querySelectorAll('a').length,r.evidence.context.peers.length);
   assert.equal($('plot101').querySelectorAll('polyline').length,2);
   await $('check88').onclick();assert.match($('message101').textContent,/Verified the evidence/);
  }
 }
 assert.equal(keys.size,n);
}
broken=true;await $('check88').onclick();assert.match($('message101').textContent,/failed/);
const offline=page();
await startEvidence101(offline.document,offline,null,null,{verify,live:async()=>({meta:{...meta,rule:'wrong'},receipt})});
assert.ok(offline.document.getElementById('check88').disabled);
assert.match(offline.document.getElementById('health').textContent,/offline/);
console.log('94 records, evidence links, group filters, replay, changed replies and offline controls verified.');
