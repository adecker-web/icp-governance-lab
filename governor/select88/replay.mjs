// Cross-check Python's scoring against the independent Phase 87 Registry reader.
import {releaseOutcome} from '../forecast87/panel.mjs';
import {first,close,panel} from './panel.mjs';
import {load} from './io.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import saved from './panel.json' with {type:'json'};
const [train,fresh,replay]=panel();
assert.deepEqual({train,fresh,replay},saved);
const outcomes=load('independent').labels;
const files=JSON.parse(readFileSync('build/78/writes.json'));
const {seeds}=JSON.parse(readFileSync('build/78/seeds.json'));
const ns=t=>BigInt(t)*1_000_000_000n;
for(const r of [...fresh,...replay]){
 const z=outcomes.find(a=>a.id===r.id);
 assert.deepEqual(z.daily,r.day.map(([j])=>releaseOutcome(first(r.filed)+j*86400,r.version)));
 const adopted=seeds.some(seed=>{
  let v=seed.state?.revision;
  return files.some(w=>{
   if(w.key!==seed.key)return false;
   const p=v;v=w.state?.revision;
   return p&&p!==r.version&&v===r.version&&BigInt(w.ns)>ns(r.filed)&&BigInt(w.ns)<=ns(close(r.filed));
  });
 });
 assert.equal(z.y,Number(adopted));
}
console.log('Two registry implementations agree for all 25 adoption and 525 timing labels.');
