import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {sources,run} from '../../governor/trace123/run.mjs';
import {predict} from '../../governor/trace123/reader.mjs';
import {preflight,publication,transition,sameModule,evaluate,serial} from '../../governor/trace123/model.mjs';
const home=new URL('../../governor/',import.meta.url);
const load=p=>read(new URL(p,home));
const hash=v=>createHash('sha256').update(v).digest('hex');
const json=p=>JSON.parse(load('trace123/'+p+'.json'));
const lock=json('lock'),pins=json('manifest');
assert.equal(hash(load('trace123/lock.json')),pins.seal);
for(const [p,want] of Object.entries(lock.files))assert.equal(hash(load(p)),want,p);
const {grids,results}=run(),{filings,observations:o,releases}=sources;
for(const [k,v] of Object.entries({sources,grids,results}))assert.equal(hash(JSON.stringify(v)),lock.inputs[k]);
assert.deepEqual(results,json('results'));
assert.equal(hash(serial(pins.seal,results)),pins.checkpoint);
assert.deepEqual(predict(filings),JSON.parse(load('../benchmarks/v4/predictions.json')));
assert.deepEqual(filings.filter(r=>r.id<=139000),JSON.parse(load('../benchmarks/v4/training.json')));
assert.deepEqual(results.summary,[[73,73,73,50,72,49,1,67,44,43,67,1,66],
 [22,22,22,22,22,22,0,21,21,21,21,0,21],[50,35,34,26,0,2]]);
const bad='a'.repeat(64);
let trials=0;
function block(flag){assert(!flag,'unexpected confirmation');trials++}
for(const [i,r] of results.files.entries()){
 const f=filings[i],{nns:n,library:w}=o.programs[i],b=releases[i];
 if(r[12]===1){
  for(const replacement of [null,{...n,id:0},{...n,role:0},{...n,digest:bad},{...n,declared:bad},{...n,bytes:0},
       {...n,skip:!f.skip},{...n,source:f.id+1},{...n,action:'Motion'},{...n,title:f.title+'?'}])
   block(preflight(f,replacement,b)[2]===1);
  for(const replacement of [null,{...b,id:0},{...b,file:'invalid'},{...b,expected:bad},{...b,revision:'f'.repeat(40)},{...b,manifest:null}])
   block(preflight(f,n,replacement)[2]===1);
 }
 if(r[6]===1)for(const replacement of [null,{...w,source:0},{...w,role:0},{...w,digest:bad},{...w,bytes:0}])
  block(publication(f,replacement)===1);
 if(r[8]>0){
  const a=o.steps[r[8]-1],b=o.steps[r[8]],t=b.slice();
  t[f.role%6]=bad;
  for(const steps of [[a],[a,a],[a,t],[a,b,a,b],[b,a]])block(transition(f,steps)[0]>0);
 }
 if(r[13]){
  for(const k of [4,5,6,9]){
   const row=grids.programs[i].slice();row[k]=0;
   block(evaluate({programs:[row],machines:[],cases:[]}).files[0][13]===1);
  }
 }
}
for(const m of o.machines)for(const f of filings)if(sameModule(f,m)){
 for(const change of [{id:null},{role:0},{hash:null},{hash:bad}])block(sameModule(f,{...m,...change}));
}
const [a,b]=[137919,137920].map(i=>filings.find(f=>f.id===i));
assert.equal(a.title,b.title);assert.equal(a.role,b.role);assert.notEqual(a.hash,b.hash);
assert.deepEqual(results.files.filter(f=>[137919,137920].includes(f[0])).map(r=>r[12]),[-1,1]);
assert.deepEqual(sources.comparison.rows.map(r=>[r.equalsGovernance,r.equalsRoot]),[[true,false],[true,false],[false,true]]);
assert.equal(sources.comparison.sameFiledBytes,true);
assert.equal(sources.comparison.differentRoot,true);
assert.equal(trials,1761);
console.log('v4 · 73 filings, 44 complete publication traces, 34 installed matches,',trials,'negative checks passed.');
