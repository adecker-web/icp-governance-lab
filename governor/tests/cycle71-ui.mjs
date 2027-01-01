import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {startCycle71} from '../ui/cycle71.mjs';
import {verify} from '../cycle71/api.mjs';
import {verifyTrace} from '../cycle71/rules.mjs';
import {settings} from '../cycle71/experiment.mjs';
const url='https://example.org/?cycle71';
const win=new JSDOM(read('ui/index.html','utf8'),{url}).window;
const $=id=>win.document.getElementById(id),text=id=>$(id).textContent;
const change=(id,i)=>{$(id).value=i;$(id).onchange()};
const check=async rows=>rows.map(verifyTrace),rank=async batch=>batch.map(x=>settings('full',x).z);
const mock={verify,live:async()=>({seen:1798763921,check,rank})};
await startCycle71(win.document,win,null,null,mock);
assert.equal(text('health'),'Lab checkpoint verified');
assert.match(text('table71'),/301/);
change('stage71',1);assert.match(text('table71'),/480/);
assert.equal($('case71').options.length,80);
for(const [filter,count] of [80,64,174,114,187,576].entries()){
 change('filter71',filter);assert.equal($('case71').options.length,count);
}
for(let i=0;i<8;i++){
 change('method71',i);await $('test71').onclick();
 assert.match(text('checked71'),/Lab agrees/);
 assert.ok($('steps71').children.length<=(i===6?1:i===7?5:3));
}
for(let i=0;i<6;i++){
 change('target71',i);
 const rows=[...$('witness71').querySelectorAll('tbody tr')];
 assert.equal(rows.length,6);
 assert.deepEqual(rows.map(r=>r.cells[1].textContent!==r.cells[2].textContent),rows.map((_,k)=>k===i));
}
let resolve;
mock.live=()=>new Promise(ok=>{resolve=ok});
const pending=$('test71').onclick();
change('case71',1);resolve({check,rank});await pending;
assert.equal(text('checked71'),'');
const offline=async()=>{throw Error('offline')};
mock.live=offline;
await $('test71').onclick();assert.match(text('checked71'),/Could not verify/);
win.close();
const dir='deploy/dashboard/site/';
const w=new JSDOM(read(dir+'index.html','utf8'),{url,runScripts:'outside-only'}).window;
Object.defineProperty(w,'crypto',{value:webcrypto});
Object.assign(w,{TextEncoder,TextDecoder,fetch:offline,Response,Request,Headers,structuredClone});
w.eval(read(dir+'app.js','utf8'));
const elem=n=>w.document.getElementById(n);
for(let k=0;k<800&&elem('health').textContent==='Checking the Lab';k++)await new Promise(ok=>setTimeout(ok,25));
assert.equal(elem('health').textContent,'Live check unavailable');
assert.match(elem('receipt71').textContent,/Saved checkpoint verified/);
assert.match(elem('table71').textContent,/301/);
w.close();console.log('All search controls, filters, proof examples, stale replies and signed offline checkpoint passed.');
