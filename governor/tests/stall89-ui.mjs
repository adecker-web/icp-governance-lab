import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startStall89} from '../ui/stall89.mjs';
import {forecast} from '../stall89/model.mjs';
import model from '../stall89/model.json' with {type:'json'};
import evidence from '../stall89/independent.json' with {type:'json'};
import {verify} from '../stall89/api.mjs';
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?stall89'}).window;
const w=make(),d=w.document,$=id=>d.getElementById(id);
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
assert.equal(d.querySelectorAll('a[href="/?stall89"]').length,1);
let meta;
await startStall89(d,w,null,null,{verify:async v=>meta=await verify(v),
 live:async()=>({meta,predict:async rows=>rows.map(r=>forecast(model,r))})});
assert.equal($('health').textContent,'Lab checkpoint verified');
let n=0;
for(const g of ['fresh','replay']){
 change('group89',g);
 assert.equal($('case89').options.length,g==='fresh'?9:29);
 for(const option of [...$('case89').options]){
  change('case89',option.value);
  const [,id,day]=option.textContent.match(/#(\d+) · Day (\d+)/);
  const row=evidence.labels.find(r=>r.id===Number(id));
  assert.equal($('link89').href,'https://dashboard.internetcomputer.org/proposal/'+id);
  for(const k of [1,2]){
   change('window89',k);
   assert.equal($('actual89').textContent,row.outcomes[day-1][k]?'Arrival recorded':'No arrival');
   await $('check88').onclick();
   assert.match($('message89').textContent,/matched the daily/);n++;
  }
 }
 for(const k of [...$('method89').options]){
  change('method89',k.value);
  const bins=[...$('bins89').querySelectorAll('tr')].slice(1);
  assert.equal(bins.reduce((a,v)=>a+Number(v.children[1].textContent),0),g==='fresh'?6:19);
 }
}
assert.equal(n,76);
const bad=make();
await startStall89(bad.document,bad,null,null,{verify,live:async()=>({meta:{tag:'bad'}})});
assert.ok(bad.document.getElementById('check88').disabled);
assert.match(bad.document.getElementById('health').textContent,/offline/);
console.log('All 76 recovery views, five calibration series, both groups and offline fallback verified.');
