import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startCompete97} from '../ui/compete97.mjs';
import {forecast} from '../compete97/model.mjs';
import model from '../compete97/model.json' with {type:'json'};
import audit from '../compete97/audit.json' with {type:'json'};
import lock from '../compete97/lock.json' with {type:'json'};
import {verify} from '../compete97/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?compete97'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
assert.equal(d.querySelectorAll('a[href="/?compete97"]').length,1);
let meta,broken=false;
await startCompete97(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>broken?[]:rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
assert.equal($('case97').value,'144832');
assert.equal($('table88').querySelectorAll('tr').length,5);
const tested=new Set();
for(const [key,n] of [['competition',2],['waiting',10],['fresh',6],['replay',17]]){
 change('group97',key);assert.equal($('case97').options.length,n);
 for(const option of [...$('case97').options]){
  change('case97',option.value);
  const id=Number(option.value),r=lock.rows.find(v=>v.id===id),a=audit.find(v=>v.id===id);
  assert.equal($('proposal97').href,'https://dashboard.internetcomputer.org/proposal/'+id);
  assert.equal($('first97').textContent,(r.delay[8]/100).toFixed(2)+'%');
  assert.equal($('later97').textContent,a.later.arrived?'Deployed':(r.answer[1][0]/100).toFixed(2)+'%');
  assert.equal($('bars94').children.length,a.later.arrived?2:4);
  if(key==='competition'){
   assert.equal($('later97').textContent,'30.00%');
   assert.match($('reason97').textContent,/time-only/);
   assert.ok($('early97').textContent.includes('#'+a.early.links[0].child));
  }
  await $('check88').onclick();assert.match($('message97').textContent,/matched the forecast/);
  tested.add(id);
 }
}
assert.equal(tested.size,23);broken=true;
await $('check88').onclick();assert.match($('message97').textContent,/failed/);
const bad=make();
await startCompete97(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('Verified all 23 first forecasts, 10 follow-ups, changing filters and offline readback.');
