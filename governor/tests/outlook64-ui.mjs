import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {webcrypto} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
import {startOutlook64} from '../ui/outlook64.mjs';
import {initial,parseLedger,feed} from '../outlook64/ledger.mjs';
import opening from '../outlook64/opening.json' with {type:'json'};

const data=await initial(),rows=await parseLedger(data);
const url='https://example.org/?outlook64';
const page=()=>new JSDOM(read('ui/index.html','utf8'),{url}).window;
const $=(w,id)=>w.document.getElementById(id);
const offline=async()=>{throw Error('Offline')};
const check=w=>{
 const node=id=>$(w,id),text=id=>node(id).textContent;
 assert.ok(!node('body64').hidden);
 assert.match(text('lead64'),/27.9%/);
 assert.match(text('lead64'),/4.6%/);
 assert.match(text('lead64'),/\+155,391/);
 assert.equal(node('outlook64').querySelectorAll('table:first-of-type tbody tr').length,14);
 assert.match(text('outlook64'),/all seven estimates unchanged/);
 assert.match(text('scores64'),/1 week published · 0 scored/);
 assert.match(text('history64'),/0.16059/);
 assert.match(text('simulation64'),/92.69%/);
 node('threshold64').click();assert.equal(node('share64').value,'92.69');
 assert.match(text('simulation64'),/-13 ICP/);
 for(const v of ['','100.1','-1','0.001']){
  node('share64').value=v;node('share64').oninput();
  assert.ok(node('threshold64').disabled);
 }
 node('reset64').click();
 node('cost64').value='20000';node('cost64').oninput();
 assert.ok(node('threshold64').disabled);
 node('burn64').value='100';node('burn64').oninput();
 assert.ok(!node('threshold64').disabled);
 node('reset64').click();
 assert.match(text('simulation64'),/155,391/);
 assert.ok(!node('csv64').disabled&&!node('proof64').disabled);
};
// Keep all GitHub reads path-restricted. Reject extra origins, wildcards
// and duplicate directives even when the required URLs are present.
const headers=read('ui/_headers','utf8');
const hourly='https://raw.githubusercontent.com/adecker-web/icp-governance-lab/phase125-evidence/latest.json';
const docket='https://raw.githubusercontent.com/adecker-web/icp-governance-lab/b5a03bdb4e89e9b9aaa870f2ae734a117a844820/governor/meaning70/register.json';
const directory='https://raw.githubusercontent.com/adecker-web/icp-governance-lab/main/governor/integrated68/calls/';
// Phase 118 added five exact archive fields for delayed outcome checks.
// Keep this independent of both the application URL builder and the deployed headers.
const archive='https://ic-api.internetcomputer.org/api/v3/governance-metrics/governance_';
const metrics=['total_locked_e8s','dissolved_neurons_e8s','total_staked_e8s',
 'total_maturity_e8s_equivalent','total_staked_maturity_e8s_equivalent'].map(k=>archive+k);
function checkSources(text){
 const directives=[...text.matchAll(/\bconnect-src\s+([^;\n]+)/gi)];
 assert.equal(directives.length,1);
 assert.deepEqual(directives[0][1].trim().split(/\s+/),['https://icp-api.io',...metrics,feed,hourly,docket,directory]);
}
checkSources(headers);
assert.throws(()=>checkSources(headers.replace(hourly,hourly.replace('latest.json',''))));
for(const other of ['*','https://ic-api.internetcomputer.org',archive+'other',metrics[0]+' https://example.org']){
 assert.throws(()=>checkSources(headers.replace(metrics[0],other)));
}
assert.throws(()=>checkSources(headers+'; connect-src *;'));
const win=page();
let reads=0;
await startOutlook64(win.document,win,null,null,async()=>({data,rows}),async(wire,index,x)=>{
 assert.equal(wire,opening.wire);assert.equal(index,0);assert.equal(x.length,12);
 if(reads++)return offline();
 return {projected:rows[0].result,seen:rows[0].issued+12};
});
check(win);assert.equal($(win,'health').textContent,'Lab and ledger checked');
await $(win,'refresh64').onclick();
assert.equal($(win,'health').textContent,'Last checked records');
assert.ok(!$(win,'error').hidden);win.close();
const saved=page();
await startOutlook64(saved.document,saved,null,null,offline,offline);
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
console.log('Forecast table, policy controls, saved record, refresh failure and dashboard passed.');
