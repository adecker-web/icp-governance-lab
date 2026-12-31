import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {startProducts} from '../ui/products.mjs';
import {replay,cases,plans} from '../products/replay.mjs';
import {collect,verify} from '../products/receipt.mjs';
const live=process.argv.includes('--live');
const saved=JSON.parse(read('products/receipt.json'));
const study=replay();
const win=new JSDOM(read('ui/index.html','utf8'),{url:'https://example.org/?products'}).window;
const doc=win.document,$=key=>doc.getElementById(key),txt=k=>$(k).textContent;
assert.ok(doc.querySelector('a[href="/?products"]'));
assert.ok(doc.querySelector('a[href="/?growth"]'));
assert.match(read('ui/app.mjs','utf8'),/params.has\('products'\)\?startProducts:/);
let fail=!live;
await startProducts(doc,win,null,null,async()=>{
 if(fail)throw Error('offline');
 return collect();
},saved);
assert.equal(txt('health'),live?'6,048 results verified':'Archived proof verified');
assert.equal($('error').hidden,live);
assert.equal($('content28').hidden,false);
assert.equal(txt('title28'),'API reliability monitoring');
assert.match(txt('context28'),/377.*2 of 756/);
assert.match(txt('key28'),/58.80M.*89.62.*52.70M.*-1.92M/);
assert.match(txt('alt28'),/103.68.*259,200.*67.20.*52.8/);
assert.match(txt('direct28'),/96,408/);
assert.match(txt('requests28'),/4,900.*63,700/);
assert.match(txt('continuous28'),/53,194/);
assert.match(txt('path28'),/46,765.*49,000.*45,137.*55/);
assert.match(txt('balances28'),/440.02M.*88.98%.*21.53%/);
assert.equal($('offersTable28').rows.length,6);
assert.equal($('stressTable28').rows.length,8);
assert.equal($('gates28').querySelectorAll('.ok27').length,6);
assert.deepEqual([...$('plan28').options].map(o=>Number(o.value)),plans.map(p=>p.id));
for(const w of cases.keys()){
 $('stressTable28').rows[w].querySelector('button').click();
 assert.equal($('case28').value,String(w));
 assert.equal($('plan28').value,'377');
 assert.equal($('winner28').disabled,w>0);
 assert.doesNotMatch(txt('content28'),/undefined|NaN|Infinity/);
}
$('reset28').click();
for(let j=0;j<6;j++){
 const b=$('bars28').querySelectorAll('button')[j];
 b.click();
 assert.equal($('service28').value,b.dataset.line);
 assert.equal(plans[+$('plan28').value-1].seats[+b.dataset.line],49000);
}
$('winner28').click();
assert.equal($('plan28').value,'377');
for(const tr of $('offersTable28').rows){
 tr.querySelector('button').click();
 assert.equal(Number($('service28').value),tr.sectionRowIndex);
 assert.match(txt('direct28'),/self-hosted/);
}
for(const [key,pattern,winner] of [
 ['cheaper28',/97.20/,/No qualifying/],['smaller28',/41.34/,/No qualifying/],['restore28',/133.68/,/2 pass.*377/]
]){
 $(key).click();
 assert.match(txt('cost28'),pattern);
 $('solve28').click();
 await new Promise(r=>setTimeout(r,45));
 assert.match(txt('answer28'),winner);
}
$('fresh28').value='94';$('fresh28').oninput();
assert.match(txt('test28'),/deflation/);
$('reset28').click();
assert.match(txt('test28'),/Passes/);
for(const id of [1,97,202,376,377,378,441,688,756]){
 $('plan28').value=String(id);$('plan28').onchange();
 assert.doesNotMatch(txt('content28'),/undefined|NaN|Infinity/);
}
fail=true;await $('sync').onclick();
assert.equal(txt('health'),'Archived proof verified');
assert.equal($('error').hidden,false);
await assert.rejects(verify({...saved,canister:'aaaaa-aa'},study,true));
await assert.rejects(verify({...saved,study:saved.code},study,true));
const tampered=structuredClone(study);tampered.picks[0][0]=376;
await assert.rejects(verify(saved,tampered,true));
saved.study=saved.study.slice(0,-2);
await $('sync').onclick();
assert.equal(txt('health'),'Proof unavailable');
assert.equal($('sync').disabled,false);
win.close();
console.log('Verified six products, eight scenarios, repricing, archived proof and tamper rejection.'+(live?' Live match.':''));
