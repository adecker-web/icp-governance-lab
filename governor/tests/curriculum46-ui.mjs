import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {archive,keys} from '../curriculum46/review.mjs';
import {startCurriculum46} from '../ui/curriculum46.mjs';

const url='https://example.org/?curriculum46',html=read('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),get=id=>$(id).textContent;
const {course:c,result:r}=archive;
for(const name of ['learn45','trial','curriculum46'])assert.ok(d.querySelector('a[href="/?'+name+'"]'));
await startCurriculum46(d,w);
assert.equal(get('health'),'72 lessons replayed');
assert.equal($('body46').hidden,false);
assert.equal($('case46').options.length,128);
assert.equal(get('number46'),'5 / 24');
assert.match(get('why46'),/One provider has 3/);
$('next46').click();
assert.equal(get('left46'),'273');
assert.match(get('pick46'),/question 5/);
$('miss46').click();
assert.equal(get('number46'),'10 / 24');
const lines=read('curriculum46/Training.lean','utf8').split('\n');
for(const arm of keys){
 $('arm46').value=arm;$('arm46').onchange();
 for(const row of c.lessons){
  const q=row.questions[arm];
  $('step46').value=String(row.step);$('step46').oninput();
  assert.equal(get('left46'),q.after.toLocaleString('en-US'));
  assert.equal(get('truth46'),q.label?'Pass':'Hold');
  assert.equal($('guess46').classList.contains('wrong46'),q.label!==q.guess);
  const dest=$('lessonproof46').href.split('#L').at(-1);
  assert.ok(lines[+dest-1].startsWith('theorem ok'+arm[0].toUpperCase()+String(row.step).padStart(2,'0')));
 }
}
assert.equal($('next46').disabled,true);
for(const a of r.answers){
 $('case46').value=a.id;$('case46').onchange();
 assert.equal(get('answer46'),a.panel&&!a.trace.some(Boolean)?'Release allowed':'Release held');
 assert.equal($('tickets46').children.length,a.trace.length);
 assert.ok($('caseproof46').href.endsWith('Test'+a.group+'.lean#L'+a.line));
 assert.equal($('reset46').disabled,true);
}
$('owner46').click();assert.match(get('cause46'),/One owner controls 3/);
assert.match(get('mode46'),/Edited/);
$('reset46').click();assert.equal(get('answer46'),'Release allowed');
for(const flag of ['evidence46','check46']){
 $(flag).click();assert.equal(get('answer46'),'Release held');
 $(flag).click();assert.equal(get('answer46'),'Release allowed');
}
for(const j of [0,1,2,3]){
 for(let i=0;i<7;i++){
  const el=$('seat46-'+i+'-'+j);
  if(j===3)el.checked=false;else el.value='0';
  el.onchange();
 }
 assert.equal(get('answer46'),'Release held');
 $('reset46').click();
}
$('bill46').click();assert.match(get('batch46'),/Payment 11.*Over budget/);
for(let i=0;i<5;i++){
 $('stage46').selectedIndex=i;$('stage46').onchange();
 assert.equal($('compare46').rows.length,3);
 for(const [k,arm] of keys.entries()){
  const n=r.scores.stages[i][arm].panel.right;
  assert.equal($('compare46').rows[k].cells[1].textContent,n+' / 128');
 }
}
w.close();
const bad=page();
await startCurriculum46(bad.document,bad,null,null,async()=>{throw Error('Mismatched record')});
assert.equal(bad.document.getElementById('body46').hidden,true);
assert.equal(bad.document.getElementById('error').hidden,false);
bad.close();
if(process.argv.includes('--bundle')){
 const site='deploy/dashboard/site/';
 const browser=new JSDOM(read(site+'index.html','utf8'),{url,runScripts:'outside-only'}).window;
 Object.defineProperty(browser,'crypto',{value:webcrypto});
 Object.assign(browser,{TextEncoder,TextDecoder,fetch,Response,Request,Headers,structuredClone});
 browser.eval(read(site+'app.js','utf8'));
 const el=id=>browser.document.getElementById(id);
 for(let n=0;n<300&&el('health')?.textContent==='Checking evidence';n++)await new Promise(r=>setTimeout(r,30));
 assert.equal(el('health').textContent,'72 lessons replayed');
 el('owner46').click();assert.equal(el('answer46').textContent,'Release held');
 el('reset46').click();assert.equal(el('answer46').textContent,'Release allowed');
 el('bill46').click();assert.match(el('batch46').textContent,/Over budget/);
 browser.close();
 console.log('Production bundle passed');
}
console.log('Tested every generated question, all 128 panels, edits, proof links, five checkpoints and missing evidence');
