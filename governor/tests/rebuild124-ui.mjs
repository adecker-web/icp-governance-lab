import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startRebuild124} from '../ui/rebuild124.mjs';
import {verify} from '../rebuild124/api.mjs';
import saved from '../rebuild124/opening.json' with {type:'json'};
import data from '../rebuild124/results.json' with {type:'json'};
const meta=await verify(saved);
const client={meta,receipt:saved,scores:async()=>data.summary,reviews:async k=>[data.files,data.tests,data.paths,data.extra][k]};
const ok={saved,verify:async()=>meta,live:async()=>client};
const fail=async()=>{throw Error('Offline')};
async function open(change={},id=''){
 const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?rebuild124='+id}).window;
 const d=win.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
 for(const slug of ['rebuild124','trace123','blind122','reason121','ensemble120'])
  assert(d.querySelector('.history124 a[href="/?'+slug+'"]'));
 assert(d.querySelector('.history124 a[href$="CHANGELOG.md"]'));
 await startRebuild124(d,win,null,null,{...ok,...change});
 const choose=(id,v)=>{const el=$(id);el.value=String(v);el.onchange()};
 return {text,choose,$};
}
const {text,choose,$}=await open();
assert.equal(text('health'),'Lab certificate verified');
assert.match(text('facts124'),/137919/);
assert.match(text('facts124'),/Conflict/);
assert.match(text('hashes124'),/71b0383/);
assert.equal($('choice124').options.length,73);
for(const [id] of data.files){
 choose('choice124',id);assert(text('facts124').includes('#'+id));
}
for(const [id] of data.tests){
 choose('test124',id);assert(text('explain124').includes('Requested'));
}
$('pair124').querySelectorAll('button')[1].click();
assert.equal($('choice124').value,'137920');
assert.match(text('facts124'),data.summary[0][8]===1?/compressed file/:/lacks a matching/);
assert.match(text('time124'),/0 open proposals/);
assert.match(text('extra124'),/identified 36, deferred 0/);
assert.match((await open({},'134044')).text('facts124'),/No retained payload/);
assert.match((await open({},'unknown')).text('facts124'),/137919/);
assert.equal((await open({live:fail})).text('health'),'Live verification unavailable');
assert.equal((await open({verify:fail})).text('health'),'Verification failed');
assert.equal((await open({live:async()=>({...client,reviews:async()=>[]})})).text('health'),'Live verification unavailable');
console.log('All 73 filing views, 22 reader explanations, direct links and certificate states passed');
