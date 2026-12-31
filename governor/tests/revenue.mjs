import assert from 'node:assert/strict';
import {readFileSync as read,existsSync} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {replay,pack,check,plans,opening,cases,rowAt,annual,monthly,products,valuation,unlock,usd} from '../revenue/replay.mjs';
import {coverage,exportPlans,exportYears,reconcile,reviewRevenue} from '../sgm/agent-revenue.mjs';
import {verify} from '../revenue/receipt.mjs';
import receipt from '../revenue/receipt.json' with {type:'json'};
import manifest from '../revenue/manifest.json' with {type:'json'};
import summary from '../verification/summary.json' with {type:'json'};
import prices from '../demand/design.json' with {type:'json'};
const files=['economics/observations.json','optimizer/design.json','optimizer/handover.json','demand/design.json',
 'growth/design.json','products/design.json','products/capacity.json','verification/design.json','revenue/design.json'];
assert.equal(manifest.pins,(await Promise.all(files.map(f=>digest(read(f))))).join(''));
assert.equal(usd,prices.usdPerXdr);
for(const [name,i,compute,outside] of products){
 const prior=summary.products[i];assert.equal(name,prior.name);assert.ok(prior.ok);
 assert.equal(compute,prior.compute);assert.ok(Math.abs(100-prior.contribution-compute-outside)<1e-9);
}
const s=replay();await check(s);
const record=pack(s);
assert.equal(record.length,1843008);
if(existsSync('build/30/native.bin'))assert.deepEqual(Buffer.from(record),read('build/30/native.bin'));
assert.equal(new Set(plans.map(p=>[p.product,p.fee,p.route].join('/'))).size,492);
const near=(x,y,t=1e-5)=>assert.ok(Math.abs(x-y)<t,JSON.stringify({x,y}));
for(let w=0;w<cases.length;w++){
 for(const p of plans){
  const r=rowAt(s,w,p.id),m=monthly(w,p);
  near(m.net,m.captured+m.margin+m.outside+m.overhead+m.compute);
  near(m.captured,m.paidNode+m.paidAI+m.retired+m.reserve);
  near(m.nodeCost+m.aiCost,m.paidNode+m.paidAI+m.shortfall);
  assert.ok(m.fresh<=m.compute&&m.shortfall>=-1e-7&&m.retired*m.reserve===0);
  assert.doesNotMatch(reviewRevenue(r),/Proceed/);
  if(r.valid===-1){
    assert.equal(annual(w,r.id).length,0);assert.ok(s.rows[w][r.id].slice(1).every(x=>x===0));
    continue;
  }
  assert.equal(r.valid,+m.valid);
  assert.equal(r.shortfall===0,m.shortfall<1e-6);
  near(r.old1+r.node1+r.ai1-r.burn1,r.exitNet1,3);
  near(r.burn1,12*(opening.fee+(opening.nonfee+(m.fresh+m.retired)/usd)/m.x),.501);
  assert.ok(r.redeemed1>0&&r.redeemed1<r.awards1);
  if(r.shortfall===0)assert.equal(r.node1+r.ai1,0);
  if(p.route&&m.retired===0){
    const reserved=rowAt(s,w,p.id-1);
    if(reserved.valid!==-1)assert.equal(r.supply20,reserved.supply20);
  }
  if(r.valid!==1)continue;
  const years=annual(w,r.id);
  assert.equal(years.length,20);
  assert.equal(years.filter(y=>y.change<0).length,r.yearsDown);
  near(r.liquid20/1e6,years.at(-1).matchedClaims/years.at(-1).exitClaims,1e-6);
  near(r.staker20/1e6,r.liquid20/1e6/(1+years.at(-1).earned/opening.locked),1.1e-6);
  // Each redemption moves from unpaid maturity into issued ICP with no new claim.
  near(years[0].exitClaims,opening.supply+opening.legacy+opening.pending+r.node1+r.ai1-r.burn1,2);
 }
 for(const [i,pick] of s.picks[w].slice(0,4).entries()){
  const options=plans.map(p=>rowAt(s,w,p.id)).filter(r=>r.valid===1&&!r.shortfall&&(!(i%2)||r.yearsDown===20));
  if(!options.length){assert.equal(pick,-1);continue}
  const chosen=rowAt(s,w,pick);
  assert.ok(options.some(r=>r.id===pick));
  assert.equal(chosen[i<2?'fee':'supply20'],Math.min(...options.map(r=>i<2?r.fee:r.supply20)));
 }
}
assert.deepEqual(s.picks[0],[227,407,161,161,438,250,97]);
assert.deepEqual(s.picks[1].slice(0,4),[-1,-1,-1,-1]);
assert.deepEqual(s.picks[11].slice(0,4),[-1,-1,-1,-1]);
const base=rowAt(s,0,407),none=rowAt(s,1,0),hold=rowAt(s,0,406);
assert.equal(base.gross,58800000);assert.equal(base.captured,22932000);assert.equal(hold.reserve,base.retired);
assert.ok(hold.exitNet1>0&&base.exitNet1<0&&base.stakeNet1<base.exitNet1);
assert.equal(base.crossover,17);assert.equal(none.crossover,17);
near(base.exitNet1+(base.retired/(opening.spot*usd)),hold.exitNet1,2);
assert.equal(none.gross+none.captured,0);assert.equal(none.old1,base.old1);
assert.ok(none.awards1>1.4e7&&none.exitNet1>none.stakeNet1&&none.supply20<none.stake20);
assert.equal(base.node1+base.ai1,0);
near(valuation(base,valuation(base).parity).staker,1);
near(unlock(.9,.5,.05).balance,0);
assert.equal(unlock(1,1,0).sell,0);
assert.equal(unlock(0,1,0).sell,opening.locked);
assert.throws(()=>unlock(1.1,0,0));assert.throws(()=>valuation(base,-1));
const best=coverage(s)[0];assert.equal(best.id,281);assert.deepEqual(best.missed,[1,4,11]);
const ledger={supply:830,issued:35,burn:12,close:853,receipts:200,refunds:0,paid:140,retired:60,reserve:0};
assert.equal(reconcile(ledger),'Defer to reviewers');
assert.equal(reconcile({...ledger,refunds:null}),'Defer');
for(const patch of [{close:843},{reserve:60},{refunds:30},{refunds:null,close:843},{retired:-1},{paid:1.2},{burn:NaN}])
 assert.equal(reconcile({...ledger,...patch}),'Hold');
assert.equal(exportPlans(s).trim().split('\n').length,5905);
assert.equal(exportYears(0,407).trim().split('\n').length,21);
await verify(receipt,s,true);
await assert.rejects(verify({...receipt,canister:'wrong'},s,true));
await assert.rejects(verify({...receipt,study:'00'},s,true));
s.rows[0][407][22]++;
await assert.rejects(check(s));await assert.rejects(verify(receipt,s,true));
console.log('5,904 rows, allocation, matched stocks, held claims, seller bounds, selection, stress, exports and tampering checked.');
