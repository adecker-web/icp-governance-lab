import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startForward79} from '../ui/forward79.mjs';
import {verify} from '../forward79/api.mjs';
import {grade,replay} from '../forward79/ledger.mjs';
import {prior,rates,line} from '../forward79/model.mjs';
import opening from '../forward79/opening.json' with {type:'json'};
const html=readFileSync('ui/index.html','utf8'),page=()=>new JSDOM(html,{url:'https://example.org/?forward79'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const initial=await verify(opening),meta={scans:4,clock:initial.seen,last:initial.seen,high:145778,note:'',missed:0};
let result={...initial,meta};
const live=async()=>result;
assert.equal(d.querySelectorAll('a[href="/?forward79"]').length,1);
await startForward79(d,w,null,null,{live,verify});
assert.equal(text('health'),'Lab checkpoint verified');
assert.match(text('status79'),/first eligible/);
assert.equal(text('mismatch79'),'84.81%');
assert.equal(text('issues79'),'0');
const change=j=>{$('method79').selectedIndex=j;$('method79').onchange()};
const choose=i=>d.querySelector('button[data-case="'+i+'"]').click();
for(let i=0;i<4;i++){
 choose(i);
 for(let j=0;j<4;j++){
  change(j);
  const p=j===1?rates(i):prior(i);
  for(let m=0;m<4;m++)assert.equal($('bar79-'+m).value,p[m]);
  assert.equal(text('mismatch79'),(p[4]/100).toFixed(2)+'%');
 }
}
const t=initial.seen+100,id=145779,key='aaaaa-aaaaa',rev='a'.repeat(40);
const prefix=opening.wire+line('F',id,t,t+1,t+86400,0,key,rev,0,0,'','','',prior(0));
const wire=prefix+line('O',id,t+100,4,t+50,t+80,0)+line('X',id+1,t+80,t+700,'late')+
 line('Z',id,t+173400,4,String(BigInt(t+3600)*1000000000n),rev)+line('T',id,t+605400,t+100);
const ledger=await replay(wire,t+605500);
result={...grade(ledger,[{size:prefix.length,time:t+4}]),meta:{...meta,last:ledger.seen},receipt:opening,invalid:0};
await $('refresh79').onclick();
assert.equal(text('issues79'),'1');
assert.match(text('issue79'),/Verified before decision/);assert.match(text('coverage79'),/1 skipped/);
assert.match(text('actual79'),/matches/);
assert.match(text('timing79'),/1 \/ 30/);
assert.equal($('scores79').rows[0].cells[1].textContent,result.timing.brier.adaptive.toFixed(6));
choose(0);change(2);assert.ok($('bar79-0').value>prior(0)[0]);
change(0);assert.equal($('bar79-0').value,prior(0)[0]);
result={...result,meta:{...meta,note:'incomplete'}};
await $('refresh79').onclick();assert.match(text('status79'),/polling/);
const file=$('file79');
let v=opening;
Object.defineProperty(file,'files',{value:[{size:8000,text:async()=>JSON.stringify(v)}]});
await file.onchange();assert.match(text('fileResult79'),/Verified/);
v={...v,wire:opening.wire+'X'};await file.onchange();assert.match(text('fileResult79'),/Could not verify/);
const off=page();
await startForward79(off.document,off,null,null,{live:async()=>{throw Error()},verify});
assert.match(off.document.getElementById('receipt79').textContent,/Saved checkpoint verified/);
assert.doesNotMatch(off.document.getElementById('poll79').textContent,/last poll/);
w.close();off.close();
console.log('All 16 category views, verified opening, synthetic issue, score, skip, stale poll, file verification and offline fallback passed.');
