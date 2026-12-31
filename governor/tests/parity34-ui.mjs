import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import {startParity34} from '../ui/parity34.mjs';
const html=read('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url:'https://example.org/?parity34'}).window;
const win=page(),doc=win.document,$=id=>doc.getElementById(id),get=id=>$(id).textContent;
const offline=async()=>{throw Error('Offline')};
assert.ok(doc.querySelector('a[href="/?parity34"]'));
const live=process.argv.includes('--live');
await startParity34(doc,win,null,null,live?undefined:offline);
assert.equal(get('health'),live?'40 decisions verified':'Archived replay verified');
assert.match(get('summary34'),/2\.59.*1,569/);
assert.match(get('last'),/12 economic searches matched/);
assert.match(get('status34'),/83\.13/);
assert.equal(doc.querySelectorAll('#plot34 polyline').length,2);
assert.match(get('cohort34'),/could not keep/);
assert.match(get('years34'),/100\.005%/);
assert.match(get('answer34'),/clears/);
$('cent34').click();assert.match(get('answer34'),/short/);
$('base34').click();assert.match(get('calc34'),/96\.3030/);
$('extra34').click();assert.match(get('calc34'),/100\.0024%/);
$('max34').click();assert.match(get('calc34'),/102\.2722%/);
$('count34').value=59000;$('count34').oninput();assert.match(get('answer34'),/invalid/);
$('reset34').click();assert.match(get('answer34'),/clears/);
$('terminal34').click();assert.match(get('premium34'),/46\.90%/);assert.match(get('valueResult34'),/shortfall/);
$('allYears34').click();assert.match(get('premium34'),/98\.56%/);assert.match(get('valueResult34'),/every/);
$('flat34').click();assert.match(get('valueResult34'),/short/);
assert.equal($('question34').options.length,40);
assert.match(get('decision34'),/Wrapper collateral/);
$('route34').click();assert.match(get('decision34'),/excluded/);
$('next34').click();assert.match(get('decision34'),/missed/);
$('plan34').value=2;$('plan34').onchange();
assert.match(get('status34'),/94\.53M/);assert.match(get('cohort34'),/unfunded/);
for(let i=0;i<12;i++)for(let j=0;j<6;j++){
 $('world34').value=i;$('plan34').value=j;$('plan34').onchange();
 assert.doesNotMatch(get('out34'),/undefined|NaN|Infinity/);
 if(i===1||i===11)assert.ok($('out34').hidden);
}
if(!live){
 const bad=page();
 await startParity34(bad.document,bad,null,null,offline,{});
 assert.equal(bad.document.getElementById('health').textContent,'Proof unavailable');
 assert.equal(bad.document.getElementById('error').hidden,false);
 bad.close();
}
console.log(get('health'),'and all 72 menu combinations, controls and warnings passed.');
win.close();
