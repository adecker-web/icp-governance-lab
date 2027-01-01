import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startTransfer105} from '../ui/transfer105.mjs';
import {verify} from '../transfer105/api.mjs';
import {predict} from '../transfer105/model.mjs';
import fixed from '../transfer105/lock.json' with {type:'json'};
import records from '../transfer105/records.json' with {type:'json'};
import receipt from '../transfer105/opening.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?transfer105'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const meta=await verify(receipt);
let broken=false;
await startTransfer105(d,w,null,null,{verify,live:async()=>({receipt,meta,
 predict:async rows=>broken?[]:rows.map(x=>predict(fixed.model,x))})});
assert.equal($('health').textContent,'Lab certificate verified');
const old=$('check88').onclick();change('step105',3);await old;
assert.equal($('message105').textContent,'');
for(const button of $('compare100').children){
 button.click();assert.equal(button.getAttribute('aria-pressed'),'true');
 assert.equal($('table88').querySelectorAll('tr').length,7);
}
for(const [filter,n] of [['alarm',6],['weak',4],['skip',34],['partial',7],['full',53],['all',94]]){
 change('group105',filter);
 const keys=new Set();
 for(const item of [...$('case105').options]){
  change('case105',item.value);
  for(const point of [...$('step105').options]){
   change('step105',point.value);
   const r=records.find(v=>v.id===Number(item.value)&&v.j===Number(point.value));
   keys.add(r.key);
   if(filter==='alarm'&&r.j<2)assert.match($('call105').textContent,/False alarm/);
   assert.equal($('record105').textContent,r.key);
   assert.equal($('value105').textContent,(r.answer[1]/100).toFixed(2)+'%');
   assert.equal($('base105').textContent,(r.answer[11]/100).toFixed(2)+'%');
   assert.ok($('family105').querySelectorAll('a').length>0);
   assert.deepEqual([...$('paths105').querySelectorAll('meter')].map(v=>v.value),r.answer.slice(2,5));
   assert.equal($('paths105').querySelectorAll('.actual105').length,1);
   assert.ok($('rule105').textContent.includes(r.answer[10]+' scenarios'));
   assert.equal($('weight105').value,String(r.answer[5]));
   assert.equal($('simBy105').textContent,$('value105').textContent);
   await $('check88').onclick();assert.match($('message105').textContent,/Verified the evidence/);
  }
 }
 assert.equal(keys.size,n);
}
change('group105','alarm');
for(let k=0;k<=8;k++){
 $('weight105').value=k;$('weight105').oninput();
 assert.equal($('percent105').textContent,k*12.5+'%');
 assert.ok(parseFloat($('simBy105').textContent)>75);
 assert.match($('effect105').textContent,k?/fails/:/withheld/);
 assert.equal($('value105').textContent,'76.08%');
}
$('reset105').click();assert.equal($('simBy105').textContent,'76.08%');
change('group105','partial');assert.equal($('percent105').textContent,'62.5%');
$('compare100').children[1].click();assert.match($('result105').textContent,/lower/);
$('compare100').children[0].click();assert.match($('result105').textContent,/2.7% lower/);
broken=true;await $('check88').onclick();assert.match($('message105').textContent,/failed/);
const offline=page();
await startTransfer105(offline.document,offline,null,null,{verify,live:async()=>({meta:{...meta,rule:'wrong'},receipt})});
assert.ok(offline.document.getElementById('check88').disabled);
assert.match(offline.document.getElementById('health').textContent,/offline/);
console.log('94 records, evidence links, group filters, replay, changed replies and offline controls verified.');
