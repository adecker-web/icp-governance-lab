import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startDrafts82} from '../ui/drafts82.mjs';
import {propose} from '../drafts82/model.mjs';
import {verify} from '../drafts82/api.mjs';
import opening from '../drafts82/opening.json' with {type:'json'};
import cases from '../adaptive81/cases.json' with {type:'json'};
const w=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?drafts82'}).window;
const d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,x)=>{$(id).value=String(x);$(id).onchange()};
const seen=await verify(opening),lab={seen,propose:async rows=>rows.map(propose)};
const meta={seen,healthy:true,total:1,rows:[{...cases[0],stale:false,checked:seen-10}]};
const services={live:async()=>lab,verify,observe:async()=>({meta})};
assert.equal(d.querySelectorAll('a[href="/?drafts82"]').length,1);
await startDrafts82(d,w,null,null,services);
assert.equal(text('health'),'Lab checkpoint verified');
assert.match(text('live82'),/144001/);
assert.equal($('case82').options.length,697);
assert.equal($('case82').value,'144048');
assert.match(text('conflict82'),/27 minutes.*stop before stage 2/);
assert.match(text('explain82'),/starts at 0%/);
assert.match(text('track82'),/10%/);assert.match(text('track82'),/20%/);
assert.match(text('scores82'),/541/);
await $('verify82').onclick();assert.match(text('reply82'),/Lab agrees.*2 stages/);
for(const [i,t] of ['2 stages','4 stages','3 stages','1 stage'].entries()){
 change('cost82',i);assert.ok(text('choice82').includes(t));
}
change('cost82',0);
d.querySelector('button[data-id="144001"]').click();
assert.match(text('source82'),/Rollout passed target/);assert.match(text('explain82'),/100%/);
assert.equal($('options82').hidden,true);assert.equal($('gap82').disabled,true);
change('when82',0);assert.match(text('conflict82'),/room for all/);
d.querySelector('button[data-id="145275"]').click();
assert.equal($('track82').children.length,4);assert.match(text('track82'),/26 nodes/);
assert.match(text('record82'),/Stage 3/);assert.match(text('drafts82'),/Step exceeds limit/);
for(const [i,t] of ['Rebuild membership','Earlier hold','Earlier deferral','Competing request','Observation expired'].entries()){
 change('guard82',i);assert.ok(text('source82').includes(t));
 if(i)assert.match(text('track82'),/No edit/);
 assert.equal(text('decision82'),i===1?'Hold':'Defer');
}
change('guard82',0);d.querySelector('button[data-id="144987"]').click();
assert.match(text('source82'),/Review rollback/);assert.match(text('track82'),/No edit/);
change('window82','replay');assert.match(text('finding82'),/210 of 210/);assert.match(text('scores82'),/243/);
for(const c of cases){
 change('case82',c.id);
 assert.doesNotMatch(text('record82')+text('track82')+text('drafts82'),/undefined|NaN/);
 assert.equal(text('decision82'),'Defer');
}
const pending=$('verify82').onclick();change('when82',6);await pending;
assert.equal(text('reply82'),'');
meta.rows[0].stale=true;await $('refresh82').onclick();
assert.match(text('live82'),/Expired/);assert.doesNotMatch(text('live82'),/144001/);
meta.healthy=false;await $('refresh82').onclick();assert.match(text('live82'),/could not be verified/);
lab.propose=async()=>[[]];await $('verify82').onclick();assert.match(text('reply82'),/No matching live/);
services.live=async()=>{throw Error('offline')};await $('refresh82').onclick();
assert.match(text('receipt82'),/Saved checkpoint verified/);assert.equal($('verify82').disabled,true);
services.verify=async()=>{throw Error('invalid')};await $('refresh82').onclick();
assert.match(text('receipt82'),/Checkpoint unavailable/);
console.log('Phase 82 UI passed · 697 cases, four costs, five guards, two samples, interruptions, stale replies and offline mode.');
