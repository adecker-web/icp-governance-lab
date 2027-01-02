import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startReader129} from '../ui/reader129.mjs';
import {verify} from '../reader129/api.mjs';
import saved from '../reader129/opening.json' with {type:'json'};
import data from '../reader129/results.json' with {type:'json'};
const meta=await verify(saved);
const client={meta,receipt:saved,scores:async()=>data.summary,reviews:async k=>[data.files,data.tests,data.paths,data.extra][k]};
const ok={saved,verify:async()=>meta,live:async()=>client};
const fail=async()=>{throw Error('Offline')};
async function open(change={},id=''){
 const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?reader129='+id}).window;
 const d=win.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
 for(const slug of ['reader129','impact128','risk127','scale126','watch125','rebuild124','trace123','blind122','reason121','ensemble120'])
  assert(d.querySelector('.history124 a[href="/?'+slug+'"]'));
 assert(d.querySelector('.history124 a[href$="CHANGELOG.md"]'));
 await startReader129(d,win,null,null,{...ok,...change});
 const choose=(id,v)=>{const el=$(id);el.value=String(v);el.onchange()};
 return {text,choose,$};
}
const {text,choose,$}=await open();
assert.equal(text('health'),'Lab certificate verified');
assert.equal(text('lead129'),'Swaps found in 46 reviews');
let views=0;
for(const [i,list] of [data.files,data.tests,data.extra].entries()){
 choose('set129',i);
 const summary=data.summary.slice([0,3,7][i],[3,7,11][i]);
 for(const mode of [0,1,2]){
  choose('metric129',mode);
  const cap=mode===1?list.length:Math.floor(list.length/2);
  assert.deepEqual([...$('plot129').querySelectorAll('b')].map(e=>e.textContent),summary.map(t=>t[[4,1,5][mode]]+' / '+cap));
 }
 for(const k of summary.keys()){
  choose('method129',k);let hits=0,cost=0,wins=0;
  for(const t of list){
   choose('filing129',t[0]);views++;
   assert(text('x129')&&text('y129')&&text('x129')!==text('y129'));
   assert.equal($('sources129').children.length,2);
   assert(text('terms129').length>0);
   if(i){
    assert(text('a129').startsWith('#'+t[0]+' '));
    assert(text('b129').startsWith('#'+t[1]+' '));
   }else assert(text('match129').endsWith('ranked '+t[14+k]+'.'));
   wins+=Number(text('match129').startsWith('Correct'));
   hits+=Number(text('by129')==='Flagged for review');
   cost+=Number(text('ax129')==='Flagged for review');
  }
  assert.deepEqual([wins,hits,cost],[summary[k][1],summary[k][4],summary[k][5]]);
 }
}
for(let i=0;i<=6;i++){
 choose('area129',i);
 const group=data.files.filter(t=>!i||t[2]===i);
 assert(text('areaNote129').startsWith(group.length+' changes'));
 for(const [k,row] of [...$('areaRows129').children].entries()){
  const nums=[...row.querySelectorAll('td')].map(t=>+t.textContent);
  assert.equal(nums[0]+nums[1]+nums[2],group.length);
  assert.equal(nums[3],group.filter(t=>t[14+k]===1).length);
 }
}
assert.deepEqual([...$('brier129').querySelectorAll('td')].map(t=>t.textContent),['0.2336','0.1850','0.1896']);
for(const t of data.paths){
 choose('event129',t[0]);
 assert.equal(text('actual129'),t[5]?'Yes':'No');
 assert.equal(text('target129'),(t[15]/100).toFixed(1)+'%');
 assert.equal($('events129').children.length,t[5]+1);
 assert(text('times129').includes('Of '+t[10]+' earlier'));
}
for(const a of [-1,0,1])for(const b of [-1,0,1])for(const c of [-1,0,1])for(const d of [0,1]){
 [a,b,c,d].forEach((v,i)=>choose('rule129'+i,v));
 assert.equal(text('decision129'),['Conflict','Defer','Checks pass'][Math.min(a,b,c,d)+1]);
}
assert.equal((await open({live:fail})).text('health'),'Live verification unavailable');
assert.equal((await open({verify:fail})).text('health'),'Verification failed');
assert.equal((await open({live:async()=>({...client,scores:async()=>[]})})).text('health'),'Live verification unavailable');
assert.equal((await open({},'134777')).$('filing129').value,'134777');
assert.equal((await open({},'2000')).$('filing129').value,'2000');
assert((await open({},'invalid')).$('filing129').value);
console.log('Verified',views,'pair views, seven area selections, 173 outcomes, 54 rule combinations and unavailable evidence states.');
