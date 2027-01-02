import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startPolicy114} from '../ui/policy114.mjs';
import {verify} from '../policy114/api.mjs';
import saved from '../policy114/opening.json' with {type:'json'};
import lock from '../policy114/lock.json' with {type:'json'};
import {assess,stress} from '../policy114/stress.mjs';
const page=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?policy114&proposal=143662&year=6'}).window;
const win=page(),doc=win.document,$=id=>doc.getElementById(id),text=id=>$(id).textContent;
const select=(id,val)=>{$(id).value=String(val);$(id).onchange()};
const change=(id,val)=>{$(id).value=String(val);$(id).oninput()};
const meta=await verify(saved);
await assert.rejects(()=>verify({...saved,id:'rrkah-fqaaa-aaaaa-aaaaq-cai'}));
await assert.rejects(()=>verify({...saved,wire:saved.wire.slice(0,-3)}));
await assert.rejects(()=>verify({...saved,proof:saved.code}));
let wrong=false;
const lab={meta,receipt:saved,supply:async y=>wrong?[]:lock.supply[y-1],challenge:async x=>wrong?[]:assess(x)};
await startPolicy114(doc,win,null,null,{verify,live:async()=>lab});
assert.equal(text('health'),'Lab certificate verified');
assert.match(text('stable114'),/Lowest/);
assert.equal($('motion114').value,'143662');
assert.match(text('evidenceTitle114'),/0 of 10/);
assert.match(text('what114'),/participation/);
for(let y=1;y<=20;y++){
 change('horizon114',y);
 assert.equal(text('year114'),String(y));
 assert.equal(text('stable114').includes('Lowest'),y>=6);
 for(let p=0;p<8;p++){
  select('path114',p);
  const v=lock.paths[y-1][p];
  assert.ok(text('effect114').includes(Math.abs(v[0]-v[1]).toLocaleString('en-US')));
 }
 await $('verifyYear114').onclick();assert.match(text('yearStatus114'),/Verified/);
}
const stale=$('verifyYear114').onclick();change('horizon114',5);await stale;assert.equal(text('yearStatus114'),'');
select('path114',6);assert.equal(text('effect114'),'803,545 more ICP');
for(const id of [144944,143662,141307]){
 select('motion114',id);
 assert.match(text('final114'),/Defer/);
 assert.ok($('prior114').href.endsWith('='+id));
 assert.ok($('original114').href.endsWith('/'+id));
 await $('verifyCase114').onclick();assert.match(text('caseStatus114'),/match/);
}
assert.match(text('excerpts114'),/public cost models/);
const prev=text('stress114');
change('assumption114-0-4',99999);assert.equal(text('stress114'),prev);
const old=$('verifyCase114').onclick();change('assumption114-0-2',50000);await old;
assert.equal(text('caseStatus114'),'');assert.equal(text('final114'),'Compare interfaces');
$('reset114').click();assert.equal(text('stress114'),prev);
for(const v of ['','-1','1.5','21']){
 change('duration114',v);assert($('verifyCase114').disabled);assert.equal(text('stress114'),'');
}
for(const a of [[],[1,1,...Array(10).fill(1e9+1)],[1,21,...Array(10).fill(0)],[1,1,...Array(10).fill(NaN)]])assert.deepEqual(stress(a),[]);
change('duration114',5);
wrong=true;
await $('verifyCase114').onclick();assert.match(text('caseStatus114'),/Could not/);
await $('verifyYear114').onclick();assert.match(text('yearStatus114'),/Could not/);
for(const [k,count] of [['confirm','46 / 60'],['fresh','53 / 72'],['old','23 / 24']]){
 select('set114',k);assert(text('readers114').includes(count));
}
const off=page();
await startPolicy114(off.document,off,null,null,{verify,live:async()=>{throw Error()}});
assert.match(off.document.getElementById('health').textContent,/unavailable/);
assert(off.document.getElementById('verifyYear114').disabled&&off.document.getElementById('verifyCase114').disabled);
console.log('20 years, 160 scenario selections, 3 motions, bad model replies, stale responses and offline fallback passed');
