import assert from 'node:assert/strict';
import {existsSync,readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {simulate,replay,check,pack,plans,fields,cases,rowAt,choose,goal,services,usd,offer,
        accept,design,prepare,evaluate,months,cut} from '../verification/replay.mjs';
import manifest from '../verification/manifest.json' with {type:'json'};
import {reviewVerification,failures,unitTable,candidates,exportMonths,exportPlans} from '../sgm/agent-verification.mjs';
const files=['economics/observations.json','optimizer/design.json','optimizer/handover.json','demand/design.json',
 'growth/design.json','products/design.json','products/capacity.json','verification/design.json'];
assert.equal(manifest.pins,(await Promise.all(files.map(f=>digest(read(f))))).join(''));
const study=replay();
await check(study);
const record=pack(study);
assert.equal(record.length,1763504);
if(existsSync('build/29/native.bin'))assert.deepEqual(Buffer.from(record),read('build/29/native.bin'));
const near=(a,b,t=1e-5)=>assert.ok(Math.abs(a-b)<t,JSON.stringify([a,b]));
assert.equal(new Set(plans.map(p=>[...p.seats,p.fee,p.investment].join('/'))).size,765);
assert.equal(study.decisions.length,48);
assert.deepEqual(study.decisions,design.fixtures.map(x=>x[7]));
for(const x of design.fixtures)assert.equal(+accept(x),x[7]);
for(const x of [[2,100,29,1,0,100,100],[0,100,29,1,1,2,0],[1,100,29,1,10,1,0],[3,100,29,1,0,0,0],
 [4,100,29,1,1,1,0],[9,100,29,1,0,0,0],[5,100,29,1,200,200,200.5],[],null])assert.equal(accept(x),false);
assert.ok(accept([2,105,29,1,800,101,100]));
assert.equal(goal,49000);
for(const p of plans){
 assert.equal(p.seats.reduce((a,b)=>a+b),goal);
 assert.ok(p.seats.every(n=>n>=0&&n%12250===0));
 assert.ok(p.seats.filter(Boolean).length<=2);
}
for(const w of cases.keys()){
 const table=study.rows[w],p=study.picks[w];
 assert.deepEqual(choose(table),p);
 assert.deepEqual(p.slice(0,5),[-1,0,-1,0,-1]);
 for(const plan of plans){
  const r=rowAt(study,w,plan.id);
  assert.equal(r.eligible,+!failures(r).length);
  assert.equal(r.validSlots,plan.seats.reduce((a,x,i)=>a+((r.buyerMask&r.vendorMask)&(1<<i)?x:0),0));
  assert.equal(r.eligible,0);
  assert.ok(r.freshUsd+r.serviceBurnUsd<=r.grossUsd);
  assert.ok(r.freshCents<=r.computeCents);
  assert.equal(r.scale,+(r.peakPpm<=1000000));
  assert.equal(r.deflation,+(r.maxNetIcp<=-1));
  if(!plan.fee){assert.equal(r.serviceBurnUsd,0);assert.equal(r.deflation,0)}
 }
 for(const id of [1,16,31,33,45,61,76,94,207,552,765]){
  const {history,years,result:r,plan,params}=simulate(id,w);
  assert.deepEqual(fields.map(k=>r[k]),table[id-1]);
  assert.equal(history.length,months);assert.equal(years.length,20);
  for(const [i,h] of history.entries()){
   if(i>0)near(h.supply-history[i-1].supply,h.minted-h.burned);
   assert.ok(h.pool+1e-6>=h.active&&h.active<=goal);
   near(h.active*plan.fee,h.feeBurn);
   near(h.bill,h.active*100);near(h.compute*params.fresh,h.fresh);
   assert.ok(i<cut?h.awards>0:h.awards===0);
   assert.ok(h.redeemed>0&&h.maturity>0&&h.providers>0);
   if(i>=cut){
    near(h.maturity,history[i-1].maturity-h.redeemed);
    assert.ok(h.control>0);
    near(h.rate,params.fx*1.0579);
   }
  }
  for(const y of years){
   const h=history.slice(cut+12*(y.year-1),cut+12*y.year);
   near(y.net,h.reduce((t,m)=>t+m.minted-m.burned,0));
   near(y.surplus,h.reduce((t,m)=>t+(m.fresh+m.feeBurn-.35*m.compute)/usd-m.budget,0));
   assert.ok(y.awards>0);
  }
  assert.equal(r.parity,+years.every(y=>y.useIndex>=Math.max(y.liquid,y.former)));
  assert.equal(r.funded,+years.every(y=>y.surplus>=0));
  assert.equal(r.retained,+history.slice(35).every(h=>h.active+1e-6>=(h.month<48?42605:49000)));
 }
}
const main=simulate(31),q=offer(services[0]);
near(q.value,166.10);near(q.needed,109.9);near(q.saved,156);
near(q.compute,(2592000*(10000+317500/16)+20000*(5e6+1.2e6+2000*512+6e6))*usd/1e12);
assert.equal(unitTable().filter(x=>x.ok).length,5);
assert.deepEqual(candidates(study),{buyer:1,use:31,closest:45});
const fee=simulate(45);
assert.equal(main.result.net1Icp,20853099);assert.equal(main.result.freshUsd,2657042);
assert.equal(fee.result.serviceBurnUsd,41160000);
assert.equal(fee.result.freshUsd,main.result.freshUsd);
assert.equal(fee.result.net1Icp,-4831495);
assert.deepEqual(failures(fee.result),['Holder parity']);
for(let i=0;i<20;i++){
 near(main.years[i].annualPaid,fee.years[i].annualPaid);
 near(main.years[i].annualControl,fee.years[i].annualControl);
}
assert.ok(simulate(45,0,{shared:.73}).result.eligible);
assert.ok(!simulate(45,0,{shared:.74}).result.eligible);
assert.ok(!simulate(45,0,{shared:.73,fx:2}).result.deflation);
const prepaid=simulate(31,0,{fresh:0});
assert.equal(prepaid.result.freshUsd,0);
near(prepaid.history[48].providers,main.history[48].providers);
assert.equal(exportPlans(study).trim().split('\n').length,6121);
assert.equal(exportMonths(main).trim().split('\n').length,289);
assert.throws(()=>evaluate(1,prepare(),false,-1));
for(const x of [{fx:0},{fresh:1.01},{labor:NaN},{prevention:-1},{other:0}])assert.throws(()=>prepare(0,x));
assert.throws(()=>simulate(0));assert.throws(()=>simulate(1,8));
const fake=structuredClone(study);fake.rows[0][0][0]++;
await assert.rejects(check(fake));fake.picks[0][0]=1;assert.throws(()=>reviewVerification(fake));
const decision=structuredClone(study);decision.decisions[0]=0;await assert.rejects(check(decision));
const facts={line:'Example change',start:0,target:2000,passed:5,failed:1,tests:[0,0,0,0,0],
 before:[1,2,3,4,5,6],after:[1,2,3,4,5,6]};
const technical={facts,output:[1,3,0,0,0,0,37]};
assert.equal(reviewVerification(study,{technical}).call,'Hold');
facts.failed=0;
assert.equal(reviewVerification(study,{technical}).call,'Defer');
console.log('Verified 6,120 results, 48 examples, 88 full ledgers, fees, buyer thresholds, limits and technical holds.');
