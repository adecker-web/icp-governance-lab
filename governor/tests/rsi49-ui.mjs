import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startRSI49} from '../ui/rsi49.mjs';

const url='https://example.org/?rsi49';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=x=>d.getElementById(x),value=x=>$(x).textContent;
 const select=(id,v)=>{$(id).value=String(v);$(id).onchange()};
 assert.equal(value('health'),'1,536 test cases replayed');
 assert.equal($('body49').hidden,false);
 assert.equal($('stages49').children.length,7);
 assert.equal($('subset49').children.length,8);
 assert.equal($('subset49').firstElementChild.children[3].textContent,'81');
 assert.match(d.querySelector('.breakdown49').textContent,/84.8%/);
 for(const [i,btn] of [...$('stages49').children].entries()){
  btn.click();
  assert.equal(btn.getAttribute('aria-pressed'),'true');
  assert.equal(d.querySelectorAll('#stages49 [aria-pressed=true]').length,1);
  if([3,5,6].includes(i))assert.match(value('why49'),/Rolled back/);
  if([1,2,4].includes(i))assert.match(value('why49'),/Accepted/);
 }
 const titles=()=>Array.from(d.querySelectorAll('#paths49 strong'),x=>x.textContent);
 $('gained49').click();
 assert.deepEqual(titles(),['Blocked after budget','Blocked within budget']);
 $('lost49').click();
 assert.deepEqual(titles(),['Blocked within budget','Blocked after budget']);
 $('owners49').click();
 assert.match(value('facts49'),/Ownership/);
 $('valid49').click();
 assert.equal($('flip49').children.length,17);
 for(let i=0;i<17;i++){
  select('flip49',i);
  assert.deepEqual(titles(),['All eight checks passed','All eight checks passed']);
  assert.equal(d.querySelectorAll('#paths49 li').length,16);
  assert.equal(d.querySelector('#paths49 small').textContent,(i===0?'16':'17')+' reports');
 }
 for(const v of [0,-1,2.5,1537,1,1536]){
  $('case49').value=String(v);$('open49').click();
  assert.equal($('bad49').hidden,v===1||v===1536);
 }
 for(const [v,score] of [[0,'544'],[1,'525'],[-1,'1,069']]){
  select('sample49',v);
  assert.equal($('rank49').children.length,11);
  assert.equal(d.querySelector('.focus49 td').textContent,score);
 }
 assert.equal(d.querySelector('#rank49 th').textContent,'Without older replays');
 for(const p of ['README.md','Review49.lean','PROTOCOL.md','Receipts49.lean'])
  assert.ok(d.querySelector('a[href$="/rsi49/'+p+'"]'));
 w.close();
}

const w=page();
for(const p of ['trial','robust48','rsi49'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startRSI49(w.document,w);
test(w);
const bad=page();
await startRSI49(bad.document,bad,null,null,async()=>{throw Error('Missing archive')});
assert.equal(bad.document.getElementById('body49').hidden,true);
assert.equal(bad.document.getElementById('error').hidden,false);
bad.close();

if(process.argv.includes('--bundle')){
 const site='deploy/dashboard/site/';
 const browser=new JSDOM(read(site+'index.html','utf8'),{url,runScripts:'outside-only'}).window;
 Object.defineProperty(browser,'crypto',{value:webcrypto});
 Object.assign(browser,{TextEncoder,TextDecoder,fetch,Response,Request,Headers,structuredClone});
 browser.eval(read(site+'app.js','utf8'));
 for(let i=0;i<300&&browser.document.getElementById('health')?.textContent==='Checking evidence';i++)
  await new Promise(done=>setTimeout(done,30));
 test(browser);
 console.log('Production bundle passed');
}
console.log('Checked all rounds, early losses and gains, report controls, distributions and refusal on corruption');
