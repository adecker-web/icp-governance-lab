import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {readFileSync as read} from 'node:fs';
import {webcrypto} from 'node:crypto';
import {startFormal43} from '../ui/formal43.mjs';
import {review} from '../formal43/review.mjs';
const html=read('ui/index.html','utf8');
const page=()=>new JSDOM(html,{url:'https://example.org/?formal43'}).window;
const w=page(),d=w.document,$=id=>d.getElementById(id),get=id=>$(id).textContent;
assert.ok(d.querySelector('a[href="/?formal43"]'));
assert.ok(d.querySelector('a[href="/?expert42"]'));
await startFormal43(d,w);
assert.equal(get('health'),'48 cases checked');
assert.equal($('body43').hidden,false);
assert.match(get('metrics43'),/44 \/ 48.*256.*730.*5 \/ 5/);
assert.equal($('chart43').children.length,3);
assert.equal($('lean43').children.length,7);
assert.equal($('question43').options.length,48);
assert.match(get('modelsTable43'),/10,539.*92,392.*730/);
const result=await review();
for(const q of result.rows){
 assert.equal(get('ask43'),q.text);
 assert.ok(get('why43').includes(q.why));
 assert.equal(get('outcome43').includes('valid claim delayed'),q.valid!==q.passed);
 $('next43').click();
}
for(const i of [2,3,39,0]){$('miss43').click();assert.equal($('question43').selectedIndex,i)}
for(let i=0;i<6;i++){
 $('trace43').selectedIndex=i;$('trace43').onchange();
 assert.match(get('path43'),/Initial state → Cutover/);
 assert.equal(get('pathTitle43').includes('Counterexample'),i<5);
}
assert.equal(get('path43').split('Commit').length,7);
const bad=page();
await startFormal43(bad.document,bad,null,null,async()=>{throw Error('Bad fingerprint')});
assert.equal(bad.document.getElementById('error').hidden,false);
assert.equal(bad.document.getElementById('body43').hidden,true);
if(process.argv.includes('--bundle')){
 const script=read('deploy/dashboard/site/app.js','utf8');
 const built=new JSDOM(read('deploy/dashboard/site/index.html','utf8'),{runScripts:'outside-only',url:'https://example.org/?formal43'}).window;
 Object.defineProperty(built,'crypto',{value:webcrypto});
 Object.assign(built,{TextEncoder,TextDecoder,fetch,Response,Request,Headers,structuredClone});
 built.eval(script);
 for(let i=0;i<60&&built.document.getElementById('health')?.textContent==='Checking evidence';i++)
  await new Promise(r=>setTimeout(r,25));
 assert.equal(built.document.getElementById('health').textContent,'48 cases checked');
 assert.equal(built.document.getElementById('body43').hidden,false);
 built.close();
 console.log('Production bundle passed');
}
console.log('48 cases, 4 routing errors, 6 traces, missing evidence and earlier dashboard links passed');
