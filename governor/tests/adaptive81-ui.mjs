import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startAdaptive81} from '../ui/adaptive81.mjs';
import {verify,parse} from '../adaptive81/api.mjs';
import {plan} from '../adaptive81/model.mjs';
import opening from '../adaptive81/opening.json' with {type:'json'};
const html=readFileSync('ui/index.html','utf8'),page=()=>new JSDOM(html,{url:'https://example.org/?adaptive81'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,x)=>{$(id).value=String(x);$(id).onchange()};
const meta=await verify(opening);
const start=meta.last-90,end=meta.last+240;
const line=[['1',0,start,meta.last,end].join(','),'subnet',['a'.repeat(40),'b'.repeat(40)].join(','),'1,1,0,0,0,0','1','1,2','1','1,2','1,2','2'].join('|');
const prefix=opening.wire.split('\n').slice(0,2).join('\n')+'\n';
const fake=prefix+[meta.opened,meta.last,2,0,1,1,0,0,0,0,1].join(',')+'|3,6,1\n'+line+'\n';
assert.throws(()=>parse(fake.replace('|1,2|2\n','|1,2|3\n'),meta.seen));
assert.equal(parse(fake,meta.last+121).rows[0].stale,true);
const lab={meta,review:async rows=>rows.map(plan)};
const services={live:async()=>lab,verify};
assert.equal(d.querySelectorAll('a[href="/?adaptive81"]').length,1);
await startAdaptive81(d,w,null,null,services);
assert.equal(text('health'),'Lab checkpoint verified');
assert.equal($('case81').options.length,697);
assert.equal($('case81').value,'144001');
assert.match(text('current81'),/100%/);
assert.equal(text('draft81'),'No edit');
assert.match(text('explain81'),/80%/);
assert.match(text('schedule81'),/1,614/);
assert.match(text('scores81'),/0\.034987/);
assert.equal($('track81').children.length,7);
for(const [i,phrase] of ['60%','80%','Keep nodes 2, 3 and 5','returned'].entries()){
 change('example81',i);assert.ok(text('demoResult81').includes(phrase));
 await $('checkDemo81').onclick();assert.match(text('demoReply81'),/Lab agrees/);
}
change('guard81',1);change('example81',0);assert.match(text('demoResult81'),/hold/);
change('guard81',0);
$('track81').children[1].click();assert.equal(text('reason81'),'Retain for review');
$('track81').children[3].click();assert.equal(text('reason81'),'Rollout passed target');
d.querySelector('button[data-id="144987"]').click();
assert.equal(text('reason81'),'Review rollback');
d.querySelector('button[data-id="145274"]').click();
assert.equal(text('reason81'),'Rebuild membership');
assert.equal(text('target81'),'17 nodes');assert.equal(text('current81'),'16 nodes');assert.equal(text('draft81'),'20 nodes');
await $('verify81').onclick();assert.match(text('reply81'),/Lab agrees · Rebuild membership/);
for(const [i,t] of ['Rebuild membership','Earlier hold','Earlier deferral','Competing request','Observation expired'].entries()){
 change('guard81',i);assert.equal(text('reason81'),t);
 if(i)assert.equal(text('draft81'),'No edit');
}
change('guard81',0);
for(const opt of Array.from($('case81').options)){
 change('case81',opt.value);
 assert.doesNotMatch(text('values81')+text('history81')+text('risk81'),/undefined|NaN/);
 assert.equal(text('decision81'),'Defer');
}
change('window81','replay');assert.match(text('schedule81'),/690/);
change('guard81',1);d.querySelector('button[data-id="145763"]').click();
await $('verify81').onclick();assert.match(text('reply81'),/Earlier hold · Hold/);
const pending=$('verify81').onclick();change('when81',1);await pending;
assert.equal(text('reply81'),'');
lab.review=async()=>[[]];await $('verify81').onclick();assert.match(text('reply81'),/No matching live/);
lab.meta=parse(fake,meta.seen);await $('refresh81').onclick();assert.match(text('scope81'),/Retain for review/);
services.live=async()=>{throw Error('offline')};await $('refresh81').onclick();
assert.match(text('receipt81'),/Saved checkpoint verified/);assert.equal($('verify81').disabled,true);
services.verify=async()=>{throw Error('invalid')};await $('refresh81').onclick();
assert.match(text('receipt81'),/Checkpoint unavailable/);assert.equal(text('live81'),'');
console.log('Phase 81 UI passed · 697 cases, 7 times, 5 conditions, 2 samples, receipt mismatch, expiry and fallback.');
