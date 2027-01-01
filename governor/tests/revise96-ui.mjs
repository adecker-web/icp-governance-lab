import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startRevise96} from '../ui/revise96.mjs';
import {forecast} from '../revise96/model.mjs';
import model from '../revise96/model.json' with {type:'json'};
import evidence from '../adoption93/independent.json' with {type:'json'};
import lock from '../revise96/lock.json' with {type:'json'};
import {verify} from '../revise96/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?revise96'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
assert.equal(d.querySelectorAll('a[href="/?revise96"]').length,1);
let meta,broken=false;
await startRevise96(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>broken?[]:rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
let n=0,reversed=0;change('filter96','all');
for(const k of ['fresh','replay']){
 change('group96',k);
 assert.equal($('case96').options.length,k==='fresh'?6:17);
 assert.equal($('table88').querySelectorAll('tr').length,5);
 for(const mode of ['kept','revised']){
  change('filter96',mode);
  assert.ok($('case96').options.length);
  for(const option of [...$('case96').options]){
   change('case96',option.value);
   const id=Number(option.value),r=lock.rows.find(v=>v.id===id);
   assert.equal($('proposal96').href,'https://dashboard.internetcomputer.org/proposal/'+id);
   assert.equal($('chance96').textContent,(r.delay[6]/100).toFixed(2)+'%');
   assert.equal($('outcome96').textContent,evidence.labels.find(x=>x.id===id).active?'Deployed':'Stayed inactive');
   assert.equal(!r.answer[0][3],mode==='revised');
   assert.equal($('bars94').children.length,4);
   assert.equal($('decision96').textContent,mode==='revised'?'Reversed Phase 94':'Kept Phase 94');
   if(mode==='revised')reversed++;
   assert.equal($('evidence92').children.length,5);
   await $('check88').onclick();assert.match($('message96').textContent,/matched the forecast/);
   n++;
  }
 }
 change('filter96','all');
}
assert.equal(n,23);assert.equal(reversed,8);broken=true;
await $('check88').onclick();assert.match($('message96').textContent,/failed/);
const bad=make();
await startRevise96(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('Verified 23 delayed releases, eight reversals and live mismatch and offline states.');
