import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startSemantics54} from '../ui/semantics54.mjs';
import {cases,expressions} from '../semantics54/cases.mjs';
import {actions,checked,compile,decide} from '../semantics54/logic.mjs';
import readings from '../semantics54/readings.json' with {type:'json'};
const url='https://example.org/?semantics54';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
function test(w){
 const d=w.document,$=id=>d.getElementById(id),val=id=>$(id).textContent;
 const change=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
 const calls=()=>[...$('answers54').querySelectorAll('.tag51')].map(el=>el.textContent);
 assert.equal(val('health'),'Study data checked');
 assert.equal($('body54').hidden,false);
 assert.match(val('body54'),/88\.9%/);assert.match(val('body54'),/58\.4%/);
 assert.match(val('text54'),/totals at most/);
 assert.deepEqual(calls(),['Hold','Proceed','Defer','Defer']);
 $('claim54').children[1].click();
 assert.deepEqual(calls(),['Proceed','Proceed','Defer','Proceed']);
 $('contrast54').click();
 assert.match(val('text54'),/totals at least/);
 $('contrast54').click();
 assert.match(val('text54'),/totals at most/);
 for(const [i,split] of ['primary','transfer'].entries()){
  change('set54',i);
  const bank=expressions(split),items=Array.from(cases(split,readings.seed));
  assert.equal($('phrase54').options.length,bank.length);
  const misses=new Set();
  for(let k=0;k<[12,21][i];k++){
   $('miss54').click();misses.add(val('text54'));
  }
  assert.equal(misses.size,[12,21][i]);
  for(let j=0;j<bank.length;j++){
   change('phrase54',j);
   for(let form=0;form<8;form++){
    const k=j*8+form,amount=[99,100,101,null][(j+form)%4],flag=[true,false,null][k%3];
    const {text,mandate}=items[k*4],model=compile(text,s=>readings.calls[s]?.[4]);
    const trusted=k%7!==1?mandate:null;
    $('audit54').selectedIndex=k%3;$('trust54').checked=Boolean(trusted);
    $('form54').selectedIndex=form;
    $('claim54').children[(j+form)%4].click();
    assert.equal(val('text54'),text);
    assert.deepEqual(calls(),[decide(mandate,amount,100,flag),decide(model,amount,100,flag),
     checked(model,trusted,amount,100,flag,true),checked(model,trusted,amount,100,flag)].map(n=>actions[n]));
   }
  }
 }
 for(let j=0;j<5;j++){
  change('split54',j);
  assert.equal($('table54').querySelectorAll('tbody tr').length,8);
  assert.ok(val('table54').includes(['1,532','2,872','7,329','684','1,296'][j]));
 }
 for(const i of [0,1]){
  change('rows54',i);
  const laws=new Set(),n=i===0?6:36;
  for(let j=0;j<n;j++){
   $('reset54').click();
   assert.equal($('track54').children.length,n);
   for(let k=0;k<j%3;k++)$('true54').click();
   $('lie54').click();assert.equal($('lie54').disabled,true);
   $('finish54').click();
   assert.match(val('last54'),/matches/);
   assert.ok($('history54').children.length<=(i?11:6));
   assert.equal($('track54').querySelectorAll('.in54').length,1);
   assert.equal($('true54').disabled,true);laws.add(val('ask54'));
  }
  assert.equal(laws.size,n);
 }
 assert.doesNotMatch(val('body54'),/NaN|undefined/);
 for(const name of ['README.md','PROTOCOL.md','Meaning54.lean','receipt.json'])
  assert.ok(d.querySelector('a[href$="/semantics54/'+name+'"]'));
 w.close();
}
const w=page();
for(const p of ['trial','gen51','reasoning52','discovery53','semantics54'])assert.ok(w.document.querySelector('a[href="/?'+p+'"]'));
await startSemantics54(w.document,w);test(w);
const bad=page();
await startSemantics54(bad.document,bad,null,null,async()=>{throw Error('Bad archive')});
assert.equal(bad.document.getElementById('body54').hidden,true);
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
console.log('Replayed 108 expressions in all eight forms, five decision sets and 42 hidden rules.');
