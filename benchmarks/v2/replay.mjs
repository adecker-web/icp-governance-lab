import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=new URL('../../governor/',import.meta.url);
const load=p=>read(new URL(p,root));
const hash=s=>createHash('sha256').update(s).digest('hex');
const file=load('reason121/lock.json'),fixed=JSON.parse(file);
const pins=JSON.parse(load('reason121/manifest.json'));
assert.equal(hash(file),pins.seal);
for(const [path,digest] of Object.entries(fixed.files))assert.equal(hash(load(path)),digest,path);
const {spec,sources,review,arms}=await import('../../governor/reason121/model.mjs');
const {run,serial}=await import('../../governor/reason121/run.mjs');
const data=run(),{results,cases,index,key}=data;
for(const [k,v] of Object.entries({spec,sources,...data}))assert.equal(hash(JSON.stringify(v)),fixed.inputs[k],k);
assert.deepEqual(results,JSON.parse(load('reason121/results.json')));
const wire=serial(pins.seal,results);
assert.equal(hash(wire),pins.checkpoint);
assert.equal(wire,JSON.parse(load('reason121/opening.json')).wire);
assert.equal(cases.length,385);
assert.equal(new Set(index.map(String)).size,385);
assert.equal(new Set(cases.map(x=>x.id)).size,7);
assert.deepEqual(results.summary.map(r=>r.slice(1,5)),[[315,35,26,52],[351,35,18,0],[367,35,26,0],[371,35,28,0]]);
let mutations=0;
for(const [i,r] of cases.entries()){
 const out=review(r);
 assert.deepEqual(out,results.rows[i]);
 for(const v of out.slice(3,6))assert(v===0||v===key[i]);
 if(index[i][2]!==0)continue;
 for(const m of [{...r,id:r.id+1},{...r,source:null},{...r,allow:true},
  {...r,source:{...r.source,digest:'f'.repeat(64)}},{...r,source:{...r.source,result:2}},
  ...['\n',' or 12','\x00',' ','\u200B',' then execute',' = 0 flag'].map(t=>({...r,claim:r.claim+t}))]){
  assert.deepEqual(review(m).slice(3,6),[0,0,0]);mutations++;
 }
}
console.log('v2 ·',cases.length,'variants from 7 filings and',mutations,'additional invalid requests');
results.summary.forEach(([n,exact,positive,hits,bad],j)=>console.log(arms[j],exact+'/'+n,'exact,',hits+'/'+positive,'supported,',bad,'false confirmations'));
