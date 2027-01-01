import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
import {startForecast87} from '../ui/forecast87.mjs';
import {query,methods,forecast,names} from '../forecast87/model.mjs';
import m from '../forecast87/model.json' with {type:'json'};
import lock from '../forecast87/lock.json' with {type:'json'};
import labels from '../forecast87/outcomes.json' with {type:'json'};
import report from '../forecast87/report.json' with {type:'json'};
import input from '../forecast87/input.json' with {type:'json'};
import saved from '../forecast87/opening.json' with {type:'json'};
import {verify} from '../forecast87/api.mjs';
import {digest} from '../forecast87/lock.mjs';
assert.equal(digest(lock),report.lock);assert.equal(digest(labels),report.outcomes);
const html=readFileSync('ui/index.html','utf8'),meta=await verify(saved);
const window=()=>new JSDOM(html,{url:'https://example.org/?forecast87'}).window;
const w=window(),d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,k)=>{$(id).value=String(k);$(id).onchange()};
const lab={meta,predict:async cases=>cases.map(r=>forecast(m,r))};
assert.equal(d.querySelectorAll('a[href="/?forecast87"]').length,1);
await startForecast87(d,w,null,null,{live:async()=>lab,verify});
assert.equal(text('health'),'Lab checkpoint verified');
assert.equal($('version87').options.length,19);assert.equal($('plot87').children.length,21);
assert.match(text('actual87'),/Restart/);assert.match(text('observed87'),/pending/);
assert.equal($('method87').options.length,methods.length);
const show=p=>((10000-p[0])/100).toFixed(2)+'%';
for(let g=0;g<19;g++){
 change('version87',g);assert.ok($('prev87').disabled);
 for(let day=0;day<21;day++){
  const k=21*g+day,[,id,x,h]=input.test[k];
  $('plot87').children[day].click();change('method87',k%8);
  const p=forecast(m,query(x));
  assert.equal(text('chance87'),show(p[k%8+1]));
  assert.equal(text('actual87').split(' · ')[0],names[2*h+labels[k]]);
  assert.equal($('nns87').href,'https://dashboard.internetcomputer.org/proposal/'+id);
  assert.equal(text('gate87').includes('Deferred'),p[0][0]===5);
 }
 assert.ok($('next87').disabled);
 await $('compare87').onclick();assert.match(text('reply87'),/Lab agrees/);
}
for(const [j,t] of ['First arrival','Pause','Restart','Still quiet'].entries()){
 $('examples87').children[j].click();assert.ok(text('actual87').startsWith(t));
}
$('next87').click();assert.match(text('day87'),/Day 2$/);
$('prev87').click();assert.match(text('day87'),/Day 1$/);
for(let g=0;g<8;g++){
 change('week87',g);assert.equal($('subnet87').options.length,39);
 for(let h=0;h<39;h++){
  change('subnet87',h);
  const row=g?input.test[399+39*(g-1)+h]:input.forward[h];
  const s=forecast(m,query(row[2]))[1];
  assert.equal(text('new87'),show(s));assert.equal(text('observed87').includes('pending'),!g);
  if(!g)assert.deepEqual(s,lock.forward[h].forecasts[0]);
 }
}
for(const [j,g] of [report.release,report.weekly].entries()){
 $('switch87').children[j].click();
 for(const s of g.scores)assert.ok(text('scores87').includes(s.brier.toFixed(5)));
 assert.ok(text('limits87').includes(String(g.deferred)));
}
let done;lab.predict=()=>new Promise(resolve=>{done=resolve});
const slow=$('compare87').onclick();change('method87',2);done([]);await slow;
assert.equal(text('reply87'),'');
lab.predict=async()=>[];await $('compare87').onclick();assert.match(text('reply87'),/failed/);
w.close();
const fail=async()=>{throw Error('offline')};
for(const [check,pattern] of [[verify,/Saved checkpoint verified/],[fail,/Checkpoint unavailable/]]){
 const a=window();
 await startForecast87(a.document,a,null,null,{live:fail,verify:check});
 assert.match(a.document.getElementById('receipt87').textContent,pattern);
 assert.equal(a.document.getElementById('compare87').disabled,true);a.close();
}
console.log('Phase 87 UI passed. All 399 daily, 273 weekly and 39 forward cases, 8 models, score panels and stale or missing replies.');
