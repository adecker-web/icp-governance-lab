import assert from 'node:assert/strict';
import {analyze,inputs,assess,compareSummary,horizons,fit,band,first,cutoff,day} from '../prediction118/model.mjs';
import {outcomes,readyAt,balances,holderDay} from '../prediction118/outcomes.mjs';
import {summarize} from '../prediction118/providers.mjs';
import data from '../prediction118/results.json' with {type:'json'};
import providers from '../prediction118/providers.json' with {type:'json'};
import history from '../behavior117/history.json' with {type:'json'};
const rows=inputs(history,providers);
assert.deepEqual(analyze(rows),data);
assert.deepEqual(compareSummary(data.summary),{both:6,n:252,wins:113,ties:76,losses:63,coverage:209});
assert.deepEqual(rows.at(-1),[24386381629,4368775154,9700585615,1779717123,64,399670624]);
assert.deepEqual(summarize([['a',5,4],['b',0,0]]),[1,5]);
for(const bad of [[],[['a',2,3]],[['a',5,4],['a',1,0]],[['a',-1,0]]])assert.throws(()=>summarize(bad));
for(const edit of [p=>p.records.pop(),p=>p.records[23][0]++,p=>p.algorithm=1,p=>p.records[27][2]=-3]){
 const p=structuredClone(providers);edit(p);assert.throws(()=>inputs(history,p));
}
for(const edit of [h=>h.missing.pop(),h=>h.rows[7][1]+=5,h=>h.rows[70][0]=h.rows[71][0]]){
 const h=structuredClone(history);edit(h);assert.throws(()=>inputs(h,providers));
}
let count=0;
for(const h of horizons)for(let k=0;k<6;k++){
 const x=rows.map(r=>r[k]);
 for(let i=87;i<=353;i+=7){
  const f=fit(x,i,h);
  assert.deepEqual(f,fit(x.slice(0,i+1),i,h));
  const seen=new Set();
  for(const [j,,delta] of f.matches){
   assert(j+h<=i&&x[j+h]-x[j]===delta);
   assert([j-28,j-7,j,j+h].every(t=>x[t]>=0));
   for(let t=j+1;t<=j+h;t++){assert(!seen.has(t));seen.add(t)}
  }
  count++;
 }
 const tests=data.tests.filter(t=>t[0]===k&&t[1]===h);
 assert.equal(tests.length,168/h);
 tests.forEach((r,i)=>assert.equal(r[2],185+i*h));
}
assert.equal(count,702);
// Later levels must not affect a previous point, its baselines or its error range.
const changed=rows.map((r,i)=>i<=255?r:r.map(x=>x+100000));
const other=analyze(changed);
data.tests.forEach((r,i)=>{
 if(r[2]<=255)assert.deepEqual(r.slice(4),other.tests[i].slice(4));
});
const constant=Array(354).fill(50);
for(const h of horizons){
 const m=fit(constant,353,h);
 assert.equal(m.value,50);assert.equal(m.matches[0][0],353-h);
 assert.deepEqual([m.trend,m.raw],[50,50]);
}
assert.throws(()=>fit(constant,354,28));assert.throws(()=>fit(constant,353,15));
assert.throws(()=>band([1],3));assert.deepEqual(band(Array(10).fill(5),3),[0,8]);
assert.deepEqual(assess([10,5,9,7,11],11),[1,6,2,1]);
assert.throws(()=>assess([10,5,9,7,11],1.1));
assert.throws(()=>assess([10,5,9,7,11],-1));
const values=['24386381628863696','4368775153778336','28755156782642032','9.700585615e15','1779717123000000'];
assert.deepEqual(balances(values),rows.at(-1).slice(0,4));
for(const v of ['-1','abc','0.3','1e80',null,123])assert.throws(()=>balances([v,...values.slice(1)]));
await assert.rejects(()=>holderDay(cutoff,async url=>({ok:true,json:()=>({
 [url.split('?')[0].split('/').pop()]:[{metric:{},values:[[cutoff-day,'12345']]}]
})})));
const responses=async(i,y)=>assess(data.forecasts[i].slice(5,10),y);
let requested=0;
for(const h of horizons){
 const days=h+2,scheduled=first+day*(353+days),target=cutoff+h*day;
 const read=a=>async t=>{assert.equal(t,target);requested++;return a};
 const issuer={meta:{seen:scheduled-1},errors:responses};
 assert.equal(readyAt(h),scheduled);
 requested=0;
 const sample=async()=>outcomes(h,issuer,read(rows.at(-1).slice(0,4)),read([64,399670624]));
 assert.equal((await sample()).state,'pending');assert.equal(requested,0);
 issuer.meta.seen=scheduled;
 const result=await sample();
 assert.equal(result.state,'complete');assert.equal(result.rows.length,6);
 assert(result.rows.every(r=>r[3]===0));assert.equal(requested,2);
 const fail=async()=>{throw Error()};
 const incomplete=await outcomes(h,issuer,fail,read([62,382710000]));
 assert.equal(incomplete.state,'partial');assert.equal(incomplete.rows.length,2);
 assert.equal((await outcomes(h,issuer,fail,fail)).state,'unavailable');
 issuer.errors=async()=>[1];await assert.rejects(sample);
}
console.log(count,'cutoff checks, disjoint labels, future mutation, stock identity and prospective timing checks passed');
