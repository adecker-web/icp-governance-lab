import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {startOptimizer} from '../ui/optimizer.mjs';
import {replay,exits,cohorts,horizons,worlds,changes} from '../optimizer/replay.mjs';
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
assert.match(doc.querySelector('h1').textContent,/Ending ICP staking/);
assert.equal($('finding25').textContent,'End staking at handover and keep compute rates unchanged');
assert.match($('levers25').textContent,/1M XDR.*1M XDR.*4M XDR/);
assert.match($('totals25').textContent,/6 \/ 8.*1 \/ 8.*0 \/ 27/);
assert.match($('risk25').textContent,/former stakers.*55.52%/);
assert.match($('margin25').textContent,/0.194 percentage points/);
assert.equal($('out25').rows.length,9);
assert.equal($('rank25').children.length,5);
assert.equal($('more25').children.length,22);
assert.equal($('cases25').querySelectorAll('.down25').length,4);
assert.equal($('world25').length,24);
assert.equal($('detail25').rows.length,10);
assert.ok(doc.querySelector('a[href$="/receipt.json"]'));
assert.ok(doc.querySelector('a[href$="/MISSION.md"]'));
assert.match($('handover25').textContent,/243.86M ICP.*114.81M maturity/s);
assert.match($('handover25').textContent,/WaterNeuron and Neutrinite/);
assert.equal($('stake25'),null);
assert.equal($('screen25'),null);
const select=(key,n)=>{$(key).value=String(n);$(key).onchange()};
const active=()=>81+['price25','spend25','cost25'].reduce((p,id)=>3*p+Number($(id).value),0);
for(const base of [0,81]){
 select('base25',base);
 assert.equal($('reference25').value,''+base);
 for(const g of cohorts.keys()){
  select('group25',g);
  for(const [h,y] of horizons.entries()){
   $('time24').children[h].click();
   assert.equal(active(),study.picks[g][h][0]);
   assert.equal($('time24').querySelector('[aria-pressed=true]').textContent,''+y);
   assert.equal($('rank25').firstChild.dataset.id,String(active()));
   assert.deepEqual([...doc.querySelectorAll('.line25')].map(x=>Number(x.dataset.id)).sort((a,b)=>a-b),exits.map(p=>p.id));
   assert.ok($('totals25').textContent.includes(study.picks[g][h][3]+' / 27'));
   assert.doesNotMatch(doc.querySelector('main').textContent,/undefined|NaN|Infinity|Keep staking|Halve new rewards|Exit in 24 months/);
   const vs=changes(study.rows[16],active(),h,base);
   assert.equal($('cases25').rows[0].cells[1].textContent.replace(/[+−]/g,''),(Math.abs(vs[0]-1e6)/1e4).toFixed(2)+'%');
  }
 }
}
select('group25',0);
$('rank25').children[1].click();assert.equal(active(),89);
$('more25').lastChild.click();assert.equal(active(),Number($('more25').lastChild.dataset.id));
$('reset25').click();assert.equal(active(),88);
for(const [wId,world] of worlds.entries()){
 if(wId>=16)$('cases25').rows[wId-16].querySelector('button').click();
 else select('world25',wId);
 assert.equal($('world25').selectedOptions[0].textContent.split(' · ')[1],world[0]);
 assert.equal($('detailRows25').rows[0].cells[2].textContent,study.rows[wId][88][3][0].toLocaleString('en-US'));
}
for(const p of exits){
 ['price25','spend25','cost25'].forEach((k,i)=>$(k).value=String(Math.floor(p.id/3**(2-i))%3));
 $('price25').onchange();
 for(const b of [81,0]){
  select('reference25',b);
  assert.equal(active(),p.id);
  assert.equal($('base25').value,''+b);
  assert.equal($('detailRows25').rows[0].cells[1].textContent,study.rows[23][b][3][0].toLocaleString('en-US'));
  assert.equal($('detailRows25').rows[0].cells[2].textContent,study.rows[23][p.id][3][0].toLocaleString('en-US'));
  assert.equal($('detailRows25').rows[2].cells[2].textContent,'0');
 }
}
fail=true;
await $('sync').onclick();
assert.equal($('health').textContent,'Archived proof verified');
assert.equal($('error').hidden,false);
await assert.rejects(verify({...saved,canister:'aaaaa-aa'},study,true));
await assert.rejects(verify({...saved,study:saved.code},study,true));
const tampered=structuredClone(study);tampered.picks[0][3][0]=6;
await assert.rejects(verify(saved,tampered,true));
saved.study=saved.study.slice(0,-2);
await $('sync').onclick();
assert.equal($('health').textContent,'Proof unavailable');
assert.equal($('sync').disabled,false);
w.close();
console.log('Checked all 12 rankings, two benchmarks, 27 exits, 24 worlds, proof fallback and tampering.'+(live?' Live match.':''));
