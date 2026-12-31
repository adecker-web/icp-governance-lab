import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startDiscovery53} from '../ui/discovery53.mjs';
import {instructions} from '../discovery53/cases.mjs';
import {actions,ruleNames} from '../discovery53/rules.mjs';
import routes from '../discovery53/routes.json' with {type:'json'};
const url='https://example.org/?discovery53';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=id=>d.getElementById(id),val=id=>$(id).textContent;
 assert.equal(val('health'),'Study data checked');
 assert.equal($('body53').hidden,false);
 assert.equal($('table53').querySelectorAll('tbody tr').length,7);
 assert.match(val('body53'),/87\.6%/);
 assert.match(val('table53'),/16,402/);
 assert.equal($('reports53').children.length,8);
 for(const i of [2,0,1,2]){
  const button=$('modes53').children[i];
  button.click();
  assert.equal(button.getAttribute('aria-pressed'),'true');
  assert.equal($('reports53').querySelectorAll('.bad53').length,i);
  const verdicts=[...$('answers53').querySelectorAll('.tag51')].map(k=>k.textContent);
  assert.deepEqual(verdicts,i===2?['Proceed','Hold','Defer']:['Hold','Hold','Hold']);
  assert.equal($('answers53').children[0].querySelector('strong').textContent,(i===2?'84,000':'66,000')+' calculated');
 }
 assert.equal($('prompt53').options.length,36);
 const misses=new Set();
 for(let j=0;j<12;j++){
  $('next53').click();misses.add(val('quote53'));
 }
 assert.equal(misses.size,12);
 const decision=(t,v)=>v===''?2:[v===100,v<=100,v>=100][t]?0:1;
 for(const [i,[prompt,t]] of instructions.entries()){
  $('prompt53').value=String(i);$('prompt53').onchange();
  assert.equal(val('quote53'),prompt);
  assert.ok(val('meaning53').includes(ruleNames[t]));
  const b=routes.results[prompt][1];
  for(const q of [99,100,101,''])for(const trusted of [true,false]){
   $('claim53').value=String(q);$('claim53').onchange();
   $('trust53').checked=trusted;$('trust53').onchange();
   assert.deepEqual([...$('calls53').querySelectorAll('.tag51')].map(k=>k.textContent),
    [decision(t,q),decision(b,q),trusted&&b===t?decision(t,q):2].map(n=>actions[n]));
  }
 }
 assert.doesNotMatch(val('body53'),/NaN|undefined/);
 for(const file of ['README.md','PROTOCOL.md','receipt.json','Reports53.lean'])
  assert.ok(d.querySelector('a[href$="/discovery53/'+file+'"]'));
 w.close();
}
const w=page();
for(const p of ['trial','gen51','reasoning52','discovery53'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startDiscovery53(w.document,w);
test(w);
const bad=page();
await startDiscovery53(bad.document,bad,null,null,async()=>{throw Error('No checkpoint')});
assert.equal(bad.document.getElementById('body53').hidden,true);
assert.equal(bad.document.getElementById('error').hidden,false);
bad.close();
if(process.argv.includes('--bundle')){
 const site='deploy/dashboard/site/';
 const browser=new JSDOM(read(site+'index.html','utf8'),{url,runScripts:'outside-only'}).window;
 Object.defineProperty(browser,'crypto',{value:webcrypto});
 Object.assign(browser,{TextEncoder,TextDecoder,fetch,Response,Request,Headers,structuredClone});
 browser.eval(read(site+'app.js','utf8'));
 for(let i=0;i<200&&browser.document.getElementById('health')?.textContent==='Checking evidence';i++)
  await new Promise(done=>setTimeout(done,20));
 test(browser);
 console.log('Production bundle passed');
}
console.log('Three fault scenarios and 288 instruction, amount and evidence combinations passed.');
