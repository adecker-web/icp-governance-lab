import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startReason121} from '../ui/reason121.mjs';
import {verify} from '../reason121/api.mjs';
import {run} from '../reason121/run.mjs';
import {labels,sources} from '../reason121/model.mjs';
import data from '../reason121/results.json' with {type:'json'};
import saved from '../reason121/opening.json' with {type:'json'};
const mock={receipt:saved,meta:await verify(saved),reviews:async()=>data.rows,corrections:async()=>data.training,
 scores:async()=>data.summary.concat(data.families.flat())};
const unavailable=async()=>{throw Error('offline')};
async function open(live=async()=>mock,check=verify){
 const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?reason121'}).window;
 const d=win.document,$=id=>d.getElementById(id),text=id=>$(id+'121').textContent;
 await startReason121(d,win,null,null,{saved,verify:check,live});
 const pick=(id,n)=>{const el=$(id+'121');el.value=String(n);el.onchange()};
 return {text,pick,$};
}
const {text,pick,$}=await open();
assert.equal($('health').textContent,'Lab certificate verified');
const {cases,index,key}=run();
for(const [i,[k,q,v]] of index.entries()){
 pick('filing',k);pick('phrase',q);pick('variant',v);
 assert.deepEqual(JSON.parse(text('input')),cases[i]);
 assert.equal(text('key'),labels[key[i]]);
 assert.equal(text('rule'),labels[data.rows[i][5]]);
 assert.equal(text('verdict'),labels[data.rows[i][4]]);
 assert($('link121').href.endsWith('/'+sources[k].id));
}
for(const [i,rows] of [data.summary,...data.families].entries()){
 pick('group',i);
 assert.deepEqual([...$('totals121').rows].map(r=>r.cells[1].textContent),rows.map(r=>r[1]+'/'+r[0]));
}
assert.equal((await open(unavailable)).$('health').textContent,'Live verification unavailable');
assert.equal((await open(unavailable,unavailable)).$('health').textContent,'Verification failed');
for(const field of ['reviews','scores','corrections'])
 assert.equal((await open(async()=>({...mock,[field]:async()=>[]}))).$('health').textContent,'Live verification unavailable');
console.log('Dashboard checked all 385 cases, 6 result views and 5 unavailable or mismatched responses');
