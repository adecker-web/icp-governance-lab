import assert from 'node:assert/strict';
import {readFileSync as read,existsSync} from 'node:fs';
import {replay,pack,check,exits,worlds,training,horizons,tiersXdr,step,cap,
 ledger,least,select,rank,design} from '../demand/replay.mjs';
import {replay as previous,check as verifyPrevious} from '../optimizer/replay.mjs';
import {digest} from '../economics/format.mjs';
import manifest from '../demand/manifest.json' with {type:'json'};
import {fit} from '../optimizer/replay.mjs';
import {reviewDemand,agentCount,awardScale,commonRange,overlap,valueRank,compareDemand,exportRows} from '../sgm/agent-demand.mjs';
const {lag}=fit();
const paths=['economics/observations.json','optimizer/design.json','optimizer/handover.json','demand/design.json'];
assert.equal(manifest.pins,(await Promise.all(paths.map(p=>digest(read(p))))).join(''));
const study=replay(),prior=previous();
await verifyPrevious(prior);
await check(study);
assert.equal(pack(study).length,810496);
if(existsSync('build/26/native.bin'))assert.deepEqual(Buffer.from(pack(study)),read('build/26/native.bin'));
assert.deepEqual(exits.map(p=>p.id),Array.from({length:27},(_,i)=>i+81));
for(const id of [1,27,54,80,108])assert.throws(()=>ledger(0,id));
assert.throws(()=>ledger(0,81,-1));
let checked=0,unmet=0,unavailable=0;
const round=n=>Math.sign(n)*Math.floor(Math.abs(n)+.5);
// Independent check: physically rerun monthly supply with new sales at
// and below every published boundary. Do not reuse the affine shortcut.
for(const [w,world] of worlds.entries()){
 const ref=ledger(w,0);
 for(const [p,plan] of exits.entries()){
  for(const [h,year] of horizons.entries()){
   const a=study.rows[w][p][h],D=a[5],top=a[6];
   const prev=prior.rows[w][plan.id][h];
   assert.deepEqual([a[7],a[8],a[9]],[prev[8],prev[0],prev[4]]);
   assert.equal(a[12],prior.rows[w][0][h][2]);
   assert.deepEqual(study.tiers[w][p][h][0].slice(0,2),prev.slice(10));
   const base=ledger(w,plan.id,0,year);
   const cache=new Map();
   function run(d){
    if(cache.has(d))return cache.get(d);
    const rows=ledger(w,plan.id,d,year);
    if(!rows)return null;
    const shrink=x=>x.net<=-design.minimumContractionIcp+1e-6;
    const parity=(x,i)=>x.liquid>=ref[i].former&&x.liquid>=ref[i].liquid;
    // Compare the incremental burn and provider flows directly. Subtracting
    // two differences of billion-ICP balances loses precision at exact ties.
    const cover=rows.every((x,i)=>{
     const payments=x.providers-base[i].providers;
     const extraNodes=i?payments/x.rate:payments/12*(11/x.rate+1/lag);
     return x.burn-base[i].burn-extraNodes+1e-6>=world[9]/x.rate;
    });
    const last=rows[year-1];
    assert.ok(rows.every((x,i)=>x.supply>0&&x.earned===0&&x.unpaid===base[i].unpaid));
    const result=[cover,parity(last,year-1),rows.every(parity),shrink(last),rows.every(shrink),
     cover&&rows.every(shrink)&&rows.every(parity)];
    cache.set(d,result);
    return result;
   }
   assert.ok(run(top));
   if(top<cap)assert.equal(run(top+step),null);
   for(let j=0;j<6;j++){
    const n=a[j];
    if(n<0){assert.equal(n,-1);assert.equal(run(top)[j],false);continue;}
    assert.ok(n<=top&&n%step===0);
    assert.equal(run(n)[j],true,JSON.stringify({w,p,h,j,n,a,raw:run(n)}));
    if(n)assert.equal(run(n-step)[j],false);
   }
   if(D<0){unmet++;assert.ok(a.slice(13).every(v=>v===-1));}
   else{
    const exit=ledger(w,plan.id,D,year).at(-1);
    const shared=ledger(w,0,D,year)?.at(-1);
    assert.equal(D,Math.max(a[0],a[2],a[4]));
    assert.deepEqual([a[13],a[14],a[19],a[20],a[21]],
     [exit.net,exit.supply,exit.paid,exit.burn,exit.burn+exit.net].map(round));
    assert.equal(a[18],shared?round(exit.liquid*1e6/shared.former):-1);
    assert.ok(a[15]>=1e6&&a[16]>=1e6&&Math.abs(a[21]-a[20]-a[13])<=1);
    assert.ok(a[22]>=1&&a[22]<=year);
   }
   for(const [t,xdr] of tiersXdr.entries()){
    const row=study.tiers[w][p][h][t];
    assert.equal(row[3],Number(run(xdr)?.[5]??false));
    assert.equal(row[2],xdr>top?-1:round(ledger(w,plan.id,xdr,year).at(-1).net));
   }
   const result=reviewDemand(study,{scenario:w,year,plan:plan.id});
   const other=overlap(result),extra=awardScale(result);
   assert.equal(other===null,D<0);
   if(other){
    assert.ok(other.points[0].passes);
    assert.equal(other.points[100]===null,a[18]===-1);
    if(!other.points[100])unavailable++;
   }
   function matches(d){
    const rows=ledger(w,plan.id,d,year);
    return d>=0&&run(d)?.[5]&&rows.every((x,i)=>{
     const added=x.providers-base[i].providers;
     const cost=i?added/x.rate:added/12*(11/x.rate+1/lag);
     const units=ref[i].earned-(ref[i-1]?.earned??0);
     return x.burn-base[i].burn-cost-world[9]/x.rate+1e-6>=units;
    });
   }
   if(extra.annualXdr===null)assert.ok(!matches(top));
   else{
    assert.ok(matches(extra.annualXdr));
    assert.ok(!matches(extra.annualXdr-step));
   }
   checked++;
  }
 }
 for(const [h] of horizons.entries()){
  const winner=least(study.rows[w],h);
  const values=study.rows[w].map(t=>t[h][5]).filter(n=>n>=0);
  assert.equal(winner,study.cheapest[w][h]);
  if(values.length)assert.equal(study.rows[w][winner-81][h][5],Math.min(...values));
  else assert.equal(winner,-1);
 }
}
assert.equal(checked,2592);
assert.equal(unavailable,36);
assert.equal(unmet,135);
assert.equal(agentCount(26881000),29685);
assert.equal(agentCount(26881000,100,25),118740);
assert.equal(agentCount(-1),null);
assert.equal(agentCount(0),0);
for(const v of [0,NaN,Infinity,-1])assert.throws(()=>agentCount(1000,v));
for(const v of [0,NaN,101,-1])assert.throws(()=>agentCount(1000,1,v));
for(const plan of [0,80,108])assert.throws(()=>reviewDemand(study,{plan}));
assert.throws(()=>reviewDemand(study,{year:6}));
assert.throws(()=>reviewDemand(study,{scenario:-1}));
assert.deepEqual(horizons.map((_,i)=>commonRange(study,i).count),[27,9,0,0]);
const main=reviewDemand(study);
assert.equal(main.plan.id,99);
assert.equal(overlap(main).additionalPercent,19);
assert.equal(awardScale(main).annualXdr,38580000);
assert.equal(valueRank(study,3,3).id,107);
assert.equal(compareDemand(study,main,29684).passing,0);
assert.equal(compareDemand(study,main,29685).leader.id,99);
assert.equal(compareDemand(study,main,42605).leader.id,107);
assert.equal(compareDemand(study,main,42605).overlapPassing,0);
assert.equal(compareDemand(study,main,42605,100,100,81).overlapPassing,27);
assert.equal(compareDemand(study,main,100000000),null);
assert.throws(()=>compareDemand(study,main,0.4));
for(const w of worlds.keys())for(const [h,year] of horizons.entries()){
 const r=reviewDemand(study,{scenario:w,year});
 for(const [t,d] of tiersXdr.entries()){
  const count=agentCount(d);
  const comp=compareDemand(study,r,count,100,100,0);
  assert.equal(comp.annualXdr,d);
  const passed=study.tiers[w].filter(plan=>plan[h][t][3]);
  assert.equal(comp.passing,passed.length);
  assert.equal(comp.overlapPassing,comp.passing);
  if(passed.length)assert.equal(study.tiers[w][comp.leader.id-81][h][t][0],Math.max(...passed.map(x=>x[h][t][0])));
 }
}
const csv=exportRows(study).trim().split('\r\n');
assert.equal(csv.length,2593);
for(const line of csv.slice(1))assert.equal(line.replace(/^"[^"]*"/,'scenario').split(',').length,csv[0].split(',').length);
const facts={line:'Example change',start:0,target:2000,passed:5,failed:1,tests:[0,0,0,0,0],
 before:[1,2,3,4,5,6],after:[1,2,3,4,5,6]};
const technical={facts,output:[1,3,0,0,0,0,37]};
assert.equal(reviewDemand(study,{technical}).call,'Hold');
facts.failed=0;
assert.equal(reviewDemand(study,{technical}).call,'Defer');
assert.equal(study.rows[0][0][3][0],500000);
assert.equal(study.cheapest[17][3],-1);
assert.equal(study.rows[2][18][3][5],26881000);
assert.equal(study.rows[2][18][3][18],799937);
assert.equal(study.picks[3][0][0],88);
assert.equal(study.picks[3][0][1],894447);
// Alter all reserved worlds. No ranking or design qualification may change.
const other=structuredClone(study.tiers);
for(const w of other.slice(training))for(const p of w)for(const h of p)for(const t of h)t.splice(0,4,1,1,1,1);
const alternative=select(other);
for(let h=0;h<4;h++)for(let t=0;t<4;t++){
 const original=study.picks[h][t];
 assert.deepEqual(alternative[h][t],original.map((x,i)=>i===3?8:x));
 assert.ok(original[0]>=81&&original[0]<=107);
 assert.ok(original[4]?original[5]>=81:original[5]===-1&&original[6]===-1);
 assert.equal(rank(other,h,t)[0].id,original[0]);
}
const fake=structuredClone(study);fake.picks[0][0][0]=0;
await assert.rejects(check(fake));
assert.throws(()=>valueRank(fake,0,0));
fake.cheapest[2][3]=0;
assert.throws(()=>reviewDemand(fake));
console.log('Verified',checked,'plan/scenario/horizon rows, six boundaries each,',unmet,'unmet joint targets, 10,368 tier results, controls and reserved-case isolation.');
