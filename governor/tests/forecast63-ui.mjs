import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {startForecast63} from '../ui/forecast63.mjs';
import {validate} from '../forecast63/api.mjs';
import opening from '../forecast63/opening.json' with {type:'json'};
const url='https://example.org/?forecast63';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
const verified=await validate(opening);
function test(w){
 const d=w.document,$=id=>d.getElementById(id),val=id=>$(id).textContent;
 const change=(id,i)=>{$(id).selectedIndex=i;$(id).onchange()};
 assert.equal($('body63').hidden,false);
 assert.equal($('bands63').querySelectorAll('tbody tr').length,8);
 assert.match(val('lead63'),/84.6%/);assert.match(val('lead63'),/41.2%/);
 change('focus63',0);assert.match(val('lead63'),/32.0%/);
 assert.match(val('scores63'),/0 scored · 8 pending/);
 assert.match(val('history63'),/0.078381/);
 assert.match(val('history63'),/0.077942/);
 assert.match(val('effects63'),/12,507/);assert.match(val('effects63'),/10,873/);
 change('bank63',1);assert.doesNotMatch(val('effects63'),/12,507/);
 change('kind63',0);change('delay63',0);change('by63',0);
 assert.match(val('effects63'),/0 wrong, 0 valid/);
 assert.ok(!$('csv63').disabled&&!$('signed63').disabled);
}
const live=page(),fail=async()=>{throw Error('Offline')};
let times=0;
await startForecast63(live.document,live,null,null,async(id,prefix)=>{
 assert.equal(id,opening.id);assert.equal(prefix,opening.wire);
 if(times++)return fail();
 return {...verified,scans:1,clock:verified.issued,last:verified.issued,snapshot:opening};
});
const node=(w,id)=>w.document.getElementById(id);
assert.equal(node(live,'health').textContent,'Live ledger verified');
test(live);
await node(live,'refresh63').onclick();
assert.equal(node(live,'health').textContent,'Last verified snapshot');
assert.ok(!node(live,'error').hidden);live.close();
const offline=page();
await startForecast63(offline.document,offline,null,null,fail);
assert.equal(node(offline,'health').textContent,'Verified opening snapshot');
assert.ok(!node(offline,'error').hidden);test(offline);offline.close();
const bad=page();
await startForecast63(bad.document,bad,null,null,fail,fail);
assert.ok(node(bad,'body63').hidden&&node(bad,'csv63').disabled);
assert.ok(!node(bad,'error').hidden);
bad.close();
if(process.argv.includes('--bundle')){
 const site='deploy/dashboard/site/';
 const w=new JSDOM(read(site+'index.html','utf8'),{url:url+'&archive',runScripts:'outside-only'}).window;
 Object.defineProperty(w,'crypto',{value:webcrypto});
 Object.assign(w,{TextEncoder,TextDecoder,fetch:fail,Response,Request,Headers,structuredClone});
 w.eval(read(site+'app.js','utf8'));
 for(let i=0;i<700&&node(w,'health')?.textContent==='Checking ledger';i++)
  await new Promise(done=>setTimeout(done,20));
 assert.equal(node(w,'health').textContent,'Verified opening snapshot');
 test(w);w.close();
}
console.log('Verified opening, live reader, unavailable feed, failed checks and interactive scenarios passed.');
