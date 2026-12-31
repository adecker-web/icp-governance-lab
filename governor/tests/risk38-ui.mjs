import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import {startRisk38} from '../ui/risk38.mjs';
const html=read('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url:'https://example.org/?risk38'}).window;
const win=page(),doc=win.document,$=id=>doc.getElementById(id),get=id=>$(id).textContent;
const offline=async()=>{throw Error('Offline')};
assert.ok(doc.querySelector('a[href="/?risk38"]'));
const live=process.argv.includes('--live');
await startRisk38(doc,win,null,null,live?undefined:offline);
assert.equal(get('health'),live?'52 decisions verified':'Archived replay verified');
assert.match(get('last'),/20 risk tests matched/);
assert.match(get('intro38'),/one controller/);
assert.match(get('metrics38'),/2,560.*19,374.*44/);
assert.match(get('votes38'),/87\.53%.*78\.81%/);
assert.match(get('read38'),/4\.31%.*505,329.*537,730/);
assert.match(get('issuance38'),/4,633,934.*5,761,848.*6,879,170/);
assert.equal($('case38').options.length,52);
assert.equal($('world38').options.length,20);
assert.match(get('guard38'),/reserves/);
$('sales38').click();assert.match(get('guard38'),/revenue/);
$('buyer38').click();assert.match(get('answer38'),/Correct/);
$('next38').click();assert.match(get('answer38'),/Error/);
$('common38').click();assert.match(get('decision38'),/Panel test fails/);
$('four38').click();assert.match(get('decision38'),/3 owners.*2 can/);
assert.match(get('joint38'),/5,771 of 6,048/);
$('seven38').click();assert.match(get('decision38'),/5 owners.*3 can/);
assert.match(get('joint38'),/13,266 of 13,266/);
$('ssgi38').click();assert.match(get('joint38'),/No joint/);
for(let i=0;i<20;i++){
 $('world38').value=i;$('world38').onchange();
 assert.equal($('map38').children.length,6);
 assert.equal($('cuts38').children.length,6);
 assert.doesNotMatch(get('panel38'),/undefined|NaN|Infinity/);
}
for(let i=0;i<52;i++){
 $('case38').value=i;$('case38').onchange();
 assert.doesNotMatch(get('model38'),/undefined|NaN|Infinity/);
}
$('none38').click();assert.match(get('calc38'),/41\.45%.*-26\.42%.*368 bp/);
$('reference38').click();assert.match(get('calc38'),/-0\.21%.*274 bp/);
$('joined38').click();assert.match(get('result38'),/\+0\.31%/);
$('strong38').click();assert.match(get('calc38'),/4\.07%.*253 bp/);
$('noPrice38').click();assert.match(get('calc38'),/-14\.62%|-14\.63%/);
for(const v of [0,1,2]){
 $('agents38').value=v;$('agents38').onchange();
 for(const k of ['bid','rate'])for(const m of ['max','min']){
   const slider=$(k+'38');slider.value=slider[m];slider.oninput();
   assert.doesNotMatch(get('range38'),/undefined|NaN|Infinity/);
 }
}
if(!live){
 const bad=page();
 await startRisk38(bad.document,bad,null,null,offline,{});
 assert.equal(bad.document.getElementById('health').textContent,'Proof unavailable');
 assert.equal(bad.document.getElementById('error').hidden,false);
 bad.close();
}
console.log(get('health'),'and 20 risk designs, all decisions, evidence, custom inputs and fail-closed displays passed.');
win.close();
