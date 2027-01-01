import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startBounded100} from '../ui/bounded100.mjs';
import {forecast} from '../bounded100/model.mjs';
import model from '../bounded100/model.json' with {type:'json'};
import report from '../bounded100/report.json' with {type:'json'};
import {verify} from '../bounded100/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?bounded100'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
const pct=v=>(v/100).toFixed(2)+'%';
assert.equal(d.querySelectorAll('a[href="/?bounded100"]').length,1);
let meta,broken=false;
await startBounded100(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>broken?[]:rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
for(const btn of $('compare100').children){
 btn.click();
 const stats=btn.value==='all'?report.all:report.groups[btn.value];
 assert.equal(btn.getAttribute('aria-pressed'),'true');
 assert.equal($('table88').querySelectorAll('.best100').length,3);
 const row=$('table88').querySelector('tr:last-child');
 assert.deepEqual([...row.cells].slice(1).map(v=>v.textContent),[...stats.scores.map(v=>v[3]),stats.distribution[2]].map(v=>v.toFixed(6)));
}
const old=$('check88').onclick();change('step100',1);await old;
assert.equal($('message100').textContent,'');
const states=new Set();
for(const [key,n] of [['false',2],['sample',4],['fresh',6],['replay',17]]){
 change('group100',key);assert.equal($('case100').options.length,n);
 for(const option of [...$('case100').options]){
  change('case100',option.value);
  const id=Number(option.value),r=report.rows.find(v=>v.id===id);
  assert.equal($('proposal100').href,'https://dashboard.internetcomputer.org/proposal/'+id);
  assert.equal($('step100').options.length,r.rows.length);
  assert.ok($('description100').textContent.includes(pct(r.first[1])));
  assert.equal($('plot100').querySelector('polyline').getAttribute('points').split(' ').length,289);
  assert.equal($('legend100').lastElementChild.hidden,!r.active);
  for(const [i,a] of r.rows.entries()){
   change('step100',i);
   assert.equal($('by100').textContent,pct(a.value[0]));
   assert.equal($('next100').textContent,pct(a.value[1]));
   assert.ok($('byRef100').textContent.includes(pct(a.equal[0])));
   await $('check88').onclick();assert.match($('message100').textContent,/matched the forecast/);
   states.add([id,a.j].join('/'));
  }
 }
}
assert.equal(states.size,94);broken=true;
await $('check88').onclick();assert.match($('message100').textContent,/failed/);
const bad=make();
await startBounded100(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('Verified all 94 checks, 23 curves, all periods, stale replies and offline behavior.');
