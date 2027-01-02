import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startScale126} from '../ui/scale126.mjs';
import {verify} from '../scale126/api.mjs';
import saved from '../scale126/opening.json' with {type:'json'};
import data from '../scale126/results.json' with {type:'json'};
const meta=await verify(saved);
const client={meta,receipt:saved,scores:async()=>data.summary,reviews:async k=>[data.files,data.tests,data.paths,data.extra][k]};
const ok={saved,verify:async()=>meta,live:async()=>client};
const fail=async()=>{throw Error('Offline')};
async function open(change={},id=''){
 const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?scale126='+id}).window;
 const d=win.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
 for(const slug of ['scale126','watch125','rebuild124','trace123','blind122','reason121','ensemble120'])
  assert(d.querySelector('.history124 a[href="/?'+slug+'"]'));
 assert(d.querySelector('.history124 a[href$="CHANGELOG.md"]'));
 await startScale126(d,win,null,null,{...ok,...change});
 const choose=(id,v)=>{const el=$(id);el.value=String(v);el.onchange()};
 return {text,choose,$};
}
const {text,choose,$}=await open();
assert.equal(text('health'),'Lab certificate verified');
assert.match(text('size126'),/1,026,480,000/);
assert.equal(text('calls126'),'79');
assert.equal($('logs126').children.length,2);
choose('width126',8256);assert.equal(text('calls126'),'65');assert.equal($('logs126').children.length,1);
assert.match(text('answer126'),/Governance from prose · Root with changes/);
assert.match(text('delta126'),/load_canister_snapshot/);
assert.equal($('safety126').children.length,4);
assert.deepEqual([...$('chart126').querySelectorAll('meter')].map(x=>x.value),[3,9,10,10,22]);
assert.match(text('risk126'),/0.24747.*0.30270.*0.25489/);
for(const [id,,,a,b,match] of data.files){
 choose('filing126',id);choose('bits126',4);
 assert.equal(text('match126').startsWith('Conflict'),match===-1);
 assert.equal(text('delta126').startsWith('No changed'),a===b);
 assert($('proposal126').firstChild.href.endsWith('/'+id));
 choose('bits126',0);
}
const controls=$('controls126').querySelectorAll('select');
controls[3].value='0';controls[3].onchange();
assert.match(text('decision126'),/Checks pass.*Defer/);
controls[0].value='-1';controls[0].onchange();
assert.match(text('decision126'),/Conflict.*Conflict/);
assert.match((await open({},137919)).text('match126'),/Conflict/);
assert.equal((await open({live:fail})).text('health'),'Live verification unavailable');
assert.equal((await open({live:async()=>({...client,reviews:async()=>[]})})).text('health'),'Live verification unavailable');
assert.equal((await open({verify:fail})).text('health'),'Verification failed');
console.log('Verified 50 filing views, charts, review choices, links and certificate failures');
