import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {mission,observed,settled,bills,asUSD,nns,flows,quotes,reconcile,closed,periods} from '../cashflow/audit.mjs';
import {engine,proposal,scan,utilization} from '../cashflow/model.mjs';
import {blocksCsv} from '../cashflow/export.mjs';
import {policy} from '../investigate33/economy.mjs';
import {startCashflow} from '../ui/cashflow.mjs';
const near=(x,y,tol=1e-6)=>assert.ok(Math.abs(x-y)<tol,[x,y].join(' vs '));
assert.deepEqual(observed.map(v=>[v.count,v.blocks,v.full]),[[74,423,5],[156,817,15]]);
assert.equal(new Set(settled.rows.map(r=>r[0])).size,817);
for(const r of closed){
 assert.equal(r.full,['type4','type4_5'].includes(r.type));
 if(r.full)assert.equal(r.other+r.dfinity,'00');
}
assert.equal(periods[0].filter(r=>r.type==='type4_1').length,61);
near(asUSD(observed[0].dfinity),3481.187141804899);
near(asUSD(observed[0].total),22657.997074324594);
near(observed[0].grossShare,.15364055041518576);
assert.equal(quotes().nodes,439);
assert.equal(quotes().dfNodes,317);
for(const mutation of [j=>j.rows.pop(),j=>j.rows.push(j.rows[0]),j=>j.rows[1][3]='123',j=>j.rows[1][2]='unknown']){
 const bad=structuredClone(settled);mutation(bad);assert.throws(()=>reconcile(bad,bills));
}
assert.equal(nns.monthly.length,12);
assert.deepEqual(nns.monthly.map(x=>x.floor),Array(6).fill(10000).concat(Array(6).fill(20000)));
near(mission.decPaid,635771.03515);
near(mission.decDfinity,12116.3936);
near(mission.nominalBudget,18602858.859852426);
near(mission.oldBudget,17019048.86430121);
near(mission.proxy,.0467258515013);
near(utilization,.715148893);
for(const v of flows)near(v.net,v.providers+v.residual-v.burn);
assert.equal(flows[3].awards,null);
near(flows[2].net,944542.43845032);
// Reproduce every originally funded candidate at the published fee resolution.
let funded=0;
for(let product=0;product<3;product++)for(let cents=0;cents<=10000;cents++){
 const before=policy(0,{product,cents}),after=proposal(0,product,cents);
 assert.equal(!!after,!!before);
 if(!before)continue;
 funded++;near(before.first,after.first,.501);near(before.former/1e6,after.former,.000000501);
 near(before.liquid/1e6,after.liquid,.000000501);
}
assert.equal(funded,12491);
const restored=scan(2);
assert.equal(restored.count,0);
near(restored.best.former,.963030405);
assert.equal(restored.best.cents,8054);
const payout=scan(3);
assert.deepEqual([payout.parity.product,payout.parity.cents,payout.best.cents],[1,6700,6973]);
assert.equal(proposal(3,0,6974),null);
for(const share of [0,.1,.5,1])for(const fresh of [0,.2,.8,1])for(const speed of [0,1,2]){
 const s=engine(share,fresh,speed);
 near(s.providers+s.network,s.rent);near(s.extra,s.rent*fresh);
 if(s.horizon)near(s.first,s.horizon.first);
 near(s.first,engine(0,0,speed).first-s.extra/(1.0579*1.32517));
}
assert.equal(engine().agents,71981);
assert.equal(engine(0,1).agents,null);
assert.throws(()=>engine(2,0));
console.log('Reconciled bills, NNS totals, every published candidate and both funding policies.');
const win=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?cashflow'}).window;
const doc=win.document,$=id=>doc.getElementById(id),get=k=>$(k).textContent;
assert.ok(doc.querySelector('a[href="/?cashflow"]'));
startCashflow(doc,win);
assert.match(get('ceDetail'),/15.36%/);assert.match(get('ceHeadline'),/22,658.00/);
assert.match(get('ceKey'),/3,481.19/);assert.match(get('ceStats'),/423/);
$('ceWhen').value='1';$('ceWhen').onchange();assert.match(get('ceStats'),/817/);
assert.equal(blocksCsv(0).trim().split('\n').length,424);
assert.equal(blocksCsv(1).trim().split('\n').length,818);
assert.match(get('ceModel'),/96.30%/);assert.match(get('ceFinding'),/No eligible/);
$('ceCase').value='3';$('ceCase').onchange();assert.match(get('ceModel'),/67.00/);
$('ceNone').click();assert.match(get('ceResult'),/no ICP conversion/);
$('ceAll').click();assert.match(get('ceResult'),/falls/);
$('cePart').click();assert.match(get('ceResult'),/71,981/);
console.log('Dashboard settlement filters, exports, holder corrections and rent sensitivities passed.');
