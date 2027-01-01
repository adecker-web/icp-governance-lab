import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startAdaptive99} from '../ui/adaptive99.mjs';
import {forecast} from '../adaptive99/model.mjs';
import model from '../adaptive99/model.json' with {type:'json'};
import report from '../adaptive99/report.json' with {type:'json'};
import {verify} from '../adaptive99/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?adaptive99'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
const pct=v=>(v/100).toFixed(2)+'%';
assert.equal(d.querySelectorAll('a[href="/?adaptive99"]').length,1);
let meta,broken=false;
await startAdaptive99(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>broken?[]:rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
assert.equal($('case99').value,'144832');
assert.equal($('table88').querySelectorAll('tr').length,7);
assert.equal($('table88').querySelectorAll('.best99').length,2);
assert.equal($('by99').textContent,'19.02%');
const old=$('check88').onclick();change('step99',0);await old;
assert.equal($('message99').textContent,'');
const tested=new Set(),states=new Set();
for(const [key,n] of [['examples',2],['new',11],['fresh',6],['replay',17]]){
 change('group99',key);assert.equal($('case99').options.length,n);
 for(const option of [...$('case99').options]){
  change('case99',option.value);
  const id=Number(option.value),r=report.rows.find(v=>v.id===id);
  assert.equal($('proposal99').href,'https://dashboard.internetcomputer.org/proposal/'+id);
  assert.equal($('step99').options.length,r.checks.length);
  for(const [i,a] of r.checks.entries()){
   change('step99',i);
   assert.equal($('by99').textContent,pct(a.by[5]));
   assert.equal($('next99').textContent,pct(a.next[5]));
   assert.deepEqual([...$('weights99').querySelectorAll('meter')].map(m=>m.value),a.weights);
   assert.ok($('evidence99').textContent.startsWith(a.n+' earlier'));
   if(r.x[4])assert.match($('evidence99').textContent,/label was new/);
   await $('check88').onclick();assert.match($('message99').textContent,/matched the forecast/);
   states.add([id,a.t].join('/'));
  }
  tested.add(id);
 }
}
assert.equal(tested.size,23);assert.equal(states.size,244);broken=true;
await $('check88').onclick();assert.match($('message99').textContent,/failed/);
const bad=make();
await startAdaptive99(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('Verified all 23 releases, 244 weight displays, all estimates, stale replies and offline states.');
