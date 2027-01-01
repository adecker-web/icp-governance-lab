import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startContext94} from '../ui/context94.mjs';
import {forecast} from '../context94/model.mjs';
import model from '../context94/model.json' with {type:'json'};
import evidence from '../adoption93/independent.json' with {type:'json'};
import lock from '../context94/lock.json' with {type:'json'};
import {verify} from '../context94/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?context94'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
assert.equal(d.querySelectorAll('a[href="/?context94"]').length,1);
let meta,broken=false;
await startContext94(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>broken?[]:rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
let n=0,held=0;
for(const k of ['fresh','replay']){
 change('group94',k);
 assert.equal($('case94').options.length,k==='fresh'?6:17);
 assert.equal($('table88').querySelectorAll('tr').length,5);
 for(const mode of ['used','held']){
  change('filter94',mode);
  assert.ok($('case94').options.length);
  for(const option of [...$('case94').options]){
   change('case94',option.value);
   const id=Number(option.value),r=lock.rows.find(v=>v.id===id);
   assert.equal($('proposal94').href,'https://dashboard.internetcomputer.org/proposal/'+id);
   assert.match($('source94').href,/compare\/[a-f0-9]{40}\.\.\.[a-f0-9]{40}$/);
   assert.equal($('chance94').textContent,(r.delay[4]/100).toFixed(2)+'%');
   assert.equal($('outcome94').textContent,evidence.labels.find(x=>x.id===id).active?'Deployed':'Stayed inactive');
   assert.equal(!!r.answer[0][5],mode==='held');
   if(mode==='held')held++;
   assert.equal($('evidence92').children.length,7);
   await $('check88').onclick();assert.match($('message94').textContent,/matched the forecast/);
   n++;
  }
 }
 change('filter94','all');
}
assert.equal(n,23);assert.equal(held,8);broken=true;
await $('check88').onclick();assert.match($('message94').textContent,/failed/);
const bad=make();
await startContext94(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('Verified 23 delayed releases, eight deferrals and live mismatch and offline states.');
