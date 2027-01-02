// Network-free, read-only replay. Verify all fixed inputs and rescore every projection.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {run,sources} from '../../governor/scale126/run.mjs';
import {score} from '../../governor/scale126/score.mjs';
import {serial,decide} from '../../governor/scale126/model.mjs';
import {facts} from '../../governor/scale126/gate.mjs';
import {forecast,window30} from '../../governor/scale126/forecast.mjs';
const base=new URL('../../governor/',import.meta.url);
const file=p=>read(new URL(p,base));
const json=p=>JSON.parse(file(p+'.json'));
const hash=b=>createHash('sha256').update(b).digest('hex');
const pin=json('scale126/manifest'),lock=json('scale126/lock');
assert.equal(pin.seal,hash(file('scale126/lock.json')));
for(const [p,h] of Object.entries(lock.files))assert.equal(hash(file(p)),h,p);
assert.equal(sources.seed,lock.commits[3]);
assert.deepEqual(score(),sources.predictions);
const {grids,results}=run();
for(const [k,v] of Object.entries({sources,grids,results}))assert.equal(hash(JSON.stringify(v)),lock.inputs[k]);
assert.deepEqual(results,json('scale126/results'));
assert.equal(hash(serial(pin.seal,results)),pin.checkpoint);
assert.deepEqual(results.summary,[[22,1,3,10,3,10,3,10,3,10,9,22,22,22],
 [21,6,519678912,635669358,535273673],[384,96],[160,0,256,64],[0,32,64,192],
 [0,44,52,204],[0,96,0,384],[27,22,17,19,3,2]]);
const filings=json('trace123/filings'),programs=json('rebuild124/programs');
const path=json('trace123/observations').steps;
const {inputs,measurements,cutoff}=sources;
assert.equal(new Set(inputs.map(p=>p.id)).size,50);
assert.deepEqual(inputs.filter(r=>r.split==='control').map(r=>r.id),[137919]);
for(const r of inputs){
 const action=filings.find(x=>x.id===r.id);
 assert.equal(action.role,r.role);
 assert.equal(action.hash,programs.find(x=>x.id===r.id).digest);
 if(r.index){
  assert.equal(path[r.index-1][r.role-1],r.prior);
  assert.equal(path[r.index][r.role-1],action.hash);
 }
 if(r.split==='fit')assert(r.id<139000&&r.match===1);
 if(r.split==='test')for(const m of [0,1])assert(!inputs.some(t=>t.split==='fit'&&t.prompts[m]===r.prompts[m]));
}
const current=inputs.filter(t=>t.index);
assert.equal(current.length,43);
assert.equal(current.at(-1).index,path.length-1);
assert.equal(results.paths.length,current.filter(r=>r.split==='test'&&r.executed+window30<=cutoff).length);
for(const [id,role,index,changed,y,n1,d1,n2,d2,n3,d3] of results.paths){
 const r=inputs.find(t=>t.id===id);
 const prior=current.filter(t=>t.executed+window30<r.opened);
 const label=p=>+current.some(q=>q.role===p.role&&q.executed>p.executed&&q.executed<=p.executed+window30);
 const count=rows=>[rows.filter(label).length,rows.length];
 assert.equal(y,label(r));assert.equal(index,r.index);
 assert.deepEqual([n1,d1],count(prior));
 assert.deepEqual([n2,d2],count(prior.filter(p=>p.role===role)));
 assert.deepEqual([n3,d3],count(prior.filter(p=>+p.interfaceChanged===changed)));
}
assert.throws(()=>forecast(current.slice(1),cutoff));
const last=current.at(-1),end=last.executed+window30;
assert.equal(forecast(inputs,end).length,forecast(inputs,end-1).length+1);
for(let i=0;i<384;i+=12){
 const rows=results.tests.slice(i,i+12);
 assert.deepEqual(rows[6].slice(4),rows[7].slice(4));assert.notEqual(rows[6][3],rows[7][3]);
 assert.equal(rows[8][9],1);assert.equal(rows[9][9],-1);
 assert.equal(rows[1][4],0);assert.equal(rows[2][4],-1);
 assert.equal(rows[3][5],-1);assert.equal(rows[4][5],0);assert.equal(rows[5][6],-1);
}
for(const a of [-1,0,1])for(const p of [-1,0,1])for(const c of [-1,0,1])for(const r of [0,1]){
 const b=Math.min(a,p,c);
 assert.deepEqual(decide(a,p,c,r),[b,Math.min(r,b)]);
}
for(const x of [null,NaN,2,1.1,'1',undefined])assert.deepEqual(decide(x,1,1,1),[]);
assert.deepEqual(facts({kind:'motion',executes:true,terms:'policy'},1),[-1,0,0,1]);
assert.equal(measurements.first.needed,measurements.rows[1].heap);
assert.equal(measurements.commit,lock.commits[2]);
assert.deepEqual(results.extra,[[8256,562217088,2249981952,65,14097365575,116128500404,29394087836],
 [11200,1026480000,4107272192,79,25852172515,212553329844,53666718792]]);
for(const r of measurements.rows){
 assert.equal(r.cost.filter(x=>x[0]===1).length,2);
 assert.equal(r.cost.filter(x=>x[0]===11).length,2);
 assert(r.cost.every(x=>x[0]>=0&&x[0]<=11));
}
console.log('v7 verified two capacity traces, 2,400 logits, 21 dated outcomes and 384 synthetic cases');
