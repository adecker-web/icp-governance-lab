import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startIntent92} from '../ui/intent92.mjs';
import {forecast} from '../intent92/model.mjs';
import model from '../intent92/model.json' with {type:'json'};
import evidence from '../intent92/independent.json' with {type:'json'};
import lock from '../intent92/lock.json' with {type:'json'};
import {verify} from '../intent92/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?intent92'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
assert.equal(d.querySelectorAll('a[href="/?intent92"]').length,1);
let meta,broken=false;
await startIntent92(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>broken?[]:rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
let n=0;
for(const k of ['fresh','replay']){
 change('group92',k);
 assert.equal($('case92').options.length,k==='fresh'?6:19);
 assert.equal($('table88').querySelectorAll('tr').length,8);
 for(const option of [...$('case92').options]){
  change('case92',option.value);
  const id=Number(option.textContent.match(/#(\d+)/)[1]),labels=evidence.labels.find(r=>r.id===id);
  assert.equal($('link92').href,'https://dashboard.internetcomputer.org/proposal/'+id);
  assert.equal($("jump92").hidden,labels.delay===null);
  if(labels.delay!==null){$("jump92").click();assert.equal(Number($("day92").value),labels.delay);assert.match($("delay92").textContent,/chance of reaching/)}
  const rows=lock.rows.find(x=>x.id===id).days;
  for(const [i,b] of [...$('timeline88').children].entries()){
   b.click();
   assert.equal($('day92').value,String(i));
   assert.equal(b.getAttribute('aria-pressed'),'true');
   assert.equal($('actual92').textContent,labels.y[i]?'Arrival recorded':'No arrival');
   assert.equal($('chance92').textContent,(rows[i][0][6]/100).toFixed(1)+'%');
   n++;
  }
  await $('check88').onclick();assert.match($('message92').textContent,/matched all 21/);
 }
}
assert.equal(n,525);broken=true;
await $('check88').onclick();assert.match($('message92').textContent,/failed/);
const bad=make();
await startIntent92(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('525 timeline entries, 25 release checks, mismatch and offline fallback verified.');
