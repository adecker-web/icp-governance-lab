import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
import {startSelect88} from '../ui/select88.mjs';
import lock from '../select88/lock.json' with {type:'json'};
import {forecast} from '../select88/model.mjs';
import model from '../select88/model.json' with {type:'json'};
const html=readFileSync('ui/index.html','utf8');
const make=()=>new JSDOM(html,{url:'https://example.org/?select88'}).window;
const win=make(),doc=win.document,$=id=>doc.getElementById(id);
const change=(id,x)=>{$(id).value=x;$(id).onchange()};
assert.equal(doc.querySelectorAll('a[href="/?select88"]').length,1);
await startSelect88(doc,win,null,null,{opening:null});
assert.equal($('health').textContent,'Local replay');
let n=0;
for(const group of ['fresh','replay']){
 change('group88',group);
 assert.equal($('case88').options.length,group==='fresh'?6:19);
 for(const o of [...$('case88').options]){
  change('case88',o.value);
  const p=lock.rows.find(r=>String(r.id)===o.value);
  assert.equal($('proposal88').href,'https://dashboard.internetcomputer.org/proposal/'+p.id);
  for(const [k,name] of lock.adoption.entries()){
   change('model88',name);
   assert.equal($('adopt88').textContent,(p.adoption[k]/100).toFixed(2)+'%');
   for(let i=0;i<21;i++){
    const b=$('timeline88').children[i];b.click();
    assert.equal($('daily88').textContent,(p.days[i][k+1]/100).toFixed(2)+'%');
    assert.equal(b.getAttribute('aria-pressed'),'true');n++;
   }
  }
  await $('check88').onclick();
  assert.match($('checkresult88').textContent,/matched all 21/);
 }
}
assert.equal(n,2100);
for(const ok of [true,false]){
 const w=make(),d=w.document,meta={id:'sample',tag:'test'};
 const predict=async rows=>rows.map(r=>forecast(model,r));
 await startSelect88(d,w,null,null,{opening:{},verify:async()=>meta,live:async()=>({meta:{...meta,tag:ok?'test':'altered'},predict})});
 assert.equal(d.getElementById('health').textContent,ok?'Lab checkpoint verified':'Local replay · Lab unavailable');
 await d.getElementById('check88').onclick();
 assert.match(d.getElementById('checkresult88').textContent,ok?/Live Lab matched/:/Local model matched/);
}
console.log('Verified all 2,100 timeline choices and checkpoint fallback states');
