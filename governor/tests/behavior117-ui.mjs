import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startBehavior117} from '../ui/behavior117.mjs';
import {verify} from '../behavior117/api.mjs';
import saved from '../behavior117/opening.json' with {type:'json'};
import results from '../behavior117/results.json' with {type:'json'};
import lock from '../behavior117/lock.json' with {type:'json'};
import {simulate,sweep} from '../behavior117/model.mjs';
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?behavior117'}).window;
const win=page(),doc=win.document,$=id=>doc.getElementById(id),text=id=>$(id).textContent;
const input=(id,v)=>{$(id).value=String(v);$(id).oninput()};
const set=(id,v)=>{$(id).value=String(v);$(id).onchange()};
const pick=v=>doc.querySelector('#presets117 button[value="'+v+'"]').click();
const meta=await verify(saved);
for(const edit of [{id:'rrkah-fqaaa-aaaaa-aaaaq-cai'},{wire:saved.wire.slice(0,-4)},{proof:saved.code},{code:saved.proof}]){
 await assert.rejects(()=>verify({...saved,...edit}));
}
let bad=false;
const lab={meta,receipt:saved,providers:async()=>results.groups.flat(),holders:async()=>results.holders,
 simulate:async args=>simulate(lock.paths,args),compare:async args=>bad?[]:sweep(lock.paths,args)};
await startBehavior117(doc,win,null,null,{verify,live:async()=>lab});
assert.equal(text('health'),'Lab certificate verified');
assert.equal(text('change117'),'1,228,589 more ICP');
assert.match(text('limit117'),/8\.54%.*8\.55%/);
assert.match(text('offer117'),/60,966,167/);
assert.match(text('allLimit117'),/at least one/);
input('year117',20);assert.match(text('allLimit117'),/84\.52%/);
input('year117',6);
assert.match(text('single117'),/year 7 through/);
assert.match(text('stable117'),/year 10 through/);
assert.equal(doc.querySelectorAll('#chart117 svg rect').length,20);
assert.equal(doc.querySelectorAll('#years117 tbody tr').length,20);
assert.equal(doc.querySelectorAll('#stocks117 tbody tr').length,5);
assert.match(text('stocks117'),/\+4,215,924/);
assert.match(text('activity117'),/19 of 19.*47–56 of 60/);
assert.match(text('difference117'),/\+0\.54.*\+0\.15/);
set('group117',2);assert.match(text('activity117'),/42–51 of 55/);
assert.match(text('difference117'),/\+0\.66.*\+0\.22/);
for(let j=0;j<6;j++)for(const g of [1,2]){
 set('group117',g);set('period117',j);
 assert.equal($('activity117').children.length,2);
 assert(!text('activity117').includes('NaN'));
}
pick(0);assert.match(text('limit117'),/11\.36%.*11\.37%/);
input('value117-0','11.36');assert.match(text('change117'),/fewer/);
input('value117-0','11.37');assert.match(text('change117'),/more/);
const offer=text('change117');input('value117-4',100);
assert.equal(text('change117'),offer);
assert.match(text('offer117'),/243,864,667/);
pick(2);assert.match(text('stable117'),/year 19 through/);
for(let k=0;k<8;k++)for(const p of [0,1,2]){
 set('case117',k);pick(p);input('year117',k+p+1);
 await $('verify117').onclick();assert.match(text('verified117'),/Verified/);
}
const pending=$('verify117').onclick();pick(1);await pending;assert.equal(text('verified117'),'');
bad=true;await $('verify117').onclick();assert.match(text('verified117'),/failed/);
for(const [k,v] of [[0,-1],[1,101],[2,200.01],[3,0.001],[4,'']]){
 pick(0);input('value117-'+k,v);assert($('verify117').disabled);
 assert.equal(text('offer117')+text('chart117')+text('stable117')+text('single117'),'');
}
for(const variant of [null,{meta:{id:'x'}},{receipt:{wire:'x'}},{holders:async()=>[]},{providers:async()=>[]}]){
 const other=page(),d=other.document;
 await startBehavior117(d,other,null,null,{verify:variant?verify:async()=>{throw Error()},live:async()=>({...lab,...variant})});
 assert.match(d.getElementById('health').textContent,variant?/unavailable/:/failed/);
 assert(d.getElementById('verify117').disabled);
}
console.log('24 preset and case combinations, 12 provider views, thresholds, stale queries, bad receipts and fallback checks passed');
