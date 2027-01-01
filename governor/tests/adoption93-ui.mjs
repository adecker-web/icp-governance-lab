import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startAdoption93} from '../ui/adoption93.mjs';
import {forecast} from '../adoption93/model.mjs';
import model from '../adoption93/model.json' with {type:'json'};
import evidence from '../adoption93/independent.json' with {type:'json'};
import lock from '../adoption93/lock.json' with {type:'json'};
import {verify} from '../adoption93/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?adoption93'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
assert.equal(d.querySelectorAll('a[href="/?adoption93"]').length,1);
let meta,broken=false;
await startAdoption93(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>broken?[]:rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
let n=0;
for(const k of ['fresh','replay']){
 change('group93',k);
 assert.equal($('case93').options.length,k==='fresh'?6:19);
 assert.equal($('table88').querySelectorAll('tr').length,5);
 for(const option of [...$('case93').options]){
  change('case93',option.value);
  const id=Number(option.textContent.match(/#(\d+)/)[1]),labels=evidence.labels.find(r=>r.id===id);
  assert.equal($('link93').href,'https://dashboard.internetcomputer.org/proposal/'+id);
  assert.equal($("jump93").hidden,labels.delay===null);
  if(labels.delay!==null){$("jump93").click();assert.equal(Number($("day93").value),labels.delay);assert.match($("delay93").textContent,/chance of reaching/)}
  const rows=lock.rows.find(x=>x.id===id).days;
  for(const [i,b] of [...$('timeline88').children].entries()){
   b.click();
   assert.equal($('day93').value,String(i));
   assert.equal(b.getAttribute('aria-pressed'),'true');
   assert.equal($('actual93').textContent,labels.y[i]?'Arrival recorded':'No arrival');
   assert.equal($('chance93').textContent,(rows[i][0][3]/100).toFixed(1)+'%');
   for(const [name,value] of [['adopt93',rows[i][1][1]],['timing93',rows[i][2]],['product93',rows[i][0][3]]])
    assert.equal($(name).textContent,(value/100).toFixed(1)+'%');
   n++;
  }
  await $('check88').onclick();assert.match($('message93').textContent,/matched all 21/);
 }
}
assert.equal(n,525);broken=true;
await $('check88').onclick();assert.match($('message93').textContent,/failed/);
const bad=make();
await startAdoption93(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('525 timeline entries, 25 release checks, mismatch and offline fallback verified.');
