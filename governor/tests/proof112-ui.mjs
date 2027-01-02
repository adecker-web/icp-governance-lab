import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startProof112} from '../ui/proof112.mjs';
import {verify} from '../proof112/api.mjs';
import {predict} from '../proof112/model.mjs';
import {inspect} from '../proof112/verifier.mjs';
import {generate} from '../proof112/program.mjs';
import fixed from '../proof112/lock.json' with {type:'json'};
import saved from '../proof112/opening.json' with {type:'json'};
import archive from '../proof112/archive.json' with {type:'json'};
import records from '../proof112/records.json' with {type:'json'};
const page=(id=0)=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?proof112&proposal='+id}).window;
const w=page(),doc=w.document,$=id=>doc.getElementById(id),text=id=>$(id).textContent;
const choose=(id,v)=>{$(id).value=String(v);$(id).onchange()};
const header=await verify(saved);
const packets=new Map(archive.rows.map(({packet:p})=>[p[0][0],p]));
let broken=false;
const lab={receipt:saved,meta:header,
 mandate:async id=>broken?[]:fixed.motions.find(m=>m[0]===id),
 generate:async ids=>ids.map(id=>generate(fixed.head,packets.get(id))),
 check:async(ids,rs)=>broken?[]:ids.map((id,i)=>inspect(fixed.head,packets.get(id),rs[i])),
 predict:async xs=>broken?[]:xs.map(x=>predict(fixed.model,x))};
await startProof112(doc,w,null,null,{verify,live:async()=>lab});
assert.equal(text('health'),'Lab certificate verified');
assert.match(text('name112'),/143662/);
assert.equal(text('yes112'),'73.65% yes');
assert.equal(text('body112'),'Referenced summary');
assert.equal(text('value112'),'45.82%');
assert.match(text('explain112'),/145273/);
const buttons=[...$('picks112').children];
assert.equal(buttons.length,6);
const slow=$('mandate112').onclick();buttons[2].click();await slow;
assert.equal(text('checked112'),'');
assert.equal(text('status112'),'Rejected');
assert.equal(text('yes112'),'14.69% yes');
for(const b of buttons){
 b.click();
 assert.match(text('name112'),new RegExp(b.value));
 assert.equal(new URL(w.location.href).searchParams.get('proposal'),b.value);
 assert.ok($('source112').href.endsWith('/'+b.value));
 assert.equal($('mandate112').hidden,b.value==='144030');
 if(!$('mandate112').hidden){
  await $('mandate112').onclick();assert.match(text('checked112'),/Verified/);
 }
}
const ids=new Set();
for(const b of $('break112').children){
 b.click();
 for(const opt of $('item112').options){
  choose('item112',opt.value);ids.add(opt.value);
  for(const edit of [0,1,2]){
   choose('edit112',edit);await $('registry112').onclick();
   assert.match(text('receipt112'),edit?/rejected/:/confirmed/);
  }
 }
}
assert.equal(ids.size,216);
assert.equal($('stress112').options.length,76);
for(const i of records.keys()){
 choose('forecast112',i);assert.equal($('stress112').disabled,records[i].answer[4]===5);
 await $('predict112').onclick();assert.match(text('prediction112'),/Verified/);
}
choose('forecast112',records.findIndex(v=>v.id===144832&&v.j===0));
choose('stress112',$('stress112').querySelectorAll('option').values().find(o=>o.textContent.includes('144468')).value);
assert.equal(text('value112'),'57.28%');
broken=true;
for(const [action,reply] of [['mandate112','checked112'],['registry112','receipt112'],['predict112','prediction112']]){
 await $(action).onclick();assert.match(text(reply),/failed/);
}
for(const id of [141307,143662,999999]){
 const other=page(id);
 await startProof112(other.document,other,null,null,{verify,live:async()=>{throw Error()}});
 for(const name of ['mandate112','registry112','predict112'])assert.ok(other.document.getElementById(name).disabled);
 assert.ok(other.document.getElementById('name112').textContent.includes(id===141307?'141307':'143662'));
}
console.log('Verified six decision records, 648 registry replays, 50 forecasts, changed replies, links and offline states.');
