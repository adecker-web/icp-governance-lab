import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {webcrypto} from 'node:crypto';
import {startLearn45} from '../ui/learn45.mjs';
import {archive,labels,methods} from '../learn45/review.mjs';

const {frozen:f,result:r}=archive;
const url='https://example.org/?learn45';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
for(const name of ['learn45','trial','proof44','formal43'])assert.ok(d.querySelector('a[href="/?'+name+'"]'));
await startLearn45(d,w);
assert.equal(text('health'),'96 histories replayed');
assert.equal($('body45').hidden,false);
assert.equal($('case45').options.length,96);
assert.equal($('case45').value,'L8-43');
assert.match(text('note45'),/fixed at step 5/);
assert.equal(d.querySelectorAll('.wrong45').length,3);
$('slip45').click();
assert.match(text('note45'),/New error at step 8/);
assert.equal($('case45').value,'L8-30');
assert.match(text('note45'),/ID 6/);
$('round45').children[1].click();
assert.match(text('note45'),/matched 8 of 8/);
assert.equal(d.querySelectorAll('.wrong45').length,0);
for(const [i,h] of f.histories.entries()){
 $('case45').value=h.id;
 $('case45').onchange();
 const line=r.audits[i<48?0:1].links[h.id];
 assert.ok($('lean45').href.endsWith('Held'+h.tickets.length+'.lean#L'+line));
 for(const arm of Object.keys(methods)){
  $('arm45').value=arm;
  $('arm45').onchange();
  for(const [index,btn] of [...$('round45').children].entries()){
   btn.click();
   assert.equal(btn.getAttribute('aria-pressed'),'true');
   assert.equal($('rows45').rows.length,h.tickets.length);
   for(const [j,row] of [...$('rows45').rows].entries()){
    const y=r.answers[i][j];
    assert.equal(row.cells[3].textContent,labels[y]);
    for(const [col,stage] of [[1,0],[2,index+1]]){
     const a=f.predictions[stage][arm][i][j];
     assert.equal(row.cells[col].textContent,(a===y?'':'× ')+labels[a]);
    }
   }
  }
 }
}
assert.equal($('lesson45').options.length,10);
for(const opt of $('lesson45').options){
 $('lesson45').value=opt.value;
 $('lesson45').onchange();
 assert.match(text('change45'),/Lean verified/);
 const [name,line]=$('training45').href.split('/').at(-1).split('#L');
 const proof=read('learn45/'+name,'utf8').split('\n')[Number(line)-1];
 assert.ok(proof.includes(opt.textContent.split(' · ')[1].replace('-','_')));
}
$('fix45').click();
assert.equal($('case45').value,'L8-43');
w.close();
const bad=page();
await startLearn45(bad.document,bad,null,null,async()=>{throw Error('Inconsistent evidence')});
assert.equal(bad.document.getElementById('body45').hidden,true);
assert.equal(bad.document.getElementById('error').hidden,false);
bad.close();
if(process.argv.includes('--bundle')){
 const site='deploy/dashboard/site/';
 const browser=new JSDOM(read(site+'index.html','utf8'),{url,runScripts:'outside-only'}).window;
 Object.defineProperty(browser,'crypto',{value:webcrypto});
 Object.assign(browser,{TextEncoder,TextDecoder,fetch,Response,Request,Headers,structuredClone});
 browser.eval(read(site+'app.js','utf8'));
 const el=id=>browser.document.getElementById(id);
 for(let n=0;n<240&&el('health')?.textContent==='Checking evidence';n++)await new Promise(r=>setTimeout(r,25));
 assert.equal(el('health').textContent,'96 histories replayed');
 el('slip45').click();
 assert.equal(el('arm45').value,'recursive');
 assert.match(el('note45').textContent,/New error at step 8/);
 assert.ok(el('lean45').href.endsWith('Held8.lean#L122'));
 browser.close();
 console.log('Production bundle passed');
}
console.log('Tested all 96 histories across three models and three training rounds, 10 corrections and missing evidence');
