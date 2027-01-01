import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startPredictive86} from '../ui/predictive86.mjs';
import {verify} from '../predictive86/api.mjs';
import {forecast} from '../predictive86/model.mjs';
import m from '../predictive86/model.json' with {type:'json'};
import inputs from '../predictive86/inputs.json' with {type:'json'};
import saved from '../predictive86/opening.json' with {type:'json'};
import report from '../predictive86/report.json' with {type:'json'};
import lock from '../predictive86/lock.json' with {type:'json'};
import outcomes from '../predictive86/outcomes.json' with {type:'json'};
import {digest} from '../predictive86/lock.mjs';
assert.equal(digest(lock),report.lock);
assert.equal(digest(outcomes),report.outcomes);
const html=readFileSync('ui/index.html','utf8'),meta=await verify(saved);
const lab={meta,predict:async a=>a.map(x=>forecast(m,x))};
const window=()=>new JSDOM(html,{url:'https://example.org/?predictive86'}).window;
const w=window(),d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,v)=>{$(id).value=String(v);$(id).onchange()};
assert.equal(d.querySelectorAll('a[href="/?predictive86"]').length,1);
await startPredictive86(d,w,null,null,{live:async()=>lab,verify});
assert.equal(text('health'),'Lab checkpoint verified');
assert.match(text('chance86'),/23.95%/);assert.match(text('observed86'),/pending/);
assert.equal($('scores86').children.length,8);
for(const [i,expected] of ['80.4%','69.6%'].entries()){
 $('toggle86').children[i].click();assert.ok(text('warning86').includes(expected));
}
for(const [i,a] of [inputs.forward,inputs.test.filter(r=>r[2]),inputs.test.filter(r=>!r[2])].entries()){
 change('group86',i);
 assert.equal($('case86').options.length,a.length);
 for(const [k,r] of a.entries()){
  change('case86',k);
  assert.ok(text('key86').includes(inputs.subnets[r[3]]));
  assert.equal(text('observed86').includes('pending'),i===0);
  const p=forecast(m,[0,0,...r[5]]);
  for(const j of i?[k%8]:lock.methods.keys()){
   change('method86',j);
   assert.equal(text('chance86'),((10000-p[j+1][0])/100).toFixed(2)+'%');
   assert.deepEqual([...d.querySelectorAll('#prob86 progress')].map(e=>e.value),p[j+1].slice(0,4));
  }
 }
 await $('check86').onclick();assert.match(text('result86'),/Lab agrees/);
}
assert.equal($('timeline86').children.length,7);
$('timeline86').lastChild.click();
assert.match(text('timing86'),/2026-12-18/);assert.match(text('chance86'),/94.88%/);
let release;
lab.predict=()=>new Promise(resolve=>{release=resolve});
const call=$('check86').onclick();change('case86',0);release([]);await call;
assert.equal(text('result86'),'');
lab.predict=async()=>[];await $('check86').onclick();assert.match(text('result86'),/Could not confirm/);
const fail=async()=>{throw Error('offline')};
for(const [check,pattern] of [[verify,/Saved checkpoint verified/],[fail,/Checkpoint unavailable/]]){
 const a=window();
 await startPredictive86(a.document,a,null,null,{live:fail,verify:check});
 assert.match(a.document.getElementById('receipt86').textContent,pattern);
 assert.equal(a.document.getElementById('check86').disabled,true);
 a.close();
}
w.close();
console.log('All 669 cases, eight forward methods, seven week links and stale or unavailable replies passed');
