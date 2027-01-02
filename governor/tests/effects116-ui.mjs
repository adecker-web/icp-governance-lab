import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startEffects116} from '../ui/effects116.mjs';
import {verify} from '../effects116/api.mjs';
import saved from '../effects116/opening.json' with {type:'json'};
import data from '../effects116/records.json' with {type:'json'};
import {analysis,project,timing} from '../effects116/model.mjs';
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?effects116&proposal=141307'}).window;
const win=page(),doc=win.document,$=id=>doc.getElementById(id),text=id=>$(id).textContent;
const change=v=>{$('delay116').value=String(v);$('delay116').oninput()};
const set=(id,v)=>{$(id).value=String(v);$(id).onchange()};
const pick=v=>doc.querySelector('button[value="'+v+'"]').click();
const meta=await verify(saved);
for(const edit of [{id:'rrkah-fqaaa-aaaaa-aaaaq-cai'},{wire:saved.wire.slice(0,-4)},{proof:saved.code},{code:saved.proof}]){
 await assert.rejects(()=>verify({...saved,...edit}));
}
const {prior,launch}=analysis(data);
let bad=false;
const lab={meta,receipt:saved,forecast:async()=>prior,
 project:async(...a)=>bad?[]:project(data.months.slice(6),...a),timing:async n=>timing(launch[0],n)};
await startEffects116(doc,win,null,null,{verify,live:async()=>lab});
assert.equal(text('health'),'Lab certificate verified');
assert.equal(text('result116'),'1,064,658 ICP more');
assert.equal(doc.querySelectorAll('#period116 tbody tr').length,6);
assert.match(text('pred116'),/493,626/);
assert.match(text('vote116'),/Rejected/);
assert($('deadline116').hidden);
for(let f=10000;f<=30000;f+=2500)for(const p of [0,25,50]){
 set('floor116',f);set('cut116',p);
 await $('check116').onclick();assert.match(text('feedback116'),/Verified/);
}
pick(4);assert.match(text('result116'),/791,171/);
const pending=$('check116').onclick();pick(8);await pending;
assert.equal(text('feedback116'),'');assert.match(text('result116'),/matches/);
bad=true;await $('check116').onclick();assert.match(text('feedback116'),/failed/);
for(const id of [141307,144944,143662]){
 set('motion116',id);
 assert.equal($('deadline116').hidden,id!==143662);
 assert($('view115').href.endsWith('='+id)&&$('vote116').href.endsWith('/'+id));
 assert.equal(doc.querySelectorAll('#options116 .selected116').length,1);
}
assert.match(text('early116'),/57h 43m 57s after/);
const late=$('verifyTime116').onclick();change(38);await late;assert.equal(text('timeFeedback116'),'');
assert.match(text('early116'),/before/);change(39);assert.match(text('early116'),/after/);
for(const n of [0,36,96,720]){change(n);await $('verifyTime116').onclick();assert.match(text('timeFeedback116'),/Verified/)}
for(const n of [-1,4.5,721,'']){change(n);assert($('verifyTime116').disabled)}
for(const fail of [false,true]){
 const other=page(),d=other.document;
 await startEffects116(d,other,null,null,{verify:fail?async()=>{throw Error()}:verify,live:async()=>({...lab,forecast:async()=>[]})});
 assert.match(d.getElementById('health').textContent,fail?/failed/:/unavailable/);
 assert(d.getElementById('check116').disabled&&d.getElementById('verifyTime116').disabled);
}
console.log('27 policy pairs, three motions, time thresholds, stale data, invalid receipt and fallback checks passed');
