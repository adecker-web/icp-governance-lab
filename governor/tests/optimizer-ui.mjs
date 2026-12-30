import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {startOptimizer} from '../ui/optimizer.mjs';
import {replay,policies,cohorts,horizons,worlds} from '../optimizer/replay.mjs';
import {collect,verify} from '../optimizer/receipt.mjs';
const live=process.argv.includes('--live');
const saved=JSON.parse(read('optimizer/receipt.json'));
const study=replay();
const w=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?optimizer'}).window;
const doc=w.document,$=key=>doc.getElementById(key);
assert.ok(doc.querySelector('a[href="/?optimizer"]'));
assert.ok(doc.querySelector('a[href="/?economics"]'));
assert.match(read('ui/app.mjs','utf8'),/params.has\('optimizer'\)\?startOptimizer:/);
let fail=!live;
await startOptimizer(doc,w,null,null,async()=>{
 if(fail)throw Error('offline');
 return collect();
},saved);
if(live){
 assert.equal($('health').textContent,'10,368 results verified');
 assert.equal($('error').hidden,true);
}
assert.equal($('finding25').textContent,'Keep staking and maintain current fees');
assert.match($('levers25').textContent,/1M XDR.*None.*3M XDR/);
assert.match($('totals25').textContent,/9 \/ 108.*6 \/ 8.*−0.72%/);
assert.match($('margin25').textContent,/0.086 percentage points/);
assert.equal($('out25').rows.length,9);
assert.equal($('rank25').children.length,5);
assert.equal($('stakes25').children.length,4);
assert.equal($('cases25').querySelectorAll('.down25').length,4);
assert.equal($('world25').length,24);
assert.equal($('detail25').rows.length,10);
assert.ok(doc.querySelector('a[href$="/receipt.json"]'));
const select=(key,n)=>{$(key).value=String(n);$(key).onchange()};
const active=()=>['stake25','price25','spend25','cost25'].reduce((p,id)=>3*p+Number($(id).value),0);
for(const [f,screen] of ['on','off'].entries()){
 select('screen25',screen);
 for(const g of cohorts.keys()){
  select('group25',g);
  for(const [h,y] of horizons.entries()){
   $('time24').children[h].click();
   assert.equal(active(),study.picks[f][g][h][0]);
   assert.equal($('time24').querySelector('[aria-pressed=true]').textContent,''+y);
   assert.equal($('rank25').firstChild.dataset.id,String(active()));
   assert.ok($('totals25').textContent.includes(study.picks[f][g][h][3]+' / 108'));
   assert.equal($('stakes25').children.length,4);
   assert.doesNotMatch(doc.querySelector('main').textContent,/undefined|NaN|Infinity/);
  }
 }
}
select('screen25','on');select('group25',0);
$('rank25').children[1].click();assert.equal(active(),7);
$('stakes25').lastChild.click();assert.equal(active(),89);
$('reset25').click();assert.equal(active(),6);
for(const [wId,world] of worlds.entries()){
 if(wId>=16)$('cases25').rows[wId-16].querySelector('button').click();
 else select('world25',wId);
 assert.equal($('world25').selectedOptions[0].textContent.split(' · ')[1],world[0]);
 assert.equal($('detailRows25').rows[0].cells[2].textContent,study.rows[wId][6][3][0].toLocaleString('en-US'));
}
for(const p of policies){
 ['stake25','price25','spend25','cost25'].forEach((k,i)=>$(k).value=String(Math.floor(p.id/3**(3-i))%(i?3:4)));
 $('stake25').onchange();
 assert.equal(active(),p.id);
 assert.equal($('detailRows25').rows[0].cells[2].textContent,study.rows[23][p.id][3][0].toLocaleString('en-US'));
}
fail=true;
await $('sync').onclick();
assert.equal($('health').textContent,'Archived proof verified');
assert.equal($('error').hidden,false);
await assert.rejects(verify({...saved,canister:'aaaaa-aa'},study,true));
await assert.rejects(verify({...saved,study:saved.code},study,true));
const tampered=structuredClone(study);tampered.picks[0][0][3][0]=99;
await assert.rejects(verify(saved,tampered,true));
saved.study=saved.study.slice(0,-2);
await $('sync').onclick();
assert.equal($('health').textContent,'Proof unavailable');
assert.equal($('sync').disabled,false);
w.close();
console.log('Checked all 24 optimizer settings, 108 policies, 24 worlds, proof fallback and tampering.'+(live?' Live match.':''));
