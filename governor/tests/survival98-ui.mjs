import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startSurvival98} from '../ui/survival98.mjs';
import {forecast} from '../survival98/model.mjs';
import model from '../survival98/model.json' with {type:'json'};
import report from '../survival98/report.json' with {type:'json'};
import {verify} from '../survival98/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?survival98'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
const slide=t=>{$('slider98').value=String(t);$('slider98').oninput()};
const pct=v=>(v/100).toFixed(2)+'%';
assert.equal(d.querySelectorAll('a[href="/?survival98"]').length,1);
let meta,broken=false;
await startSurvival98(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>broken?[]:rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
assert.equal($('case98').value,'144832');
assert.equal($('table88').querySelectorAll('tr').length,5);
assert.equal($('table88').querySelectorAll('.best98').length,2);
slide(7);assert.match($('state98').textContent,/No related/);
slide(8);assert.match($('state98').textContent,/appeared 7.5 h/);
slide(48);assert.equal($('deadline98').textContent,'37.78%');
assert.match($('state98').textContent,/remains possible/);
const old=$('check88').onclick();slide(47);await old;
assert.equal($('message98').textContent,'');
const tested=new Set(),marks=new Set();
for(const [key,n] of [['examples',2],['both',2],['fresh',6],['replay',17]]){
 change('group98',key);assert.equal($('case98').options.length,n);
 for(const option of [...$('case98').options]){
  change('case98',option.value);
  const id=Number(option.value),r=report.rows.find(v=>v.id===id);
  assert.equal($('proposal98').href,'https://dashboard.internetcomputer.org/proposal/'+id);
  assert.equal($('slider98').value,'0');
  assert.equal($('plot98').querySelectorAll('circle').length,2);
  for(const a of r.checks.filter(a=>a.range)){
   slide(a.t/3600);
   assert.equal($('deadline98').textContent,pct(a.by[3]));
   assert.equal($('next98').textContent,pct(a.next[3]));
   assert.ok($('evidence92').textContent.includes(a.range.map(pct).join(' – ')));
   await $('check88').onclick();assert.match($('message98').textContent,/matched the forecast/);
   marks.add([id,a.t].join('/'));
  }
  tested.add(id);
 }
}
assert.equal(tested.size,23);assert.equal(marks.size,94);broken=true;
await $('check88').onclick();assert.match($('message98').textContent,/failed/);
const bad=make();
await startSurvival98(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('Verified all 23 timelines, 94 landmarks, hourly peer evidence, stale replies and offline states.');
