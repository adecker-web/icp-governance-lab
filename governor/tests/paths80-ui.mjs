import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startPaths80} from '../ui/paths80.mjs';
import {verify} from '../paths80/api.mjs';
import {run,supply} from '../paths80/model.mjs';
import opening from '../paths80/opening.json' with {type:'json'};
const html=readFileSync('ui/index.html','utf8'),page=()=>new JSDOM(html,{url:'https://example.org/?paths80'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,x)=>{$(id).value=String(x);$(id).onchange()};
const seen=await verify(opening),lab={seen,compare:async rows=>rows.map(run),
 guard:async rows=>rows.map(x=>x.includes(1)?1:2),supply:async rows=>rows.map(supply)};
let record=null;
const services={live:async()=>lab,verify,latest:async()=>({seen,record})};
assert.equal(d.querySelectorAll('a[href="/?paths80"]').length,1);
await startPaths80(d,w,null,null,services);
assert.equal(text('health'),'Lab checkpoint verified');
assert.equal($('case80').options.length,210);
assert.equal($('case80').value,'145763');
assert.equal($('timeline80').children.length,3);
assert.match(text('finding80'),/from 100% to 80%/);
assert.match(text('delayCount80'),/14 of 210/);
assert.match($('paths80').children[1].textContent,/100%/);
assert.match($('paths80').children[2].textContent,/80%/);
await $('verify80').onclick();
assert.equal(text('reply80'),'Lab agrees · 4 paths · Defer');
change('rule80',1);
assert.match($('paths80').children[1].textContent,/60%/);
assert.doesNotMatch(text('finding80'),/cut rollout/);
assert.equal(text('delayCount80'),'');
$('hold80').checked=true;$('hold80').onchange();
await $('verify80').onclick();
assert.equal(text('reply80'),'Lab agrees · 4 paths · Hold');
d.querySelector('[data-case="145273"]').click();
assert.equal($('timeline80').children.length,5);
assert.match($('paths80').children[1].textContent,/23 nodes/);
change('rule80',1);
assert.match($('paths80').children[1].textContent,/13 nodes/);
for(const opt of Array.from($('case80').options)){
 change('case80',opt.value);
 assert.equal($('paths80').children.length,4);
 assert.doesNotMatch(text('paths80')+text('finding80'),/undefined|NaN|Unavailable/);
 assert.equal(text('decision80'),'Hold');
}
assert.match(text('body80'),/0\.111012/);
assert.equal($('group80').options.length,7);
for(let i=0;i<7;i++){
 change('group80',i);
 assert.equal($('body80').children.length,5);
 assert.ok($('body80').querySelector('.best80'));
 assert.doesNotMatch(text('body80'),/NaN/);
}
assert.match(text('money80'),/91,147,442/);
for(const year of [1,5,10,20]){
 change('years80',year);
 for(let i=0;i<6;i++){
  change('scenario80',i);await $('checkBudget80').onclick();
  assert.equal(text('budgetReply80'),'Lab agrees · all four budgets');
  if(year===1)assert.equal($('money80').rows[2].cells[2].textContent,'0');
 }
}
await $('latest80').onclick();
assert.match(text('latestStatus80'),/No eligible Phase 79/);
record={live:true,id:1234,at:seen,k:0,packet:[[24,0],[1],[1,2],[]],dict:['abcd123','abcd456'],priorVersion:99};
await $('latest80').onclick();
assert.equal($('case80').value,'live-1234');
assert.match(text('finding80'),/no observed outcome/);
assert.match(text('paths80'),/No distinct substitute/);
await $('verify80').onclick();
assert.equal(text('reply80'),'Lab agrees · 3 paths · Hold');
change('case80',145763);
assert.equal($('latestStatus80').hidden,true);
const pending=$('verify80').onclick();
change('delay80',6);await pending;
assert.equal(text('reply80'),'');
lab.compare=async()=>[[]];await $('verify80').onclick();
assert.match(text('reply80'),/No matching live result/);
const offline=page();
await startPaths80(offline.document,offline,null,null,{...services,live:async()=>{throw Error('offline')}});
assert.match(offline.document.getElementById('receipt80').textContent,/Saved checkpoint verified/);
assert.equal(offline.document.getElementById('verify80').disabled,true);
console.log('Phase 80 UI passed · 210 cases, both rules, 7 samples, 24 budgets, holds, live and offline states.');
