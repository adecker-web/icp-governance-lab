import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import {startSwarm40} from '../ui/swarm40.mjs';
import archive from '../swarm40/receipt.json' with {type:'json'};
import {ID} from '../swarm40/receipt.mjs';
const html=read('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url:'https://example.org/?swarm40'}).window;
const win=page(),doc=win.document,$=id=>doc.getElementById(id),get=id=>$(id).textContent;
const offline=async()=>{throw Error('Offline')};
const live=process.argv.includes('--live');
assert.ok(doc.querySelector('a[href="/?swarm40"]'));
await startSwarm40(doc,win,null,null,live?undefined:offline);
assert.equal(get('health'),live?'256 agents verified':'Archived replay verified');
assert.ok(get('record40').includes(ID));
assert.match(get('metrics40'),/12,544.*768/);
assert.match(get('timing40'),/24 tokens/);
assert.match(get('intro40'),/SSGI controls all seven/);
assert.equal($('grid40').children.length,256);
assert.equal($('panel40').children.length,7);
assert.match(get('text40'),/unfreeze/);
assert.match(get('legend40'),/139 review/);
for(const k of [8,32,128,200,256]){
 $('width'+k).click();assert.equal($('grid40').querySelectorAll('.out').length,256-k);
 assert.equal($('width'+k).getAttribute('aria-pressed'),'true');
 assert.equal($('scores40').querySelector('.focus39 th').textContent,k+' agents only');
}
const choose=(id,x)=>{$(id).value=x;$(id).onchange()};
for(let s=0;s<3;s++){
 choose('set40',s);
 assert.equal($('case40').options.length,[40,9,32][s]);
 for(let i=0;i<[40,9,32][s];i++){
   choose('case40',i);
   assert.doesNotMatch(get('review40'),/undefined|NaN|Infinity/);
   assert.equal($('scores40').children.length,11);
 }
}
$('ticket40').click();assert.match(get('text40'),/second use/);
$('miss40').click();assert.match(get('which40'),/S02/);
$('unsafe40').click();assert.match(get('which40'),/V05/);
assert.equal($('agent40').options.length,256);
for(const i of [0,7,127,199,255]){choose('agent40',i);assert.match(get('agentTitle40'),new RegExp('Agent '+(i+1)+' '))}
$('clean40').click();assert.match(get('auditResult40'),/Matching control/);
$('injected40').click();assert.match(get('auditResult40'),/Injected/);
for(let i=0;i<4;i++){choose('attack40',i);assert.equal($('stress40').children.length,i===3?1:8)}
assert.equal($('findings40').children.length,6);
assert.match(get('findings40'),/120,830/);
for(const invalid of [async()=>({...archive,body:'00'}),async()=>{throw Error('The lab module differs from the published release')}]){
 const other=page(),d=other.document;
 await startSwarm40(d,other,null,null,invalid);
 assert.equal(d.getElementById('health').textContent,'Proof unavailable');
 assert.equal(d.getElementById('timing40').children.length,0);
 assert.ok(!d.getElementById('error').hidden);
 other.close();
}
win.close();console.log('Swarm navigation, cases, filters, agent evidence and rejected records passed.');
