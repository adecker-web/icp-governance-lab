import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
import {startInteractions78} from '../ui/interactions78.mjs';
import {explore,guarded} from '../interactions78/schedule.mjs';
import {route} from '../retrieval75/rank.mjs';
import {verify} from '../interactions78/api.mjs';
import report from '../interactions78/results.json' with {type:'json'};
const html=readFileSync('ui/index.html','utf8'),page=()=>new JSDOM(html,{url:'https://example.org/?interactions78'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,x)=>{$(id).value=String(x);$(id).onchange()};
let run=rows=>rows.map(explore);
const live=async()=>({seen:1798773119,explore:rows=>run(rows),gate:rows=>rows.map(([s,p,e,b])=>route(s,guarded(b,p,e)))});
assert.equal(d.querySelectorAll('a[href="/?interactions78"]').length,1);
await startInteractions78(d,w,null,null,{live,verify});
assert.equal(text('health'),'Lab checkpoint verified');
assert.equal($('case78').options.length,9);
assert.match(text('match78'),/Exact membership/);
assert.match(text('nodes78'),/wxnxq/);assert.doesNotMatch(text('nodes78'),/rhzxx/);
const choose=m=>d.querySelector('button[data-mode="'+m+'"]').click();
choose(1);assert.match(text('match78'),/Different membership/);assert.match(text('story78'),/final seven match/);
choose(2);assert.match(text('nodes78'),/rhzxx/);assert.doesNotMatch(text('nodes78'),/wxnxq/);
choose(3);assert.equal(text('match78'),'No changes');
change('case78',1);assert.match(text('match78'),/blocked/);assert.match(text('notes78'),/96 seconds/);
change('case78',2);assert.equal(text('match78'),'26 nodes');choose(2);assert.equal(text('match78'),'19 nodes');
let paths=0;
for(const [j,n] of [5,5,16,5,5,5,5,16,65].entries()){
 change('case78',j);
 assert.equal($('order78').options.length,n);
 assert.ok($('commands78').children.length>=2);
 for(let i=0;i<n;i++){
  change('order78',i);assert.ok(text('match78'));
  assert.ok($('trace78').children.length>=1);
  assert.equal(text('out78'),'Defer');
  await $('check78').onclick();assert.match(text('reply78'),/Lab agrees/);paths++;
 }
 for(const [k,label] of ['Defer','Defer','Hold','Defer'].entries()){
  change('probe78',k);assert.equal(text('out78'),label);
  await $('check78').onclick();assert.ok(text('reply78').includes(label));
 }
}
for(const [i,set] of [report.horizon,report.byKind.guest.horizon,report.byKind.engine.horizon,report.byKind.members.horizon,report.direct,report.archive].entries()){
 change('subset78',i);assert.equal($('body78').rows.length,8);
 assert.equal($('body78').rows[0].cells[1].textContent,set.brier.lab.toFixed(6));
}
let finish;
run=rows=>new Promise(resolve=>{finish=()=>resolve(rows.map(explore))});
const late=$('check78').onclick();choose(3);finish();await late;assert.equal(text('reply78'),'');
run=()=>[[[1,1,0]]];await $('check78').onclick();assert.match(text('reply78'),/No matching/);
const off=page();
await startInteractions78(off.document,off,null,null,{live:async()=>{throw Error()},verify});
assert.match(off.document.getElementById('receipt78').textContent,/Saved checkpoint verified/);
assert.ok(off.document.getElementById('check78').disabled);
w.close();off.close();
console.log('9 case groups,',paths,'paths, 6 score samples, 4 guard modes, stale and incorrect replies, saved certificate passed.');
