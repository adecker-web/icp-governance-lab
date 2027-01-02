import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startPolicy113} from '../ui/policy113.mjs';
import {verify,checkPacket} from '../policy113/api.mjs';
import {breakEven} from '../policy113/calculator.mjs';
import fixed from '../policy113/lock.json' with {type:'json'};
import saved from '../policy113/opening.json' with {type:'json'};
import packets from '../policy113/masked.json' with {type:'json'};
const page=(id=0)=>new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?policy113&proposal='+id}).window;
const w=page(),doc=w.document,$=id=>doc.getElementById(id),text=id=>$(id).textContent;
const choose=(id,v)=>{$(id).value=String(v);$(id).onchange()};
const meta=await verify(saved);
let broken=false;
const lab={meta,receipt:saved,review:async i=>broken?[]:fixed.rows[i].result,
 calculate:async x=>broken?-1:breakEven(x)[0]};
await assert.rejects(()=>verify({...saved,wire:saved.wire+'!'}));
await assert.rejects(()=>verify({...saved,proof:saved.code}));
await assert.rejects(()=>checkPacket(0,{...packets[0],clauses:['Changed input']}));
await startPolicy113(doc,w,null,null,{verify,live:async()=>lab});
assert.equal(text('health'),'Lab certificate verified');
assert.equal(text('decision113'),'Support the study');
assert.equal(text('vote113'),'');
$('reveal113').click();assert.match(text('vote113'),/14.69%/);
const slow=$('verify113').onclick();choose('motion113',143662);await slow;
assert.equal(text('checked113'),'');assert.equal(text('vote113'),'');
$('reveal113').click();assert.match(text('vote113'),/73.65%/);
let edits=0;
for(const opt of $('motion113').options){
 choose('motion113',opt.value);
 assert.equal(new URL(w.location.href).searchParams.get('proposal'),opt.value);
 assert.ok($('source113').href.endsWith('/'+opt.value));
 assert.equal($('axes113').children.length,6);
 assert.equal(text('vote113'),'');
 await $('verify113').onclick();assert.match(text('checked113'),/Verified/);
 for(const change of [...$('change113').options].slice(1)){
  choose('change113',change.value);assert.equal(text('decision113'),'Defer');edits++;
 }
}
assert.equal(edits,7);
assert.equal(text('amount113'),'31 ICP per year');
await $('calc113').onclick();assert.match(text('calcStatus113'),/agrees/);
for(const x of ['-1','1.1','','21']){
 $('years113').value=x;$('inputs113').oninput();assert.ok($('calc113').disabled);
}
$('years113').value='5';$('inputs113').oninput();
const delayed=$('calc113').onclick();$('annual113').value='7';$('inputs113').oninput();
await delayed;assert.equal(text('calcStatus113'),'');assert.equal(text('amount113'),'33 ICP per year');
broken=true;
await $('calc113').onclick();assert.match(text('calcStatus113'),/Could not/);
await $('verify113').onclick();assert.match(text('checked113'),/Could not/);
const offline=page(143662),at=id=>offline.document.getElementById(id);
await startPolicy113(offline.document,offline,null,null,{verify,live:async()=>{throw Error()}});
assert.ok(at('verify113').disabled&&at('calc113').disabled);
assert.match(at('health').textContent,/unavailable/);
assert.match(at('decision113').textContent,/conditional/);
console.log('All eight records, edits, disclosures, scenarios, tamper checks, stale replies and offline fallback passed');
