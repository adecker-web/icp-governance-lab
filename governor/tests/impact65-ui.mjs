import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
import {startImpact65} from '../ui/impact65.mjs';
import {evaluate} from '../impact65/watch.mjs';
import {continuity} from '../impact65/publish.mjs';
import {replay} from '../impact65/kernel.mjs';
import {archived} from '../impact65/checks.mjs';
const url='https://example.org/?impact65',offline=async()=>{throw Error('Offline')};
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
const $=(w,id)=>w.document.getElementById(id);
const data=JSON.parse(read('impact65/reports/snapshot-00.json'));
assert.deepEqual(await evaluate(data.evidence),data.result);
const row=replay().find(r=>r.id===144973);
const sample={...row,old:'a'.repeat(40),next:'b'.repeat(40),source:{...archived(row.input),certified:1798765010},id:188888,certified:1798765000,status:'Open'};
const prior={clock:1798765020,rows:[sample]};
continuity(prior,{...prior,clock:prior.clock+1});
assert.throws(()=>continuity(prior,{clock:prior.clock+1,rows:[{...sample,next:'changed'}]}));
assert.throws(()=>continuity(prior,{clock:prior.clock+1,rows:[],skipped:[]}));
const check=w=>{
 const node=id=>$(w,id),text=id=>node(id).textContent;
 assert.equal(node('body65').hidden,false);
 assert.match(text('case65'),/1,100/);assert.match(text('case65'),/30%/);
 assert.match(text('case65'),/No prior match/);assert.match(text('case65'),/144987/);
 assert.match(text('scores65'),/58 stages/);assert.match(text('scores65'),/0.034558/);
 assert.match(text('simulation65'),/2,388,116/);
 for(const value of ['','-10','1.2','101']){
  node('share65').value=value;node('share65').oninput();
  assert.ok(node('policy65').disabled);
 }
 node('reset65').click();
 node('lag65').value='365';node('lag65').oninput();
 assert.match(text('simulation65'),/250,000 ICP more/);
 node('reset65').click();
 assert.equal(node('simulation65').querySelectorAll('tbody tr').length,4);
 node('select65').value='144192';node('select65').onchange();
 assert.match(text('case65'),/No new profile conflict/);
};
const win=page();
let calls=0;
await startImpact65(win.document,win,null,null,async()=>calls++?offline():data);
assert.equal($(win,'health').textContent,'Lab and observer checked');
assert.equal($(win,'select65').length,58);check(win);
await $(win,'refresh65').onclick();
assert.equal($(win,'health').textContent,'Last checked records');
assert.ok($(win,'csv65').disabled&&!$(win,'error').hidden);win.close();
const live=page();
await startImpact65(live.document,live,null,null,async()=>({...data,result:{...data.result,...prior}}));
assert.equal($(live,'select65').value,'188888');
assert.match($(live,'watch65').textContent,/188888/);
assert.equal($(live,'reveal65'),null);live.close();
const saved=page();
await startImpact65(saved.document,saved,null,null,offline);
assert.equal($(saved,'health').textContent,'Verified opening snapshot');
assert.ok(!$(saved,'error').hidden);check(saved);saved.close();
if(process.argv.includes('--bundle')){
 const site='deploy/dashboard/site/';
 const w=new JSDOM(read(site+'index.html','utf8'),{url:url+'&archive',runScripts:'outside-only'}).window;
 Object.defineProperty(w,'crypto',{value:webcrypto});
 Object.assign(w,{TextEncoder,TextDecoder,fetch:offline,Response,Request,Headers,structuredClone});
 w.eval(read(site+'app.js','utf8'));
 for(let i=0;i<1200&&$(w,'health')?.textContent==='Checking records';i++)
  await new Promise(done=>setTimeout(done,20));
 assert.equal($(w,'health').textContent,'Verified opening snapshot');
 check(w);w.close();
}
console.log('Proposal selection, controls, evidence fallback, live alert rendering and continuity passed.');
