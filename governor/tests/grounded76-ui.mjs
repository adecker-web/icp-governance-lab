import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
import {startGrounded76} from '../ui/grounded76.mjs';
import {order} from '../retrieval75/rank.mjs';
import {gate} from '../grounded76/check.mjs';
import {verify} from '../grounded76/api.mjs';
import model from '../grounded76/models.json' with {type:'json'};
import report from '../grounded76/results.json' with {type:'json'};
import titles from '../grounded76/primary-titles.json' with {type:'json'};
const html=readFileSync('ui/index.html','utf8'),page=()=>new JSDOM(html,{url:'https://example.org/?grounded76'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,x)=>{$(id).value=String(x);$(id).onchange()};
const rank=rows=>rows.map(x=>order(model.rank.w,x));
let call=rank;
const live=async()=>({seen:1798771581,rank:r=>call(r),gate:rows=>rows.map(r=>gate(...r))});
assert.equal(d.querySelectorAll('a[href="/?grounded76"]').length,1);
await startGrounded76(d,w,null,null,{live,verify});
assert.equal(text('health'),'Lab checkpoint verified');
const p=report.primary;
assert.equal($('case76').options.length,p.n);
for(const [j,[id,s]] of titles.entries()){
 change('case76',j);
 assert.equal(text('title76'),s);assert.equal($('title76').children.length,0);
 assert.equal($('open76').href,'https://dashboard.internetcomputer.org/proposal/'+id);
 assert.equal($('choices76').children.length,8);
 assert.equal($('rank76').children.length,3);
 if(!$('code76').hidden)assert.match($('code76').href,/^https:\/\/github.com\/dfinity\/ic\/blob\/[0-9a-f]{40}\/rs\/.+\.rs#L\d+/);
 if(!$('prior76').hidden)assert.ok(+$('prior76').href.split('/').at(-1)>139000);
 await $('check76').onclick();assert.match(text('reply76'),/Lab agrees/);
}
for(const [i,n] of [p.n,p.scores.phase75.wins,p.scores.phase75.losses,p.n-p.scores.hybrid.correct,p.supported,p.retainedErrors].entries()){
 change('filter76',i);assert.equal($('case76').options.length,n);
 assert.equal($('work76').hidden,n===0);
}
for(const b of $('examples76').querySelectorAll('button')){
 b.click();
 assert.ok($('open76').href.endsWith('/'+b.dataset.id));assert.equal($('explain76').hidden,false);
 assert.equal(b.getAttribute('aria-pressed'),'true');assert.equal($('filter76').value,'0');
}
change('filter76',0);
for(const [j,value] of ['Defer','Defer','Hold','Defer'].entries()){
 change('probe76',j+1);assert.ok(text('out76').includes(value));
 await $('check76').onclick();assert.ok(text('reply76').includes(value));
}
for(const [i,key] of ['primary','distinct','related','unseenFamily','novelClass','familiar','repeat','all'].entries()){
 change('subset76',i);
 assert.equal($('body76').rows.length,13);
 assert.equal($('body76').rows[0].cells[1].textContent,report[key].scores.hybrid.correct.toLocaleString('en-US'));
}
let finish;
call=rows=>new Promise(resolve=>{finish=()=>resolve(rank(rows))});
const late=$('check76').onclick();$('next76').click();finish();await late;
assert.equal(text('reply76'),'');
call=()=>[[9,7]];await $('check76').onclick();assert.match(text('reply76'),/No matching/);
const off=page();
await startGrounded76(off.document,off,null,null,{live:async()=>{throw Error()},verify});
assert.match(off.document.getElementById('receipt76').textContent,/Saved checkpoint verified/);
assert.ok(off.document.getElementById('check76').disabled);
w.close();off.close();
console.log(p.n,'primary titles, 6 filters, 8 comparisons, five simulations, stale and altered replies, saved certificate verified.');
