import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import {startSwarm41} from '../ui/swarm41.mjs';
import archive from '../swarm41/receipt.json' with {type:'json'};
import {ID} from '../swarm41/receipt.mjs';
const html=read('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url:'https://example.org/?swarm41'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),get=id=>$(id).textContent;
const offline=async()=>{throw Error('offline')};
const live=process.argv.includes('--live');
assert.ok(d.querySelector('a[href="/?swarm41"]'));
await startSwarm41(d,w,null,null,live?undefined:offline);
assert.equal(get('health'),live?'512 agents verified':'Archived replay verified');
assert.ok(get('record41').includes(ID));
assert.match(get('metrics41'),/24,576.*512.*528.*4 \/ 4/);
assert.match(get('intro41'),/one SSGI controller/);
assert.match(get('common41'),/512.*16 defective/);
assert.match(get('timing41'),/14 \/ 14/);
assert.equal($('map41').children.length,32);
assert.equal($('map41').querySelectorAll('.dispute').length,6);
assert.equal($('map41').querySelectorAll('.clear').length,6);
assert.equal($('chart41').children.length,4);
assert.equal($('case41').options.length,48);
assert.equal($('bars41').children.length,7);
const choose=(id,x)=>{$(id).value=x;$(id).onchange()};
for(let i=0;i<48;i++){
 choose('case41',i);
 assert.match(get('verdict41'),i<42?/New request/:/Retest/);
 assert.doesNotMatch(get('review41'),/undefined|NaN|Infinity/);
}
$('trap41').click();assert.match(get('verdict41'),/Expected hold/);
$('miss41').click();assert.match(get('verdict41'),/delayed/);
$('known41').click();assert.match(get('verdict41'),/Retest/);
for(let i=0;i<32;i++){
 $('p41-'+i).click();assert.equal(+$('package41').value,i);
 assert.equal($('p41-'+i).getAttribute('aria-pressed'),'true');
}
for(let f=0;f<16;f++){
 choose('field41',f);assert.equal($('raw41').children.length,4);
 assert.doesNotMatch(get('challenge41'),/undefined|NaN|Infinity/);
}
$('false41').click();assert.match(get('trace41'),/incorrectly/);
$('valid41').click();assert.match(get('trace41'),/All checks/);
$('hidden41').click();assert.match(get('trace41'),/hid a real defect/);
assert.equal($('member41').options.length,512);
choose('member41',192);assert.match(get('duties41'),/Quorum diversity/);
choose('member41',511);$('fieldJump41').click();
assert.equal(+$('field41').value,15);assert.equal(+$('package41').value,31);
for(let i=0;i<7;i++){
 choose('seat41',i);
 for(let j=0;j<3;j++){choose('effect41',j);assert.match(get('outage41'),j?/42 new cases/:/stops all 42/)}
}
for(const invalid of [async()=>({...archive,body:'00'}),async()=>{throw Error('The lab module differs from the published release')}]){
 const win=page(),doc=win.document;
 await startSwarm41(doc,win,null,null,invalid);
 assert.equal(doc.getElementById('health').textContent,'Proof unavailable');
 assert.equal(doc.getElementById('timing41').children.length,0);
 assert.ok(!doc.getElementById('error').hidden);win.close();
}
w.close();console.log('All 48 cases, challenges, departments, control changes, archive fallback and invalid records passed.');
