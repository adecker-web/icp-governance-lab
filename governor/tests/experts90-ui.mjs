import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startExperts90} from '../ui/experts90.mjs';
import {forecast} from '../experts90/model.mjs';
import model from '../experts90/model.json' with {type:'json'};
import evidence from '../experts90/independent.json' with {type:'json'};
import lock from '../experts90/lock.json' with {type:'json'};
import {verify} from '../experts90/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?experts90'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
assert.equal(d.querySelectorAll('a[href="/?experts90"]').length,1);
let meta,broken=false;
await startExperts90(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>broken?[]:rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
let n=0;
for(const k of ['fresh','replay']){
 change('group90',k);
 assert.equal($('case90').options.length,k==='fresh'?6:19);
 assert.equal($('table88').querySelectorAll('tr').length,10);
 for(const option of [...$('case90').options]){
  change('case90',option.value);
  const id=Number(option.textContent.match(/#(\d+)/)[1]),labels=evidence.labels.find(r=>r.id===id);
  assert.equal($('link90').href,'https://dashboard.internetcomputer.org/proposal/'+id);
  const rows=lock.rows.find(x=>x.id===id).days;
  for(const [i,b] of [...$('timeline88').children].entries()){
   b.click();
   assert.equal($('day90').value,String(i));
   assert.equal(b.getAttribute('aria-pressed'),'true');
   assert.equal($('actual90').textContent,labels.y[i]?'Arrival recorded':'No arrival');
   assert.equal($('chance90').textContent,(rows[i][8]/100).toFixed(1)+'%');
   assert.equal([...$('weights90').querySelectorAll('meter')].reduce((a,m)=>a+m.value,0),4);
   n++;
  }
  await $('check88').onclick();assert.match($('message90').textContent,/matched all 21/);
 }
}
assert.equal(n,525);broken=true;
await $('check88').onclick();assert.match($('message90').textContent,/failed/);
const bad=make();
await startExperts90(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('525 timeline entries, 25 release checks, mismatch and offline fallback verified.');
