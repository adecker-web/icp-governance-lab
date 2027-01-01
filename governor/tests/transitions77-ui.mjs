import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
import {startTransitions77} from '../ui/transitions77.mjs';
import {simulate,forecast} from '../transitions77/model.mjs';
import {route} from '../retrieval75/rank.mjs';
import {verify} from '../transitions77/api.mjs';
import model from '../transitions77/model.json' with {type:'json'};
import report from '../transitions77/results.json' with {type:'json'};
import cases from '../transitions77/cases.json' with {type:'json'};
const html=readFileSync('ui/index.html','utf8'),page=()=>new JSDOM(html,{url:'https://example.org/?transitions77'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,x)=>{$(id).value=String(x);$(id).onchange()};
let run=rows=>rows.map(simulate);
const live=async()=>({seen:1798773119,simulate:rows=>run(rows),forecast:rows=>rows.map(x=>forecast(model,x)),
 gate:rows=>rows.map(([v,p,q])=>route(v,p||simulate(q)[0]!==1))});
assert.equal(d.querySelectorAll('a[href="/?transitions77"]').length,1);
await startTransitions77(d,w,null,null,{live,verify});
assert.equal(text('health'),'Lab checkpoint verified');
assert.equal($('case77').options.length,cases.length);
for(const [i,r] of cases.entries()){
 change('case77',r.id);
 assert.equal(text('title77'),r.title);assert.equal($('title77').children.length,0);
 assert.equal($('open77').href,'https://dashboard.internetcomputer.org/proposal/'+r.id);
 assert.deepEqual([...$('fields77').querySelectorAll('strong')].map(e=>e.textContent),r.fields);
 assert.equal(text('out77'),report.detail[i].exclude?'Defer':'Local checks pass');
 await $('check77').onclick();assert.match(text('reply77'),/Lab agrees/);
}
for(const [i,n] of [216,156,20,40,35,16,2,5,105].entries()){
 change('filter77',i);assert.equal($('case77').options.length,n);
}
for(const b of $('examples77').querySelectorAll('button')){
 b.click();assert.equal($('case77').value,b.dataset.id);
 assert.equal(b.getAttribute('aria-pressed'),'true');assert.equal($('filter77').value,'0');
}
change('case77',145274);assert.match(text('explain77'),/13 → 16 → 20/);
for(const [i,value] of ['Local checks pass','Defer','Defer','Hold','Defer'].entries()){
 change('probe77',i);assert.equal(text('out77'),value);
 await $('check77').onclick();assert.ok(text('reply77').includes(value));
}
for(const [i,set] of [report.overall,report.byKind.guest,report.byKind.engine,report.byKind.members,report.direct,report.archive].entries()){
 change('subset77',i);assert.equal($('body77').rows.length,6);
 assert.equal($('body77').rows[0].cells[1].textContent,set.brier.lab.toFixed(7));
}
change('probe77',0);
let finish;
run=rows=>new Promise(resolve=>{finish=()=>resolve(rows.map(simulate))});
const late=$('check77').onclick();$('next77').click();finish();await late;
assert.equal(text('reply77'),'');
run=()=>[[9,7]];await $('check77').onclick();assert.match(text('reply77'),/No matching/);
const off=page();
await startTransitions77(off.document,off,null,null,{live:async()=>{throw Error()},verify});
assert.match(off.document.getElementById('receipt77').textContent,/Saved checkpoint verified/);
assert.ok(off.document.getElementById('check77').disabled);
w.close();off.close();
console.log('216 registry cases, 9 filters, 6 comparison samples, 5 review modes, late and incorrect replies, saved certificate verified.');
