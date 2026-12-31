import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startLedger32} from '../ui/ledger32.mjs';
import {collect} from '../ledger32/receipt.mjs';
import {verifyLedger} from '../ledger32/ledger.mjs';
const live=process.argv.includes('--live');
const create=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?ledger32'}).window;
const win=create(),doc=win.document,$=k=>doc.getElementById(k),txt=k=>$(k).textContent;
const change=(k,v)=>{$(k).value=String(v);$(k).dispatchEvent(new win.Event($(k).tagName==='INPUT'?'input':'change',{bubbles:true}))};
const fail=async()=>{throw Error('Offline')};
assert.ok(doc.querySelector('a[href="/?ledger32"]')&&doc.querySelector('a[href="/?policy31"]'));
assert.match(readFileSync('ui/app.mjs','utf8'),/params.has\('ledger32'\)\?startLedger32/);
await startLedger32(doc,win,null,null,live?collect:fail,live?verifyLedger:fail);
assert.equal(txt('health'),live?'42 decisions verified':'Archived proof verified');
assert.equal(txt('last'),live?'1,366 blocks verified':'Ledger tip only');
assert.equal($('error').hidden,live);
assert.match(txt('headline32'),/^0 false approvals/);
assert.match(txt('bars32'),/19 \/ 40 correct/);
assert.match(txt('tag32'),/L06/);
assert.match(txt('reason32'),/Reject/);
assert.match(txt('text32'),/347.73142103/);
$('twin32').click();assert.match(txt('tag32'),/L05/);assert.match(txt('reason32'),/Support/);
$('cash32').click();assert.match(txt('evidence32'),/\$350/);assert.match(txt('reason32'),/Reject/);
$('transfer32').click();assert.match(txt('text32'),/52/);assert.match(txt('reason32'),/Defer/);
for(const [i,n] of [40,4,10,2,6].entries()){
 change('filter32',i);assert.equal($('case32').options.length,n);
 for(let j=0;j<n;j++){
   change('case32',j);assert.equal($('votes32').rows.length,4);assert.match(txt('reason32'),/Joint review/);
 }
}
$('miss32').click();assert.match(txt('tag32'),/L11/);
$('next32').click();assert.match(txt('tag32'),/L12/);
$('prev32').click();assert.match(txt('tag32'),/L11/);
assert.equal($('block32').options.length,1366);
assert.match(txt('match32'),/Rejected/);
assert.match(txt('balance32'),/98.15764705/);
for(let i=0;i<5;i++){
 change('metric32',i);assert.match(txt('match32'),/^Matches/);
 $('alter32').click();assert.match(txt('match32'),/0.00000001/);
 $('use32').click();assert.match(txt('match32'),/^Matches/);
}
for(const s of ['.','1.000000001','-','1e-8','1.2&lt;','']){change('amount32',s);assert.match(txt('match32'),/^Enter/)}
change('block32',501);change('metric32',4);assert.equal($('amount32').value,'-16.89187832');
assert.match(txt('impactStats32'),/250 \/ 492/);assert.match(txt('impactStats32'),/153/);
assert.match(txt('impactText32'),/13,002,551/);
assert.equal($('plan32').options.length,492);assert.equal($('world32').options.length,12);
$('fee39').click();assert.match(txt('flows32'),/-145,975/);
$('fee80').click();assert.match(txt('holders32'),/99.56%/);
$('zero32').click();assert.equal($('plan32').disabled,true);assert.match(txt('holders32'),/14,355,719/);
change('world32',0);assert.equal($('plan32').disabled,false);
change('world32',11);assert.match(txt('impactStats32'),/0 \/ 492/);
const bad=create();await startLedger32(bad.document,bad,null,null,fail,fail,{});
assert.equal(bad.document.getElementById('health').textContent,'Lab proof unavailable');
console.log('Verified Phase 32 dashboard navigation, decisions, calculator, scenarios and proof status.');
