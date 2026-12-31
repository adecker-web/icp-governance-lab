import assert from 'node:assert/strict';
import {existsSync,readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {simulate,replay,check,pack,plans,fields,cases,rowAt,choose,goal,services,usd,quote,
        prepare,evaluate,months,tariff} from '../products/replay.mjs';
import manifest from '../products/manifest.json' with {type:'json'};
import {reviewProducts,failures,conversion,transfer,direct,reprice,rerank,checkly,reserve,exportMonths,exportPlans} from '../sgm/agent-products.mjs';
const files=['economics/observations.json','optimizer/design.json','optimizer/handover.json','demand/design.json',
 'growth/design.json','products/design.json','products/capacity.json'];
assert.equal(manifest.pins,(await Promise.all(files.map(f=>digest(read(f))))).join(''));
const study=replay();
await check(study);
const record=pack(study);
assert.equal(record.length,1791072);
if(existsSync('build/28/native.bin'))assert.deepEqual(Buffer.from(record),read('build/28/native.bin'));
const near=(a,b,t=1e-5)=>assert.ok(Math.abs(a-b)<t,JSON.stringify([a,b]));
assert.equal(new Set(plans.map(p=>[...p.seats,p.investment].join('/'))).size,756);
assert.equal(goal,49000);
for(const p of plans){
 assert.equal(p.seats.reduce((a,b)=>a+b),goal);
 assert.ok(p.seats.every(n=>n>=0&&n%9800===0));
}
for(const w of cases.keys()){
 const table=study.rows[w],selected=study.picks[w];
 assert.deepEqual(choose(table),selected);
 assert.deepEqual(selected.slice(0,3),w===0?[377,2,-1]:[-1,0,-1]);
 for(const p of plans){
  const r=rowAt(study,w,p.id);
  assert.equal(r.eligible,+!failures(r).length);
  assert.equal(r.qualified,p.seats.reduce((a,x,i)=>a+((r.buyerMask&r.vendorMask)&(1<<i)?x:0),0));
  assert.equal(r.eligible,+(w===0&&[376,377].includes(p.id)));
  assert.ok(r.freshUsd<=r.grossUsd);
  assert.ok(r.freshCents<=r.cyclesCents);
  assert.equal(r.scale,+table[p.id-1].slice(6,12).every(x=>x<=1000000));
  assert.equal(r.deflation,+(r.maxNetIcp<=-1));
 }
 for(const id of [1,97,200,309,376,377,378,655,756]){
  const {history,years,result:r}=simulate(id,w);
  assert.deepEqual(fields.map(k=>r[k]),table[id-1]);
  assert.equal(history.length,months);assert.equal(years.length,20);
  for(const [i,h] of history.entries()){
   if(i>0)near(h.supply-history[i-1].supply,h.minted-h.burn);
   assert.ok(h.bill>=h.freshUsd&&h.cyclesUsd>=h.freshUsd-1e-6);
   assert.ok(i<48?h.award>0:h.award===0);
   assert.ok(h.converted>0&&h.unpaid>0&&h.nodesXdr>0);
   if(i>=48){
    near(h.unpaid,history[i-1].unpaid-h.converted);
    assert.ok(h.refSupply>0);
   }
  }
  for(const y of years){
   const h=history.slice(48+12*(y.year-1),48+12*y.year);
   near(y.net,h.reduce((t,m)=>t+m.minted-m.burn,0));
   near(y.surplus,h.reduce((t,m)=>t+m.freshUsd/usd-.35*m.cyclesUsd/usd/tariff-m.budgetXdr,0));
   assert.ok(y.awards>0);
  }
  assert.equal(r.parity,+years.every(y=>y.paidIndex>=Math.max(y.liquid,y.former)));
  assert.equal(r.funded,+years.every(y=>y.surplus>=0));
 }
}
const main=simulate(377),q=main.quotes[1];
const http=38417600+650*(2000+262144)+3900*500+1e6+9490*2048;
near(q.charge,(2592000*(10000+317500/16)+86400*(5e6+1.2e6+2000*512+6e6+3*http))/1e12*1.32517*1.1);
assert.equal(services[1].alternativeUsd,Math.round(.0012*86400*100)/100);
near(q.margin,7.376945);near(q.requiredMinutes,16.32);
near(main.calls,4900);near(main.load[4],1225);near(main.load[3],9.5703125);
assert.equal(main.result.active48,49000);assert.equal(main.result.lowExit,45137);
assert.equal(main.result.net1Icp,-1920984);assert.equal(main.result.freshUsd,52698356);
assert.equal(main.result.awardMatch,1);
for(const a of services){
 const d=direct(a);
 near(quote(a,{volume:d.scale}).charge,100);
}
const fx=conversion(main);
near(fx.maximumRateMultiple,1.260938);
assert.equal(fx.firstNetAtDouble,2720426);
assert.equal(fx.limitingYear,1);
near(transfer(q).upstreamGiB,822.65625);
assert.ok(transfer(q).marginAtCent<0);
const smaller=reprice({kib:64});
near(smaller.quotes[1].charge,41.33788);
assert.equal(rerank(smaller)[0],-1);
const alt=checkly().alt;
near(alt,67.2);
assert.equal(rerank(reprice({alt}))[0],-1);
assert.equal(rerank(reprice({alt,minutes:53}))[0],377);
const cushion=reserve();
assert.ok(cushion.low>=goal&&cushion.previous<goal);assert.equal(cushion.goal,53194);
const none=simulate(377,0,{fresh:0});
assert.equal(none.result.freshUsd,0);assert.equal(none.result.funded,0);
assert.equal(none.result.grossUsd,58800000);assert.equal(none.result.deflation,0);
near(none.history[48].nodesXdr,main.history[48].nodesXdr);
assert.ok(simulate(377,0,{fresh:.95}).result.eligible);
assert.ok(!simulate(377,0,{fresh:.94}).result.eligible);
assert.equal(exportPlans(study).trim().split('\n').length,6049);
assert.equal(exportMonths(main).trim().split('\n').length,289);
assert.throws(()=>evaluate(1,prepare(),false,[49000]));
for(const x of [{headroom:0},{fresh:1.01},{volume:NaN},{timeCredit:-1},{other:0}])assert.throws(()=>prepare(0,x));
assert.throws(()=>simulate(0));assert.throws(()=>simulate(1,8));
const fake=structuredClone(study);fake.rows[0][0][0]++;
await assert.rejects(check(fake));fake.picks[0][0]=-1;assert.throws(()=>reviewProducts(fake));
const facts={line:'Example change',start:0,target:2000,passed:5,failed:1,tests:[0,0,0,0,0],
 before:[1,2,3,4,5,6],after:[1,2,3,4,5,6]};
const technical={facts,output:[1,3,0,0,0,0,37]};
assert.equal(reviewProducts(study,{technical}).call,'Hold');
facts.failed=0;
assert.equal(reviewProducts(study,{technical}).call,'Defer');
console.log('Verified 6,048 product results, 72 full ledgers, workload pricing, capacity, alternative prices and technical holds.');
