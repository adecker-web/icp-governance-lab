import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startEquivalence74} from '../ui/equivalence74.mjs';
import {cases} from '../equivalence74/cases.mjs';
import {resolve} from '../equivalence74/kernel.mjs';
import {verify} from '../equivalence74/api.mjs';
import {actions} from '../integrated68/kernel.mjs';

const source=readFileSync('ui/index.html','utf8');
const page=()=>new JSDOM(source,{url:'https://example.org/?equivalence74'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
assert.equal(d.querySelectorAll('a[href="/?equivalence74"]').length,1);
const change=(id,value)=>{$(id).value=String(value);$(id).onchange()};
const run=rows=>rows.map(r=>resolve(cases[r.id],r));
let serve=run;
const live=async()=>({seen:1798769246,replay:rows=>serve(rows)});
await startEquivalence74(d,w,null,null,{live,verify});
assert.equal(text('health'),'Lab checkpoint verified');
assert.equal(text('before74'),'Defer');
assert.equal(text('decision74'),'Proceed');
assert.equal($('worlds74').rows.length,8);
for(const [i,expect] of ['Proceed','Defer','Defer','Defer'].entries()){
 $('preset74'+i).click();
 assert.equal(text('decision74'),expect);
 await $('recheck74').onclick();
 assert.match(text('status74'),/Lab agrees/);
}
for(let i=0;i<cases.length;i++){
 change('rule74',i);assert.equal(text('source74'),cases[i].text);
 assert.ok(actions.includes(text('decision74')));
 await $('recheck74').onclick();assert.match(text('status74'),/Lab agrees/);
}
$('reset74').click();
change('mode74',1);
assert.equal(text('decision74'),'Defer');
assert.match(text('reason74'),/matches this case/);
assert.equal(d.querySelectorAll('#worlds74 .different74').length,1);
const selected=d.querySelector('#worlds74 .selected74');
assert.equal(selected.cells[1].textContent,selected.cells[2].textContent);
change('mode74',2);assert.match(text('reason74'),/incomplete/);
change('mode74',3);assert.equal(text('decision74'),'Defer');
change('stop74',1);assert.equal(text('decision74'),'Hold');
change('mode74',0);assert.equal(text('decision74'),'Hold');
change('stop74',2);assert.equal(text('decision74'),'Defer');
change('stop74',0);change('fact740',2);assert.equal(text('decision74'),'Defer');
let done;
serve=rows=>new Promise(resolve=>{done=()=>resolve(run(rows))});
const pending=$('recheck74').onclick();$('reset74').click();done();await pending;
assert.equal(text('status74'),'');
serve=()=>[[2,2,6]];
await $('recheck74').onclick();assert.match(text('status74'),/No matching/);
for(const [i,n] of [30,16,9,4,671].entries()){
 change('scope74',i);assert.equal($('proposal74').options.length,n);
 assert.match($('link74').href,/^https:\/\/dashboard.internetcomputer.org\/proposal\/142\d{3}$/);
 if(i===2)assert.match(text('flag74'),/outside training/);
}
assert.equal($('scores74').rows.length,8);
const off=page();
await startEquivalence74(off.document,off,null,null,{live:async()=>{throw Error()},verify});
assert.match(off.document.getElementById('receipt74').textContent,/Saved checkpoint verified/);
assert.ok(off.document.getElementById('recheck74').disabled);
w.close();off.close();
console.log('108 rules, late and mismatched replies, proof edits, independent stops, title groups and saved receipt passed.');
