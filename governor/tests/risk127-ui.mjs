import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startRisk127} from '../ui/risk127.mjs';
import {verify} from '../risk127/api.mjs';
import saved from '../risk127/opening.json' with {type:'json'};
import data from '../risk127/results.json' with {type:'json'};
const meta=await verify(saved);
const client={meta,receipt:saved,scores:async()=>data.summary,reviews:async k=>[data.files,data.tests,data.paths,data.extra][k]};
const ok={saved,verify:async()=>meta,live:async()=>client};
const fail=async()=>{throw Error('Offline')};
async function open(change={},id=''){
 const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?risk127='+id}).window;
 const d=win.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
 for(const slug of ['risk127','scale126','watch125','rebuild124','trace123','blind122','reason121','ensemble120'])
  assert(d.querySelector('.history124 a[href="/?'+slug+'"]'));
 assert(d.querySelector('.history124 a[href$="CHANGELOG.md"]'));
 await startRisk127(d,win,null,null,{...ok,...change});
 const choose=(id,v)=>{const el=$(id);el.value=String(v);el.onchange()};
 return {text,choose,$};
}
const {text,choose,$}=await open();
assert.equal(text('health'),'Lab certificate verified');
assert.equal($('filing127').value,'145269');
assert.match(text('changes127'),/removed · update_node_operator_config_directly/);
assert.match(text('forecast127'),/0.25954.*0.23146/);
assert.equal($('links127').children.length,5);
assert.equal($('safety127').children.length,2);
for(const [i,rows] of [data.files,data.extra].entries()){
 choose('set127',i);
 for(const k of [0,1]){
  choose('metric127',k);
  const scores=data.summary.slice(i*4,i*4+4);
  assert.deepEqual([...$('plot127').querySelectorAll('b')].map(t=>t.textContent),scores.map(([n,w,,t,h])=>k?(w+t/2)+' / '+n:h+' / 16'));
 }
 const flags=[0,0];
 for(const [id,donor] of rows){
  choose('filing127',id);
  assert(text('a127').endsWith('#'+id)&&text('b127').endsWith('#'+donor));
  assert(text('x127').length&&text('y127')!==text('x127'));
  assert.match(text('wasm127'),/^[a-f0-9]{64}$/);
  assert.equal($('proposal127').firstChild.href,'https://dashboard.internetcomputer.org/proposal/'+id);
  assert.equal(text('methods127').includes('unavailable'),[145683,145684].includes(id));
  ['ax127','by127'].forEach((x,k)=>flags[k]+=Number(text(x).startsWith('Flagged')));
 }
 assert.deepEqual(flags,i?[6,10]:[2,14]);
}
for(const m of [...$('motion127').options]){
 choose('motion127',m.value);
 for(let i=0;i<4;i++){
  choose('claim127',i);
  const result=data.tests.find(t=>t[0]===+m.value&&t[1]===10+i);
  assert(text('answer127').startsWith(['Conflict','Defer','Checks pass'][result[8]+1]));
 }
}
const pick=[...$('controls127').querySelectorAll('select')],names=['Conflict','Defer','Checks pass'];
let checked=0;
for(const a of [-1,0,1])for(const b of [-1,0,1])for(const u of [0,1,2,3,4])for(const r of [0,1]){
 [a,b,u,r].forEach((v,i)=>pick[i].value=String(v));pick[2].onchange();
 const min=Math.min(a,b,[1,-1,-1,0,0][u]);
 assert.equal(text('decision127').replace(/\s+/g,' '),'Rules alone · '+names[min+1]+' / With reader · '+names[Math.min(min,r)+1]);checked++;
}
for(const b of [0,1]){
 choose('bits127',b);assert.equal(text('two127'),b?'4,769,068':'5,883,628');
}
assert.equal((await open({live:fail})).text('health'),'Live verification unavailable');
assert.equal((await open({verify:fail})).text('health'),'Verification failed');
assert.equal((await open({live:async()=>({...client,scores:async()=>[]})})).text('health'),'Live verification unavailable');
assert.equal((await open({},'145683')).$('filing127').value,'145683');
assert.equal((await open({},'invalid')).$('filing127').value,'145269');
console.log('Checked 65 pairs, 20 motion claims, both timer modes,',checked,'control combinations and certificate failures');
