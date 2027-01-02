import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startCounsel111} from '../ui/counsel111.mjs';
import {verify} from '../counsel111/api.mjs';
import {review} from '../counsel111/policy.mjs';
import {run} from '../paths80/model.mjs';
import {predict} from '../counsel111/model.mjs';
import fixed from '../counsel111/lock.json' with {type:'json'};
import records from '../counsel111/records.json' with {type:'json'};
import receipt from '../counsel111/opening.json' with {type:'json'};
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?counsel111'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const meta=await verify(receipt);
let broken=false;
const client={receipt,meta,review:async(h,b)=>broken?[]:b.map(([x,...p])=>review(fixed.head,x,h,p)),
 simulate:async rows=>rows.map(run),predict:async rows=>broken?[]:rows.map(x=>predict(fixed.model,x))};
await startCounsel111(d,w,null,null,{verify,live:async()=>client});
assert.equal($('health').textContent,'Lab certificate verified');
assert.equal($('case111').value,'145763');
assert.equal($('claim111').textContent,'80.01%');
assert.equal($('value111').textContent,'46.47%');
assert.equal($('prior111').textContent,'45.82%');
change('omit111',144021);assert.equal($('value111').textContent,'58.19%');
const old=$('check88').onclick();change('edit111',2);await old;
assert.equal($('receipt111').textContent,'');
for(const o of $('case111').options){
 change('case111',o.value);
 for(const v of [0,1,2]){
  change('edit111',v);
  assert.equal($('verdict111').classList.contains('ok111'),v===0);
  assert.equal($('claim111').textContent===$('target111').textContent,v!==1);
  assert.equal($('revision111').textContent===$('actual111').textContent,v!==2);
  await $('check88').onclick();assert.match($('receipt111').textContent,/Live review/);
 }
}
change('edit111',0);
for(const o of $('risk111').options){
 change('risk111',o.value);
 assert.equal($('verdict111').classList.contains('ok111'),o.value==='0');
}
assert.equal($('omit111').options.length,76);
for(const i of records.keys()){
 change('forecast111',i);
 assert.equal($('omit111').disabled,records[i].answer[4]===5);
 await $('verify111').onclick();assert.match($('message111').textContent,/Verified/);
}
broken=true;
await $('verify111').onclick();assert.match($('message111').textContent,/failed/);
await $('check88').onclick();assert.match($('receipt111').textContent,/failed/);
const other=page();
await startCounsel111(other.document,other,null,null,{verify,live:async()=>{throw Error()}});
assert.ok(other.document.querySelector('#check88').disabled);
assert.ok(other.document.querySelector('#verify111').disabled);
console.log('Checked all rollout contrasts, risk selectors, 50 forecasts, invalid replies and offline mode.');
