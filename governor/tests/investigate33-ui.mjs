import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startInvestigate33} from '../ui/investigate33.mjs';
import {collect} from '../investigate33/receipt.mjs';
import {verifyLedger} from '../investigate33/ledger.mjs';
const live=process.argv.includes('--live');
const create=()=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?investigate33'}).window;
const win=create(),doc=win.document,$=k=>doc.getElementById(k),txt=k=>$(k).textContent;
const change=(k,v)=>{$(k).value=String(v);$(k).dispatchEvent(new win.Event($(k).tagName==='INPUT'?'input':'change',{bubbles:true}))};
const fail=async()=>{throw Error('Offline')};
assert.ok(doc.querySelector('a[href="/?investigate33"]')&&doc.querySelector('a[href="/?ledger32"]'));
assert.match(readFileSync('ui/app.mjs','utf8'),/params.has\('investigate33'\)\?startInvestigate33/);
await startInvestigate33(doc,win,null,null,live?collect:fail,live?verifyLedger:fail);
assert.equal(txt('health'),live?'40 investigations verified':'Archived replay verified');
assert.equal(txt('last'),live?'897 blocks verified':'Ledger tip only');
assert.equal($('error').hidden,live);
assert.match(txt('firstProof33'),/zero decisions/);
assert.equal(txt('headline33'),'$80.28 to $80.54');
assert.match(txt('bars33'),/32 \/ 36/);
assert.match(txt('high33'),/27 \/ 36/);
assert.match(txt('risk33'),/3 of 12.*4 of 12/);
assert.equal($('world33').options.length,12);
assert.equal($('service33').options.length,3);
$('near33').click();assert.match(txt('status33'),/below parity/);
$('more33').click();assert.match(txt('status33'),/Both groups reach parity/);
$('best33').click();assert.match(txt('budget33'),/5\.0070/);
$('cap33').click();assert.match(txt('status33'),/below the \$5 minimum/);
assert.equal($('detail33').hidden,true);
$('parity33').click();assert.match(txt('budget33'),/29,429,781/);
for(const s of ['','100.01','1.111','-1']){change('price33',s);assert.match(txt('status33'),/^Enter/)}
change('world33',1);assert.match(txt('pick33'),/No eligible/);
change('world33',0);change('goal33',0);assert.match(txt('pick33'),/\$38\.66/);
const initial=txt('tag33');$('twin33').click();assert.notEqual(initial,txt('tag33'));
$('twin33').click();assert.equal(initial,txt('tag33'));
for(const [i,n] of [36,4,9,4,10].entries()){
 change('filter33',i);assert.equal($('case33').options.length,n);
 for(let j=0;j<n;j++){
   change('case33',j);assert.equal($('trace33').rows.length,7);
   if(i===1)assert.match(txt('recommend33'),/Wrong objective/);
   if(i===4)assert.equal($('follow33').hidden,true);
 }
}
$('wrong33').click();assert.match(txt('recommend33'),/Wrong objective/);
$('regression33').click();assert.match(txt('note33'),/L11/);
assert.equal($('block33').options.length,2);
const entry=txt('entry33');change('block33',1);assert.notEqual(entry,txt('entry33'));
const bad=create();await startInvestigate33(bad.document,bad,null,null,fail,fail,{});
assert.equal(bad.document.getElementById('health').textContent,'Lab proof unavailable');
console.log('Verified Phase 33 proof states, ledger evidence, policy comparisons, limits and case filters.');
