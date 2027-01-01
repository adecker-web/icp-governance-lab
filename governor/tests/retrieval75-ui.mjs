import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import archive from '../retrieval75/predictions.json' with {type:'json'};
import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
import {startRetrieval75} from '../ui/retrieval75.mjs';
import {verify} from '../retrieval75/api.mjs';
import {order,route,methods} from '../retrieval75/rank.mjs';
import models from '../retrieval75/models.json' with {type:'json'};
import result from '../retrieval75/results.json' with {type:'json'};
const html=readFileSync('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url:'https://example.org/?retrieval75'}).window;
const w=page(),d=w.document,$=k=>d.getElementById(k),text=k=>$(k).textContent;
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const rank=rows=>rows.map(x=>order(models.rank.w,x));
let call=rank;
const live=async()=>({seen:1798770247,rank:rows=>call(rows),gate:rows=>rows.map(([v,r])=>route(v,r))});
assert.equal(d.querySelectorAll('a[href="/?retrieval75"]').length,1);
await startRetrieval75(d,w,null,null,{live,verify});
assert.equal(text('health'),'Lab checkpoint verified');
const p=result.primary;
const primary=archive.proposals.filter(r=>r[3]==='primary');
assert.equal($('case75').options.length,p.n);
for(let i=0;i<p.n;i++){
 change('case75',i);
 assert.equal($('ranking75').children.length,3);
 assert.equal(createHash('sha256').update(text('title75')).digest('hex'),primary[i][1]);
 assert.equal($('title75').children.length,0);
 assert.match(text('source75'),/NNS record/);
 assert.match(text('actual75'),/Rank|Outside/);
 assert.match($('open75').href,/^https:\/\/dashboard.internetcomputer.org\/proposal\/14\d{4}$/);
 assert.ok($('code75').href.startsWith('https://github.com/dfinity/ic/blob/'));
 assert.match($('code75').href,/governance\.proto#L\d+$/);
 assert.ok(text('actual75')&&!text('actual75').includes('undefined'));
 await $('recheck75').onclick();assert.match(text('reply75'),/Lab agrees/);
 if(!$('prior75').hidden)assert.ok(+$('prior75').href.split('/').at(-1)<=142800);
}
for(const [i,n] of [p.n,p.unseen,p.n-p.scores.rank.correct,p.ask,p.retainedErrors,57,11].entries()){
 change('filter75',i);
 assert.equal($('case75').options.length,n);
 assert.equal($('work75').hidden,n===0);
}
change('filter75',4);
assert.match($('open75').href,/144508$/);
assert.match(text('ask75'),/No extra request/);
assert.match(text('match75'),/Missed/);
change('filter75',0);
$('next75').click();assert.equal($('case75').selectedIndex,1);
for(const [i,value] of ['Hold','Defer','Defer'].entries()){
 change('guard75',i+1);
 assert.ok(text('out75').includes(value));
 await $('recheck75').onclick();
 assert.ok(text('reply75').includes(value));
}
for(const [i,name] of ['primary','far','novelClass','known','repeat','all'].entries()){
 change('subset75',i);
 assert.equal($('body75').rows.length,methods.length);
 assert.equal($('body75').rows[0].cells[1].textContent,result[name].scores.rank.correct.toLocaleString('en-US'));
}
let done;
call=rows=>new Promise(resolve=>{done=()=>resolve(rank(rows))});
const pending=$('recheck75').onclick();$('next75').click();done();await pending;
assert.equal(text('reply75'),'');
call=()=>[[1,2,3]];
await $('recheck75').onclick();assert.match(text('reply75'),/No matching/);
const off=page();
await startRetrieval75(off.document,off,null,null,{live:async()=>{throw Error()},verify});
assert.match(off.document.getElementById('receipt75').textContent,/Saved checkpoint verified/);
assert.ok(off.document.getElementById('recheck75').disabled);
w.close();off.close();
console.log('All',p.n,'primary examples, 6 comparisons, 7 filters, guard precedence, mismatched and stale replies, and offline receipt passed.');
