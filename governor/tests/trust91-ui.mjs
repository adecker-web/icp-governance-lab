import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startTrust91} from '../ui/trust91.mjs';
import {forecast} from '../trust91/model.mjs';
import model from '../trust91/model.json' with {type:'json'};
import evidence from '../experts90/independent.json' with {type:'json'};
import lock from '../trust91/lock.json' with {type:'json'};
import {verify} from '../trust91/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?trust91'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
assert.equal(d.querySelectorAll('a[href="/?trust91"]').length,1);
let meta,broken=false;
await startTrust91(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>broken?[]:rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
let n=0;
for(const k of ['fresh','replay']){
 change('group91',k);
 assert.equal($("against91").options.length,9);
 for(const b of [...$("against91").options]){change("against91",b.value);assert.match($("sensitivity91").textContent,/Leaving one release out/)}
 assert.equal($('case91').options.length,k==='fresh'?6:19);
 assert.equal($('table88').querySelectorAll('tr').length,11);
 for(const option of [...$('case91').options]){
  change('case91',option.value);
  const id=Number(option.textContent.match(/#(\d+)/)[1]),labels=evidence.labels.find(r=>r.id===id);
  assert.equal($('link91').href,'https://dashboard.internetcomputer.org/proposal/'+id);
  const rows=lock.rows.find(x=>x.id===id).days;
  for(const [i,b] of [...$('timeline88').children].entries()){
   b.click();
   assert.equal($('day91').value,String(i));
   assert.equal(b.getAttribute('aria-pressed'),'true');
   assert.equal($('actual91').textContent,labels.y[i]?'Arrival recorded':'No arrival');
   assert.equal($('chance91').textContent,(rows[i][9]/100).toFixed(1)+'%');
   assert.equal([...$("votes91").children].reduce((a,t)=>a+parseInt(t.lastChild.textContent),0),100);
   n++;
  }
  await $('check88').onclick();assert.match($('message91').textContent,/matched all 21/);
 }
}
assert.equal(n,525);broken=true;
await $('check88').onclick();assert.match($('message91').textContent,/failed/);
const bad=make();
await startTrust91(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('525 timeline entries, 25 release checks, mismatch and offline fallback verified.');
