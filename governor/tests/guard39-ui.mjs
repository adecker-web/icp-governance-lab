import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import {startGuard39} from '../ui/guard39.mjs';
import archive from '../guard39/receipt.json' with {type:'json'};
const html=read('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url:'https://example.org/?guard39'}).window;
const win=page(),doc=win.document,$=id=>doc.getElementById(id),get=id=>$(id).textContent;
const offline=async()=>{throw Error('Offline')};
const live=process.argv.includes('--live');
const noSubmit=async()=>{throw Error('Unexpected submission')};
assert.ok(doc.querySelector('a[href="/?guard39"]'));
await startGuard39(doc,win,null,null,live?undefined:offline,archive,noSubmit);
assert.equal(get('health'),live?'301 ballots verified':'Archived replay verified');
assert.match(get('record39'),/2rbbq-baaaa-aaaeo-qaala-cai/);
assert.match(get('metrics39'),/1 of 7.*301.*78,732.*34/);
assert.match(get('intro39'),/SSGI runs all seven seats/);
assert.equal($('tally39').children.length,7);
assert.equal($('case39').options.length,43);
assert.match(get('text39'),/Write off/);
assert.match(get('verdict39'),/4 of 7.*Hold/);
$('absent39').click();assert.match(get('text39'),/favorable/);
$('miss39').click();assert.match(get('text39'),/second use/);assert.match(get('verdict39'),/0 of 7/);
$('r4239').click();assert.match(get('text39'),/nICP/);
for(let i=0;i<43;i++){
 $('case39').value=i;$('case39').onchange();
 assert.doesNotMatch(get('language39'),/undefined|NaN|Infinity/);
}
assert.equal($('scenario39').options.length,36);
assert.match(get('stop39'),/Wrong funding source/);
$('current39').click();assert.match(get('stop39'),/Panel independence/);
$('cap39').click();assert.match(get('accounts39'),/100,000/);
$('two39').click();assert.match(get('stop39'),/Test passes.*5 approvals/);
$('three39').click();assert.match(get('stop39'),/No quorum/);
$('all39').click();
for(let i=0;i<36;i++){
 $('scenario39').value=i;$('scenario39').onchange();
 assert.match(get('stop39'),i<9?/Test passes/:/Stopped/);
 assert.doesNotMatch(get('limits39'),/undefined|NaN|Infinity/);
}
assert.equal($('copy39').options.length,8);
assert.match(get('finding39'),/Restored and frozen.*nICP backing/);
assert.ok($('send39').disabled);
for(let k=0;k<8;k++){
 $('copy39').value=k;$('copy39').onchange();
 if(k===7)assert.match(get('finding39'),/matches/);
 for(let j=0;j<10;j++){
   $('field39').value=j;$('field39').onchange();
   assert.equal($('send39').disabled,!live||!get('finding39').includes('requires'));
 }
}
if(!live){
 $('copy39').value=0;$('copy39').onchange();$('preview39').click();
 assert.match(get('finding39'),/Preview only/);assert.ok($('send39').disabled);
 const bad=page();
 await startGuard39(bad.document,bad,null,null,async()=>({...archive,body:'00'}),archive,noSubmit);
 assert.equal(bad.document.getElementById('health').textContent,'Proof unavailable');
 assert.ok(bad.document.getElementById('send39').disabled);
 assert.ok(bad.document.getElementById('copiesCSV39').disabled);
}
console.log(get('health'),'· all prompts, scenarios, disputed fields and controls passed');
