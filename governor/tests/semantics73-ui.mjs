import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startSemantics73} from '../ui/semantics73.mjs';
import {verify} from '../semantics73/api.mjs';
import {check} from '../semantics73/read.mjs';
import {actions} from '../integrated68/kernel.mjs';
import predictions from '../semantics73/predictions.json' with {type:'json'};
import results from '../semantics73/results.json' with {type:'json'};
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?semantics73'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,value)=>{$(id).value=value;$(id).onchange()};
const toggle=()=>{$('hide73').click()};
let serve=rows=>rows.map(check);
const live=async()=>({seen:1798766538,recheck:rows=>serve(rows)});
await startSemantics73(d,w,null,null,{live,verify});
assert.equal(text('health'),'Lab checkpoint verified');
assert.equal(text('decision73'),'Defer');
assert.equal($('formulas73').children.length,2);
assert.match(text('reason73'),/parentheses/);
const initial=text('test73');$('next73').click();assert.notEqual(text('test73'),initial);
await $('recheck73').onclick();assert.match(text('status73'),/agrees/);
toggle();assert.equal(text('decision73'),'Defer');assert.equal(text('formulas73'),'');
await $('recheck73').onclick();assert.match(text('status73'),/Defer/);
toggle();
for(let g=0;g<6;g++){
 change('group73',g);
 assert.equal($('item73').options.length,18);
 for(let i=0;i<18;i++){
  change('item73',i);
  assert.equal(text('text73'),predictions.rows[6*i+g].text);
  assert.ok(actions.includes(text('decision73')));
  await $('recheck73').onclick();
  assert.match(text('status73'),/agrees/);
  if(g===4)assert.equal($('all73').children.length,5);
  if(g===5)assert.match(text('reason73'),/priority/);
 }
}
change('group73',0);change('f730',1);change('f731',1);change('f732',0);
let done;
serve=rows=>new Promise(resolve=>{done=()=>resolve(rows.map(check))});
const wait=$('recheck73').onclick();
$('reset73').click();done();await wait;assert.equal(text('status73'),'');
serve=async()=>{throw Error('test')};
await $('recheck73').onclick();assert.match(text('status73'),/No matching/);
for(let n=0;n<6;n++){change('replay73',n);assert.equal($('variants73').children.length,4)}
const e=results.external;
for(const [i,n] of [e.size,e.matches,e.size-e.claims,e.failed.length].entries()){
 change('scope73',i);assert.equal($('proposal73').options.length,n);
 assert.equal($('source73').hidden,!n);
}
change('scope73',1);
assert.ok($('source73').href.startsWith('https://dashboard.internetcomputer.org/proposal/'));
const row=predictions.external.find(r=>r.claim?.[0]==='subnet');
const [,ids,v]=row.claim;
$('title73').value='Update subnet '+ids[0].slice(0,5)+' to replica version '+v.slice(0,7);
$('summary73').value='Update subnet '+ids[0]+' to replica version ['+v+'](https://dashboard.internetcomputer.org/release/'+v+')';
$('read73').click();assert.ok(text('local73').includes(v));
$('summary73').value+='<img>'; $('summary73').oninput();assert.equal(text('local73'),'');
$('read73').click();assert.match(text('local73'),/No complete/);assert.ok(!d.querySelector('main img'));
const off=page();
await startSemantics73(off.document,off,null,null,{live:async()=>{throw Error()},verify});
assert.match(off.document.getElementById('receipt73').textContent,/Saved checkpoint verified/);
assert.ok(off.document.getElementById('recheck73').disabled);
w.close();off.close();
console.log('All 108 case selections, late replies, withdrawals, scope witnesses, external records and offline verification passed.');
