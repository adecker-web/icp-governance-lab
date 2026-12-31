import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import {startDemand37} from '../ui/demand37.mjs';
const html=read('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url:'https://example.org/?demand37'}).window;
const win=page(),doc=win.document,$=id=>doc.getElementById(id),get=id=>$(id).textContent;
const offline=async()=>{throw Error('Offline')};
assert.ok(doc.querySelector('a[href="/?demand37"]'));
const live=process.argv.includes('--live');
await startDemand37(doc,win,null,null,live?undefined:offline);
assert.equal(get('health'),live?'52 decisions verified':'Archived replay verified');
assert.match(get('intro37'),/41\.03M/);
assert.match(get('top37'),/41\.45%.*-26\.42%/);
assert.match(get('last'),/20 economic searches matched/);
assert.match(get('metrics37'),/17\.09M.*3 of 20.*1 of 20/);
assert.match(get('rate37'),/368 bp.*None through 500 bp.*348 bp/);
assert.match(get('dependency37'),/85%.*477.18M.*14.62%/);
assert.match(get('support37'),/16.03M.*4.69%.*17.09M/);
assert.equal($('fail37').children.length,6);
assert.equal($('case37').options.length,52);
assert.equal($('world37').options.length,20);
assert.match(get('guard37'),/fee receipts/);
$('buyer37').click();assert.match(get('guard37'),/fee receipts/);
$('repeat37').click();assert.match(get('guard37'),/Wrapper/);
$('next37').click();assert.match(get('answer37'),/Error/);
$('strong37').click();assert.match(get('result37'),/100\.06%.*4\.07%.*101\.33%/);
assert.match(get('rate37'),/46\.41%.*253 bp.*314 bp/);
$('balanced37').click();assert.match(get('result37'),/-15\.91%/);
$('down37').click();assert.match(get('result37'),/-37\.06%/);
$('base37').click();assert.match(get('result37'),/-26\.42%/);
for(let i=0;i<20;i++){
 $('world37').value=i;$('world37').onchange();
 assert.equal($('caution37').hidden,i!==19);
 assert.equal($('share37').children.length,7);
 assert.doesNotMatch(get('effects37'),/undefined|NaN|Infinity/);
}
for(let i=0;i<52;i++){
 $('case37').value=i;$('case37').onchange();
 assert.doesNotMatch(get('model37'),/undefined|NaN|Infinity/);
}
$('absorb37').click();assert.match(get('calc37'),/0\.00%.*-3\.29%/);
$('agent37').click();assert.match(get('calc37'),/85,831.*0\.76%.*0\.21%/);
$('tools37').click();assert.match(get('calc37'),/Network premium0\.00%/);
$('risk37').click();assert.equal(get('spreadOut37'),'368 bp');
$('all37').click();assert.match(get('conclusion37'),/every anniversary/);
$('reset37').click();assert.equal(get('spreadOut37'),'0 bp');
for(const k of ['sale','bid','retail','fund','entry','keep','portable','spread']){
 for(const m of ['max','min']){
  const slider=$(k+'37');slider.value=slider[m];slider.oninput();
  assert.doesNotMatch(get('lab37'),/undefined|NaN|Infinity/);
 }
 $('reset37').click();
}
if(!live){
 const bad=page();
 await startDemand37(bad.document,bad,null,null,offline,{});
 assert.equal(bad.document.getElementById('health').textContent,'Proof unavailable');
 assert.equal(bad.document.getElementById('error').hidden,false);
 bad.close();
}
console.log(get('health'),'and 20 scenarios, all decisions, slider bounds and evidence checks passed.');
win.close();
