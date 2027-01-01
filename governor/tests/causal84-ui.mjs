import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startCausal84} from '../ui/causal84.mjs';
import {verify,parse} from '../causal84/api.mjs';
import {replay} from '../causal84/effect.mjs';
import {review} from '../causal84/head.mjs';
import opening from '../causal84/opening.json' with {type:'json'};
import lock from '../causal84/lock.json' with {type:'json'};
import mature from '../causal84/mature.json' with {type:'json'};
const w=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?causal84'}).window;
const d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,x)=>{$(id).value=String(x);$(id).onchange()};
const meta=await verify(opening);
const lab={meta,predict:async rows=>rows.map(i=>lock.model[i]),effects:async rows=>rows.map(x=>replay(x))};
const services={live:async()=>lab,verify};
assert.equal(d.querySelectorAll('a[href="/?causal84"]').length,1);
await startCausal84(d,w,null,null,services);
assert.equal($('case84').options.length,2022);assert.equal($('case84').value,'142570');
assert.match(text('health'),/Lab checkpoint verified/);assert.match(text('explain84'),/replaced/);
assert.match(text('track84'),/34.48%/);assert.match(text('result84'),/8 of 1,007/);
await $('verify84').onclick();assert.match(text('reply84'),/Lab agrees.*Different in every path/);
for(const [i,t] of [[141850,'Same in every path'],[142931,'Too many paths to decide'],[142538,'Depends on later choices'],[141661,'Depends on later choices']]){
 d.querySelector('button[data-id="'+i+'"]').click();assert.equal(text('choice84'),t);
 if(i===142538){assert.equal(text('day84'),'Day 7');assert.match(text('track84'),/Restored/)}
}
for(const [mode,t] of [[1,'Different final field'],[2,'Same final field'],[0,'Depends on later choices']]){
 change('mode84',mode);assert.equal(text('choice84'),t);
}
for(const j of [0,1,2,3]){
 $('track84').children[j].click();assert.equal($('horizon84').value,String(j));
 for(const k of [-1,0,1,2,3])for(const c of [0,1,2,3]){
  change('family84',k);change('target84',c);
  assert.equal($('scores84').children.length,6);assert.equal($('bins84').children.length,5);
  assert.doesNotMatch(text('result84')+text('scores84')+text('bins84'),/undefined|NaN|null/);
  assert.equal(text('result84').includes('No complete follow-up'),j===3&&(k===1||k===2));
 }
}
change('horizon84',2);change('family84',-1);change('target84',0);assert.match(text('scores84'),/0.005426/);
for(const [id] of lock.inputs){
 change('case84',id);
 assert.ok($('nns84').href.endsWith('/'+id));assert.equal($('track84').children.length,4);
 assert.doesNotMatch(text('track84')+text('explain84')+text('values84')+text('effect84'),/undefined|NaN/);
}
change('case84',141853);assert.equal(text('choice84'),'Follow-up unavailable');
change('case84',142570);const pending=$('verify84').onclick();change('mode84',1);await pending;
assert.equal(text('reply84'),'');
lab.effects=async()=>[[]];await $('verify84').onclick();assert.match(text('reply84'),/No matching live result/);
const lines=opening.wire.trimEnd().split('\n'),prefix=lines.slice(0,241).join('\n')+'\n';
const t=meta.seen,row=[1,t-40,t-1,t,t+90,0],packet=[[1,1,1,0,0,0],[1],[1,2],[1]];
const a=structuredClone(review(mature.model,packet));
const example=()=>prefix+[meta.opened,t,meta.scans+1,0,0,1,meta.close].join(',')+'\n'+[row,...packet,...a].map(r=>r.join(',')).join('|')+'\n';
lab.meta=parse(example(),t);await $('refresh84').onclick();assert.match(text('live84'),/7 d .*180 d /);
a[1][4]++;assert.throws(()=>parse(example(),t));
lab.meta=meta;await $('refresh84').onclick();assert.match(text('receipt84'),/Saved checkpoint verified/);
assert.equal($('verify84').disabled,true);
services.live=async()=>{throw Error('offline')};services.verify=async()=>{throw Error('invalid')};
await $('refresh84').onclick();assert.match(text('receipt84'),/Checkpoint unavailable/);assert.equal($('verify84').disabled,true);
console.log('Phase 84 UI passed · 2,022 proposals, 80 comparisons, delayed and altered replies and unavailable evidence.');
