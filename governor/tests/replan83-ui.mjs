import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {startReplan83} from '../ui/replan83.mjs';
import {verify,parse} from '../replan83/api.mjs';
import {advise,recover} from '../replan83/model.mjs';
import opening from '../replan83/opening.json' with {type:'json'};
import cases from '../adaptive81/cases.json' with {type:'json'};
const w=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?replan83'}).window;
const d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,x)=>{$(id).value=String(x);$(id).onchange()};
const meta=await verify(opening);
const lab={meta,advise:async rows=>rows.map(advise),recover:async rows=>rows.map(([x,e])=>recover(x,e))};
const services={live:async()=>lab,verify};
assert.equal(d.querySelectorAll('a[href="/?replan83"]').length,1);
await startReplan83(d,w,null,null,services);
assert.equal($('case83').options.length,697);assert.equal($('case83').value,'145274');
assert.match(text('health'),/Lab checkpoint verified/);assert.match(text('explain83'),/24 to 26/);
assert.match(text('track83'),/16 nodes.*18 nodes.*24 nodes.*26 nodes/);assert.match(text('result83'),/Adaptive has/);
await $('verify83').onclick();assert.match(text('reply83'),/Lab agrees.*Replace the unfinished steps/);
for(const [mode,t] of [[1,'original predecessor'],[2,'waits for all'],[0,'24 to 26']]){
 change('mode83',mode);assert.ok(text('explain83').includes(t));
}
for(const [i,t] of ['Replace the unfinished steps','Earlier hold','Earlier deferral','Observation expired','Competing request','Missing independent checks'].entries()){
 change('guard83',i);assert.equal(text('choice83'),t);assert.equal(text('decision83'),i===1?'Hold':'Defer');
}
for(const [i,t] of [[144987,'Review rollback'],[144048,'Review 1 stage'],[145275,'Review 2 stages'],[145274,'Replace the unfinished steps']]){
 d.querySelector('button[data-id="'+i+'"]').click();assert.equal(text('choice83'),t);
}
for(const sample of ['primary','familiar','blind'])for(const interval of ['one','six','both'])for(const i of [0,1,2]){
 change('sample83',sample);change('period83',interval);change('charge83',i);
 assert.equal($('scores83').children.length,5);assert.doesNotMatch(text('result83')+text('errors83')+text('scores83'),/undefined|NaN/);
}
assert.match(text('result83'),/Fewest stages has/);assert.match(text('errors83'),/0.071484/);
for(const c of cases){
 change('case83',c.id);assert.equal(text('decision83'),'Defer');
 assert.doesNotMatch(text('values83')+text('history83')+text('projection83'),/undefined|NaN/);
}
change('case83',145274);const pending=$('verify83').onclick();change('gap83',6);await pending;
assert.equal(text('reply83'),'');
lab.recover=async()=>[[]];await $('verify83').onclick();assert.match(text('reply83'),/No matching live result/);
const lines=opening.wire.trimEnd().split('\n'),prefix=lines.slice(0,34).join('\n')+'\n';
const t=meta.seen,c=cases[0],row=[1,t-40,t-1,t,t+90,c.k],packet=c.packet;
const a=advise([[2,1],...packet])[0],b=advise([[2,6],...packet])[0];
const example=()=>prefix+[meta.opened,t,meta.scans+1,0,0,1,meta.close].join(',')+'\n'+[row,...packet,a,b].map(r=>r.join(',')).join('|')+'\n';
lab.meta=parse(example(),t);await $('refresh83').onclick();assert.match(text('live83'),/1 h/);
a[3]++;assert.throws(()=>parse(example(),t));a[3]--;row[4]=t;assert.throws(()=>parse(example(),t));
lab.meta=meta;
for(let i=0;i<2;i++){
 await $('refresh83').onclick();assert.match(text('receipt83'),/Saved checkpoint verified/);
 assert.equal($('verify83').disabled,true);
}
services.live=async()=>{throw Error('offline')};services.verify=async()=>{throw Error('invalid')};
await $('refresh83').onclick();assert.match(text('receipt83'),/Checkpoint unavailable/);assert.equal($('verify83').disabled,true);
console.log('Phase 83 UI passed · 697 cases, two intervals, three operator responses, six guards, 27 comparisons, altered replies and expired evidence.');
