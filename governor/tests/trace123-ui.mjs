import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startTrace123} from '../ui/trace123.mjs';
import {verify} from '../trace123/api.mjs';
import {sources} from '../trace123/run.mjs';
import saved from '../trace123/opening.json' with {type:'json'};
import data from '../trace123/results.json' with {type:'json'};
const {observations:o}=sources;
const meta=await verify(saved);
const client={meta,receipt:saved,scores:async()=>data.summary,reviews:async k=>[data.files,data.installs,data.cases][k]};
const ok={saved,verify:async()=>meta,live:async()=>client,snapshot:async i=>o.machines[i]};
const fail=async()=>{throw Error('Offline')};
async function open(change={},id=''){
 const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?trace123='+id}).window;
 const d=win.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
 await startTrace123(d,win,null,null,{...ok,...change});
 const choose=(id,v)=>{const el=$(id);el.value=String(v);el.onchange()};
 return {text,choose,$};
}
const {text,choose,$}=await open();
assert.equal(text('health'),'Lab certificate verified');
assert.match(text('pair123'),/1,574,928 bytes/);assert.match(text('record123'),/Digest differs/);
assert.match(text('context123'),/Motion adopted/);
for(const id of [137920,137919]){
 $('see'+id).click();assert.equal($('file123').value,String(id));
}
let tests=0;
for(const option of $('filter123').options){
 choose('filter123',option.value);assert($('file123').options.length);
 for(const f of $('file123').options){
  choose('file123',f.value);
  const i=sources.filings.findIndex(r=>String(r.id)===f.value);
  assert(text('record123').includes('#'+f.value));
  assert(text('hash123').includes(sources.filings[i].hash));tests++;
 }
}
for(const el of $('case123').options){
 choose('case123',el.value);
 assert(text('context123').includes(sources.history.cases[el.value].title));
}
for(const [i,button] of [...$('matrix123').querySelectorAll('button')].entries()){
 await button.onclick();assert(text('target123').includes(o.machines[i].id));
 assert.match(text('target123'),/Snapshot verified/);
}
assert.match((await open({},138998)).text('record123'),/Explicitly skipped/);
assert.match((await open({snapshot:fail})).text('target123'),/verification failed/);
assert.equal((await open({verify:fail})).text('health'),'Verification failed');
for(const live of [fail,async()=>({...client,scores:async()=>[]}),async()=>({...client,reviews:async()=>[]}),
 async()=>({...client,meta:{id:'unknown'}}),async()=>({...client,receipt:{wire:'different'}})]){
 assert.equal((await open({live})).text('health'),'Live verification unavailable');
}
console.log(tests,'software views, 26 context cases, 50 module cells and 7 missing or inconsistent responses checked.');
