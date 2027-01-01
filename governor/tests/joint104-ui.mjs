import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startJoint104} from '../ui/joint104.mjs';
import {verify} from '../joint104/api.mjs';
import {predict} from '../joint104/model.mjs';
import fixed from '../joint104/lock.json' with {type:'json'};
import records from '../joint104/records.json' with {type:'json'};
import receipt from '../joint104/opening.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?joint104'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const meta=await verify(receipt);
let broken=false;
await startJoint104(d,w,null,null,{verify,live:async()=>({receipt,meta,
 predict:async rows=>broken?[]:rows.map(x=>predict(fixed.model,x))})});
assert.equal($('health').textContent,'Lab certificate verified');
const old=$('check88').onclick();change('step104',3);await old;
assert.equal($('message104').textContent,'');
for(const button of $('compare100').children){
 button.click();assert.equal(button.getAttribute('aria-pressed'),'true');
 assert.equal($('table88').querySelectorAll('tr').length,5);
}
for(const [filter,n] of [['fixed',6],['miss',6],['next',6],['all',94]]){
 change('group104',filter);
 const keys=new Set();
 for(const item of [...$('case104').options]){
  change('case104',item.value);
  for(const point of [...$('step104').options]){
   change('step104',point.value);
   const r=records.find(v=>v.id===Number(item.value)&&v.j===Number(point.value));
   keys.add(r.key);
   if(filter==='miss'&&r.j<2)assert.match($('call104').textContent,/False alarm/);
   assert.equal($('record104').textContent,r.key);
   assert.equal($('value104').textContent,(r.answer[1]/100).toFixed(2)+'%');
   assert.equal($('base104').textContent,(r.x[3]/100).toFixed(2)+'%');
   assert.ok($('family104').querySelectorAll('a').length>0);
   assert.deepEqual([...$('paths104').querySelectorAll('meter')].map(v=>v.value),r.answer.slice(2,5));
   assert.equal($('paths104').querySelectorAll('.actual104').length,1);
   assert.ok($('rule104').textContent.includes('similar')||$('rule104').textContent.includes('matching'));
   await $('check88').onclick();assert.match($('message104').textContent,/Verified the evidence/);
  }
 }
 assert.equal(keys.size,n);
}
for(let k=0;k<=38;k++){
 $('matches104').value=k;$('matches104').oninput();
 assert.match($('effect104').textContent,k<5?/False alarm/:/Correct call/);
 assert.equal($('kept104').textContent,k+' / 38');
}
$('matches104').value=0;$('matches104').oninput();
$('reset104').click();assert.equal($('simBy104').textContent,'13.39%');
$('compare100').children[1].click();assert.match($('result104').textContent,/higher/);
$('compare100').children[0].click();assert.match($('result104').textContent,/9.0% lower/);
for(let v=0;v<=100;v++){
 $('weight104').value=v;$('weight104').oninput();
 assert.equal($('percent104').textContent,v+'%');
 if(v)assert.ok(Number($('month104').textContent)>0.199304);
 if(v)assert.ok(Number($('whole104').textContent)<0.206169);
}
broken=true;await $('check88').onclick();assert.match($('message104').textContent,/failed/);
const offline=page();
await startJoint104(offline.document,offline,null,null,{verify,live:async()=>({meta:{...meta,rule:'wrong'},receipt})});
assert.ok(offline.document.getElementById('check88').disabled);
assert.match(offline.document.getElementById('health').textContent,/offline/);
console.log('94 records, evidence links, group filters, replay, changed replies and offline controls verified.');
