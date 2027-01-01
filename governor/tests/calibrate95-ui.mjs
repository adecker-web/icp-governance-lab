import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startCalibrate95} from '../ui/calibrate95.mjs';
import {forecast} from '../calibrate95/model.mjs';
import inputs from '../calibrate95/input.json' with {type:'json'};
import model from '../calibrate95/model.json' with {type:'json'};
import evidence from '../adoption93/independent.json' with {type:'json'};
import lock from '../calibrate95/lock.json' with {type:'json'};
import {verify} from '../calibrate95/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?calibrate95'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
assert.equal(d.querySelectorAll('a[href="/?calibrate95"]').length,1);
let meta,broken=false;
await startCalibrate95(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>broken?[]:rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
let n=0,held=0;
for(const k of ['fresh','replay']){
 change('group95',k);
 assert.equal($('case95').options.length,k==='fresh'?6:17);
 assert.equal($('table88').querySelectorAll('tr').length,5);
 for(const mode of ['used','held']){
  change('filter95',mode);
  assert.ok($('case95').options.length);
  for(const option of [...$('case95').options]){
   change('case95',option.value);
   const id=Number(option.value),r=lock.rows.find(v=>v.id===id);
   assert.equal($('proposal95').href,'https://dashboard.internetcomputer.org/proposal/'+id);
   assert.match($('source95').href,/compare\/[a-f0-9]{40}\.\.\.[a-f0-9]{40}$/);
   assert.equal($('chance95').textContent,(r.delay[4]/100).toFixed(2)+'%');
   assert.equal($('outcome95').textContent,evidence.labels.find(x=>x.id===id).active?'Deployed':'Stayed inactive');
   assert.equal(!!inputs[k].find(v=>v.id===id).x[5],mode==='held');
   assert.equal($('bars94').children.length,5);
   assert.equal($('decision95').textContent,(r.answer[0][1]/100).toFixed(2)+'% weight on context');
   if(mode==='held')held++;
   assert.equal($('evidence92').children.length,7);
   await $('check88').onclick();assert.match($('message95').textContent,/matched the forecast/);
   n++;
  }
 }
 change('filter95','all');
}
assert.equal(n,23);assert.equal(held,8);broken=true;
await $('check88').onclick();assert.match($('message95').textContent,/failed/);
const bad=make();
await startCalibrate95(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('Verified 23 delayed releases, eight deferrals and live mismatch and offline states.');
