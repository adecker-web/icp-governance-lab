import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startRecall109} from '../ui/recall109.mjs';
import {verify} from '../recall109/api.mjs';
import {predict} from '../recall109/model.mjs';
import fixed from '../recall109/lock.json' with {type:'json'};
import records from '../recall109/records.json' with {type:'json'};
import receipt from '../recall109/opening.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?recall109'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const meta=await verify(receipt);
let broken=false;
await startRecall109(d,w,null,null,{verify,live:async()=>({receipt,meta,
 predict:async rows=>broken?[]:rows.map(x=>predict(fixed.model,x))})});
assert.equal($('health').textContent,'Lab certificate verified');
const old=$('check88').onclick();change("step109",1);await old;
assert.equal($('message109').textContent,'');
import study from '../recall109/challenge.json' with {type:'json'};
for(const button of $('compare100').children){
 button.click();assert.equal(button.getAttribute('aria-pressed'),'true');
 const s=study.strategies[button.value];
 assert.equal($('matrix109').children.length,46);
 assert.equal($('matrix109').querySelectorAll('.cell109-3').length,s.caught);
 assert.equal($('matrix109').querySelectorAll('.cell109-1').length,s.correct);
 for(const cost of [0,10,25,50,100]){
  $('price109').value=cost;$('price109').oninput();
  assert.ok($('cost109').textContent.includes((5-s.caught+s.flagged*cost/100).toFixed(2)+' units'));
 }
 $('reset109').click();assert.equal($('price109').value,'25');
}
for(const [group,count] of [['miss',5],['review',5],['events',4],['all',50]]){
 change('group109',group);
 const seen=new Set();
 for(const id of [...$('case109').options].map(o=>o.value)){
  change('case109',id);
  for(const v of [...$('step109').options].map(o=>o.value)){
   change('step109',v);
   const rec=records.find(r=>r.id===+id&&r.j===+v);
   assert.equal($('record109').textContent,rec.key);seen.add(rec.key);
   assert.equal($('value109').textContent,(rec.answer[2]/100).toFixed(2)+'%');
   assert.equal($('base109').textContent,(rec.answer[3]/100).toFixed(2)+'%');
   assert.equal($('table88').querySelectorAll('tr').length,rec.answer[5]+1);
   assert.equal($('table88').querySelectorAll('.warn109').length,rec.answer[6]);
   assert.ok($('time109').textContent.includes('UTC'));
   await $('check88').onclick();assert.match($('message109').textContent,/Verified the evidence/);
  }
 }
 assert.equal(seen.size,count);
}
change('group109','miss');assert.equal($('case109').value,'144021');
assert.match($('votes109').textContent,/1 of 3/);assert.equal($('value109').textContent,'70.78%');
for(const [key,k] of Object.entries({omit:3,late:4,narrow:2,wide:5,full:5})){
 change('stress109',key);assert.ok($('impact109').textContent.startsWith(k+' of 5'));
}
broken=true;await $('check88').onclick();assert.match($('message109').textContent,/failed/);
const offline=page();
await startRecall109(offline.document,offline,null,null,{verify,live:async()=>({meta:{...meta,rule:'wrong'},receipt})});
assert.ok(offline.document.getElementById('check88').disabled);
assert.match(offline.document.getElementById('health').textContent,/offline/);
console.log('Verified 50 records, five review strategies, memory tests, costs and offline controls.');
