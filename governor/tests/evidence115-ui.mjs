import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startEvidence115} from '../ui/evidence115.mjs';
import {verify} from '../evidence115/api.mjs';
import saved from '../evidence115/opening.json' with {type:'json'};
import data from '../evidence115/records.json' with {type:'json'};
import {summary,fees,price} from '../evidence115/model.mjs';
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?evidence115&proposal=143662'}).window;
const win=page(),doc=win.document,$=id=>doc.getElementById(id),text=id=>$(id).textContent;
const edit=(id,v)=>{$(id).value=String(v);$(id).oninput()};
const set=(id,v)=>{$(id).value=String(v);$(id).onchange()};
const pick=i=>doc.querySelectorAll('.chooser115 button')[i].click();
const meta=await verify(saved);
for(const edit of [{id:'rrkah-fqaaa-aaaaa-aaaaq-cai'},{wire:saved.wire.slice(0,-4)},{proof:saved.code},{code:saved.proof}]){
 await assert.rejects(()=>verify({...saved,...edit}));
}
const {fields,inputs,test}=summary(data);
let wrong=false;
const lab={meta,receipt:saved,price:async(...args)=>wrong?[]:price(inputs,...args),
 fee:async(...args)=>fees(fields[0],...args),month:async m=>test[m-4]};
await startEvidence115(doc,win,null,null,{verify,live:async()=>lab});
assert.equal(text('health'),'Lab certificate verified');
assert.match(text('metric115'),/1,903.30108816/);
assert.match(text('answer115'),/1,903.29688816/);
assert($('check115').hidden&&$('check115').disabled);
for(const [i,p] of [141307,143662,144944].entries()){
 pick(i);assert($('prior115').href.endsWith('='+p));assert($('filing115').href.endsWith('/'+p));
}
assert.match(text('metric115'),/4,388,601.6/);
const previous=text('answer115');
edit('rate115',1.3);assert.equal(text('answer115'),previous);
const pending=$('check115').onclick();edit('rate115',3);await pending;
assert.equal(text('checked115'),'');assert.notEqual(text('answer115'),previous);
await $('check115').onclick();assert.match(text('checked115'),/Verified/);
wrong=true;await $('check115').onclick();assert.match(text('checked115'),/failed/);
edit('rate115',0);assert($('check115').disabled);
pick(0);assert.match(text('metric115'),/42 opened · 26 committed/);
edit('cost115',42);edit('collection115',50);assert(text('answer115').includes('2.00000000 ICP'));
await $('check115').onclick();assert.match(text('checked115'),/Verified/);
edit('cost115','');assert($('check115').disabled);assert.equal(text('checked115'),'');
for(let i=0;i<4;i++){
 set('model115',i);
 assert.equal(doc.querySelectorAll('#graph115 circle').length,21);
 for(let m=1;m<=12;m++){
  set('month115',m);
  assert.equal($('audit115').disabled,m<4);
  assert.equal(doc.querySelectorAll('#blocks115 tbody tr').length,9);
  assert(text('blocks115').includes(String(data.months[m-1].matches[0][2])));
  if(m>=4){await $('audit115').onclick();assert.match(text('audited115'),/Verified/)}
 }
}
const late=$('audit115').onclick();set('month115',4);await late;assert.equal(text('audited115'),'');
for(const fail of [false,true]){
 const other=page(),d=other.document;
 await startEvidence115(d,other,null,null,{verify:fail?async()=>{throw Error()}:verify,live:async()=>{throw Error()}});
 assert.match(d.getElementById('health').textContent,fail?/failed/:/unavailable/);
 d.querySelector('.chooser115 button').click();
 assert(d.getElementById('check115').disabled&&d.getElementById('audit115').disabled);
}
console.log('Dashboard passed three motions, 48 forecast views, calculator validation and certificate failures');
