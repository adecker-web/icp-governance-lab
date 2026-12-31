import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {webcrypto} from 'node:crypto';
import {startProof44} from '../ui/proof44.mjs';
import {review,masks,title} from '../proof44/review.mjs';

const url='https://example.org/?proof44';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),get=id=>$(id).textContent;
assert.ok(d.querySelector('a[href="/?proof44"]'));
assert.ok(d.querySelector('a[href="/?formal43"]'));
assert.ok(d.querySelector('a[href="/?trial"]'));
await startProof44(d,w);
assert.equal(get('health'),'35 rules checked');
assert.equal($('body44').hidden,false);
assert.equal($('pair44').options.length,35);
assert.equal($('pair44').value,'NC');
assert.match(get('outcome44'),/blocks a valid claim/);
assert.match(get('reason44'),/counts 2 units against 1 unit/);
assert.equal(d.querySelectorAll('#grid44 .first44').length,7);
assert.equal(d.querySelectorAll('#grid44 .repair44').length,5);
assert.match(get('score44'),/7 right.*5 repaired/);
assert.match(get('attempts44'),/17 proposals.*22/);
assert.ok(!get('example44').includes('1 units'));
const {rows,test}=await review();
const files=['Training','Evaluation'].map(f=>read('proof44/'+f+'.lean','utf8').split('\n'));
for(const [i,tile] of Array.from($('grid44').children).entries()){
 tile.click();
 assert.equal($('pair44').value,test.subset[i].pair);
 assert.equal(tile.getAttribute('aria-pressed'),'true');
 assert.equal(d.querySelectorAll('#grid44 [aria-pressed=true]').length,1);
}
let tries=0,positive=0;
for(const r of rows){
 $('pair44').value=r.pair;
 $('pair44').onchange();
 assert.equal($('pair44').selectedOptions[0].textContent,title(r.pair));
 assert.equal($('budget44').hidden,r.pair[1]!=='I');
 const fields=['ids44','sum44','limit44'].map($);
 const current=()=>fields.reduce((sum,f,i)=>sum+(f.checked?1<<i:0),0);
 assert.equal(current(),r.guided[0]);
 $('proved44').click();
 assert.equal(current(),r.mask);
 $('model44').click();
 assert.equal(current(),r.guided[0]);
 for(const m of masks(r.pair)){
  for(const [i,field] of fields.entries())if(field.checked!==Boolean(m&(1<<i)))field.click();
  assert.equal(current(),m);
  const ok=r.mask===m;
  assert.equal(get('status44').startsWith('Exact rule'),ok);
  assert.equal($('explanation44').classList.contains('invalid44'),!ok);
  const link=new URL($('lean44').href);
  assert.equal(link.hostname,'github.com');
  assert.ok(link.pathname.endsWith(r.test?'/Evaluation.lean':'/Training.lean'));
  const name=ok?'rule'+r.pair:'reject'+r.pair+'_'+m;
  const line=files[Number(r.test)][Number(link.hash.slice(2))-1];
  assert.ok(line.startsWith('theorem '+name+' '),name);
  assert.doesNotMatch(get('explanation44'),/undefined|NaN|\b1 units/);
  positive+=Number(ok);tries++;
 }
}
assert.equal(tries,168);assert.equal(positive,35);
for(const p of ['MI','NW','NC','CI','VN','MI']){
 $('miss44').click();assert.equal($('pair44').value,p);
}
w.close();
const invalid=page();
await startProof44(invalid.document,invalid,null,null,async()=>{throw Error('Untrusted archive')});
assert.equal(invalid.document.getElementById('body44').hidden,true);
assert.equal(invalid.document.getElementById('error').hidden,false);
invalid.close();
if(process.argv.includes('--bundle')){
 const site='deploy/dashboard/site/';
 const browser=new JSDOM(read(site+'index.html','utf8'),{url,runScripts:'outside-only'}).window;
 Object.defineProperty(browser,'crypto',{value:webcrypto});
 Object.assign(browser,{TextEncoder,TextDecoder,fetch,Response,Request,Headers,structuredClone});
 browser.eval(read(site+'app.js','utf8'));
 const el=id=>browser.document.getElementById(id);
 for(let n=0;n<100&&el('health')?.textContent==='Checking evidence';n++)await new Promise(r=>setTimeout(r,25));
 assert.equal(el('health').textContent,'35 rules checked');
 assert.equal(el('body44').hidden,false);
 assert.equal(el('pair44').value,'NC');
 el('proved44').click();
 assert.match(el('status44').textContent,/Exact rule/);
 assert.equal(el('sum44').checked,false);
 browser.close();
 console.log('Production dashboard passed');
}
console.log('Verified 168 interactive choices and Lean links, navigation and missing evidence');
