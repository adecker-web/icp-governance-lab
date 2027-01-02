import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startImpact128} from '../ui/impact128.mjs';
import {verify} from '../impact128/api.mjs';
import saved from '../impact128/opening.json' with {type:'json'};
import data from '../impact128/results.json' with {type:'json'};
const meta=await verify(saved);
const client={meta,receipt:saved,scores:async()=>data.summary,reviews:async k=>[data.files,data.tests,data.paths,data.extra][k]};
const ok={saved,verify:async()=>meta,live:async()=>client};
const fail=async()=>{throw Error('Offline')};
async function open(change={},id=''){
 const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?impact128='+id}).window;
 const d=win.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
 for(const slug of ['impact128','risk127','scale126','watch125','rebuild124','trace123','blind122','reason121','ensemble120'])
  assert(d.querySelector('.history124 a[href="/?'+slug+'"]'));
 assert(d.querySelector('.history124 a[href$="CHANGELOG.md"]'));
 await startImpact128(d,win,null,null,{...ok,...change});
 const choose=(id,v)=>{const el=$(id);el.value=String(v);el.onchange()};
 return {text,choose,$};
}
const {text,choose,$}=await open();
assert.equal(text('health'),'Lab certificate verified');
assert.equal(text('days128'),'184');
assert.equal(text('net128'),'+828.29');
assert.equal(text('less128'),'-18,344.24');
assert.equal(text('more128'),'+19,172.53');
assert.match(text('round128'),/828.29125083 to \+828.29566455/);
for(const m of [7,8,9,10,11,12]){
 choose('month128',m);
 assert.equal(+text('days128'),[0,26,60,62,36,0][m-7]);
 assert.match(text('money128'),/2026-/);
}
assert.equal($('release128').options.length,6);
for(const o of $('release128').options){
 choose('release128',o.value);assert.equal(text('did128').length,64);
 assert($('src128').querySelector('a').href.endsWith(o.value));
}
let fails=0;
for(const o of $('case128').options){
 choose('case128',o.value);
 if(text('control128').includes('failed'))fails++;
}
assert.equal(fails,3);
for(const row of data.paths){
 choose('launch128',row[0]);
 for(let n=1;n<=4;n++){
  choose('size128',n);
  if(!row[1])assert.match(text('path128'),/Rejected/);
  else{
   assert(text('path128').endsWith('subnet '+(1+row[3]%n)+'.'));
   assert.equal(text('route128').includes('would diverge'),!!(row[3]%n));
   assert.equal(text('route128').includes('missing'),row[4]<5);
  }
 }
}
let checks=0;
for(const [i,rows] of [data.files,data.extra].entries()){
 choose('set128',i);
 const flags=[0,0];
 for(const [id,donor] of rows){
  choose('filing128',id);
  assert(text('a128').endsWith('#'+id));assert(text('b128').endsWith('#'+donor));
  assert(text('x128')&&text('y128')&&text('x128')!==text('y128'));
  for(const [j,name] of ['Word overlap','Reader'].entries())
   flags[j]+=Number(text('by128').includes(name+' flagged'));
  checks++;
 }
 assert.deepEqual(flags,i?[40,31]:[43,39]);
 assert.deepEqual([...$('plot128').querySelectorAll('b')].map(x=>x.textContent),flags.map(x=>x+' / 46'));
}
for(const a of [-1,0,1])for(const b of [-1,0,1])for(const c of [-1,0,1])for(const d of [0,1]){
 [a,b,c,d].forEach((v,i)=>choose('rule128'+i,v));
 assert.equal(text('answer128'),['Conflict','Defer','Checks pass'][Math.min(a,b,c,d)+1]);
}
assert.equal((await open({live:fail})).text('health'),'Live verification unavailable');
assert.equal((await open({verify:fail})).text('health'),'Verification failed');
assert.equal((await open({live:async()=>({...client,scores:async()=>[]})})).text('health'),'Live verification unavailable');
assert.equal((await open({},'134777')).$('filing128').value,'134777');
assert.equal((await open({},'invalid')).$('filing128').value,'134776');
console.log('Verified six months, six releases, 20 tests, 40 subnet comparisons,',checks,'pairs, 54 rule combinations, and failure states.');
