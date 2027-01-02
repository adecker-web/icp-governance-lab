import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startWatch125,describe,feed} from '../ui/watch125.mjs';
import {verify} from '../watch125/api.mjs';
import saved from '../watch125/opening.json' with {type:'json'};
import data from '../watch125/results.json' with {type:'json'};
import first from '../watch125/first.json' with {type:'json'};
const meta=await verify(saved);
const client={meta,receipt:saved,scores:async()=>data.summary,reviews:async k=>[data.files,data.tests,data.paths,data.extra][k]};
const ok={saved,verify:async()=>meta,live:async()=>client,latest:async()=>first.data};
const fail=async()=>{throw Error('Offline')};
async function open(change={},id=''){
 const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?watch125='+id}).window;
 const d=win.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
 for(const slug of ['watch125','rebuild124','trace123','blind122','reason121','ensemble120'])
  assert(d.querySelector('.history124 a[href="/?'+slug+'"]'));
 assert(d.querySelector('.history124 a[href$="CHANGELOG.md"]'));
 await startWatch125(d,win,null,null,{...ok,...change});
 const choose=(id,v)=>{const el=$(id);el.value=String(v);el.onchange()};
 return {text,choose,$};
}
const {text,choose,$}=await open();
assert.equal(text('health'),'Lab certificate verified');
assert.match(text('scan125'),/No proposals open at this scan/);
assert.match(text('claims125'),/load_canister_snapshot/);
assert.equal($('scores125').children.length,7);
for(const [id,,v,,build] of data.files){
 choose('case125',id);
 const lines=$('bytes125').querySelectorAll('code');
 assert.equal(lines[1].textContent,lines[2].textContent);
 assert.equal(v,1);
 for(const w of [0,900,1800,3600,7200]){
  choose('window125',w);
  const n=w?Math.min(3600,Math.max(0,w-build-600)):3600;
  assert.equal(text('slots125'),n.toLocaleString('en-US')+' of 3,600 starts fit');
 }
}
for(const mode of ['0-scalar','0-simd','1-scalar','1-simd']){
 choose('mode125',mode);assert.equal($('cost125').children.length,2);
}
assert.match(text('cost125'),/667,613/);
assert.equal((await open({live:fail})).text('health'),'Live verification unavailable');
assert.equal((await open({live:async()=>({...client,scores:async()=>[]})})).text('health'),'Live verification unavailable');
assert.equal((await open({verify:fail})).text('health'),'Verification failed');
assert.equal((await open({latest:fail})).text('scan125'),'Latest scan unavailable');
assert.equal((await open({},137686)).$('case125').value,'137686');
const base=first.data,now=base.prepared;
for(const patch of [{phase:124},{scan:null},{run:'javascript:'},{scan:{...base.scan,open:1}},{prepared:now+60001}]){
 assert.throws(()=>describe({...base,...patch},now));
}
const sample={...base,scan:{...base.scan,open:1,rows:[{id:123,state:'selected'}]}};
assert.match(describe(sample,now).title,/1 open · 1 selected/);
assert.match(describe(sample,now+7300000).details,/two hours old/);
assert.match(describe(sample,now).message,/unconfirmed/);
assert.match(describe({...sample,stage:'receipt'},now).message,/Follow-up published/);
assert(readFileSync('ui/_headers','utf8').includes(' '+feed+' '));
console.log('All eight builds, 40 timing views, four training comparisons and unavailable or invalid feeds passed');
