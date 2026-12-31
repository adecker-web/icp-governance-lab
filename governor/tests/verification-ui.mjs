import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {startVerification} from '../ui/verification.mjs';
import {replay,cases,plans} from '../verification/replay.mjs';
import {collect,verify} from '../verification/receipt.mjs';
const live=process.argv.includes('--live');
const saved=JSON.parse(read('verification/receipt.json')),study=replay();
const win=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?verification'}).window;
const doc=win.document,$=key=>doc.getElementById(key),txt=k=>$(k).textContent;
assert.ok(doc.querySelector('a[href="/?verification"]'));
assert.ok(doc.querySelector('a[href="/?products"]'));
assert.match(read('ui/app.mjs','utf8'),/params.has\('verification'\)\?startVerification:/);
let fail=!live;
await startVerification(doc,win,null,null,async()=>{
 if(fail)throw Error('offline');
 return collect();
},saved);
assert.equal(txt('health'),live?'6,120 results verified':'Archived proof verified');
assert.equal($('error').hidden,live);
assert.equal($('content29').hidden,false);
assert.match(txt('headline29'),/No plan/);
assert.match(txt('summary29'),/5 of 6.*58.80M.*2.66M.*20.85M/);
assert.match(txt('break29'),/109.90/);
assert.match(txt('math29'),/156.00.*166.10/);
assert.match(txt('fund29'),/29.23M/);
assert.match(txt('balance29'),/35.30%/);
assert.match(txt('threshold29'),/27%/);
assert.equal($('buyers29').rows.length,6);
assert.equal($('stressTable29').rows.length,8);
assert.deepEqual([...$('plan29').options].map(o=>Number(o.value)),plans.map(p=>p.id));
for(const w of cases.keys()){
 $('stressTable29').rows[w].querySelector('button').click();
 assert.equal($('case29').value,String(w));assert.equal($('plan29').value,'31');
 assert.doesNotMatch(txt('content29'),/undefined|NaN|Infinity/);
}
for(let i=0;i<6;i++){
 $('bars29').querySelectorAll('button')[i].click();
 assert.equal(+$('service29').value,i);
 $('use29').click();
 assert.equal(+$('plan29').value,i*15+1);
 for(let j=0;j<8;j++){
  $('example29').value=String(j);$('example29').onchange();
  assert.ok(txt('outcome29').startsWith(j<2?'Accept':'Reject'));
  assert.match(txt('outcome29'),/matches/);
 }
}
$('fee29').click();
assert.match(txt('terms29'),/Hypothetical only/);
assert.match(txt('cash29'),/41.16M.*4.83M/);
assert.equal($('gates29').querySelectorAll('.ok27').length,5);
$('reset29').click();
assert.equal(+$('plan29').value,31);
for(const [k,pattern,n] of [['edge29',/Passes/,2],['double29',/deflation/,0],['clear29',/holder parity/,0]]){
 $(k).click();assert.match(txt('custom29'),pattern);
 $('rank29').click();await new Promise(r=>setTimeout(r,65));
 assert.match(txt('answer29'),new RegExp('0 metered and '+n+' hypothetical'));
}
$('prevention29').value='0';$('prevention29').oninput();
assert.match(txt('custom29'),/buyer and seller/);
for(const id of [1,16,31,45,61,76,500,765]){
 $('plan29').value=String(id);$('plan29').onchange();
 assert.doesNotMatch(txt('content29'),/undefined|NaN|Infinity/);
}
fail=true;await $('sync').onclick();
assert.equal(txt('health'),'Archived proof verified');
assert.equal($('error').hidden,false);
await assert.rejects(verify({...saved,canister:'aaaaa-aa'},study,true));
await assert.rejects(verify({...saved,study:saved.code},study,true));
const tampered=structuredClone(study);tampered.decisions[0]=0;
await assert.rejects(verify(saved,tampered,true));
saved.study=saved.study.slice(0,-2);
await $('sync').onclick();
assert.equal(txt('health'),'Proof unavailable');
assert.equal($('sync').disabled,false);
win.close();
console.log('Verified 48 proof examples, eight scenarios, sensitivity tests and archive validation.'+(live?' Live match.':''));
