import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {audit,capture,closes,unpack,json} from '../evidence/archive.mjs';
import {match,inspect,evaluate} from '../evidence/score.mjs';
import {verify} from '../evidence/api.mjs';
import {summarize,risk} from '../evidence/metrics.mjs';
import {history} from '../evidence/history.mjs';
import {evaluate as score9,params} from '../predict/score.mjs';
import {DAY,END} from '../trial/core.mjs';
const load=f=>JSON.parse(read(f,'utf8'));
const opening=load('evidence/reports/opening.json');
const report=await audit(opening);
assert.equal(report.examples.length,6);assert.equal(report.rows.length,0);
const {ev,p9}=unpack(opening);
const row=id=>ev.items.find(x=>Number(x.id)===id);
const a=row(144973),missing=row(145501);
assert.equal(Number(missing.absent),1);
assert.throws(()=>inspect({...missing,members:missing.nodes}),/roster/);
assert.throws(()=>inspect({...a,stateRisk:2}),/probability/);
assert.throws(()=>inspect({...a,combinedReverse:0}),/adjustment/);
await assert.rejects(verify({...a,title:a.title+'!'},false),/match/);
await assert.rejects(verify({...missing,absent:0},false),/match/);
await assert.rejects(verify({...a,call:'Reject'},true),/match/);
const sum=summarize(history);
assert.deepEqual(sum.failure.results.map(m=>[m.hit,m.falseAlarms,m.missed]),[[0,0,3],[1,0,2],[3,0,0],[3,1,0]]);
assert.equal(sum.failure.n,283);assert.equal(sum.reversal.n,58);
assert.equal(sum.reversal.incidents,1);
assert.equal(sum.failure.changes,1);assert.equal(sum.failure.hurt,1);
assert.equal(history.find(x=>x.id==='145501').failure.prob[1],22);
assert.equal(sum.reversal.results[1].brier,params.validation.rollback.brier);
assert.equal(history.find(x=>x.id==='144987').failure.prob[3],501);
assert.equal(risk(0,{stance:1,margin:200}),0);
assert.equal(risk(9990,{stance:1,margin:200}),9999);
assert.throws(()=>summarize([{failure:{prob:[1,2,0,4],y:1,ready:true}}]),/Incomplete/);
// The following synthetic clock and validator only exercise score boundaries.
// Production capture, exports, browser and real opening checks require all signatures.
const t=Number(ev.h.opened)+600,end=t+100*DAY;
const common={id:900000n,example:false,initial:1,issued:t+8,seen:t+7,filed:t,deadline:t+240,decided:t+60,
 executed:t+65,failed:0,early:[],slow:[],status:4,prior:{...a.prior,read:t+8,version:55,changed:t-8000}};
const x={...a,...common,stateRisk:1,reverse:195,combined:1,combinedReverse:195,score:{...a.score,at:t+22}};
const source=load('predict/reports/opening.json').items.find(y=>Number(y.id)===144973);
const z={...source,...common,observedDecision:t+63,resolvedAt:t+67,score:{...source.score,at:t+20},
 chance:params.live.table[Number(source.index)],roll:params.live.roll[2],budget:p9.h.budget};
const evt={id:900001n,at:t+DAY,seen:t+DAY+3,pair:{...a.requested,bp:0},failure:false};
const eh={...ev.h,clock:end,lastScan:end,lastRoster:end};
const ph={...p9.h,clock:end,lastScan:end,through:end,budget:{...p9.h.budget,at:end},alerts:[evt]};
const stamper=(v,slow)=>slow?t+26:t+11;
async function test({cut=end,one=x,two=z,sign=stamper,prior=stamper,h=ph}={}){
 const reference=await score9({h,items:two?[two]:[]},cut,prior);
 return match({h:eh,items:one?[one]:[]},reference,cut,sign);
}
const r=await test();
assert.equal(r.matched,1);assert.equal(r.summary.failure.n,1);assert.equal(r.summary.reversal.n,1);
assert.deepEqual(r.rows[0].failure.prob,[39,z.chance,1,1]);
assert.equal(r.summary.reversal.results[0].events,1);
assert.equal((await test({cut:t+60+7*DAY})).summary.failure.n,0);
assert.equal((await test({cut:t+65+7*DAY})).summary.reversal.n,0);
assert.equal((await test({cut:t+66+7*DAY})).summary.reversal.n,1);
assert.equal((await test({cut:t+25})).matched,0);
assert.equal((await test({sign:()=>t+60})).matched,0);
assert.equal((await test({sign:(x,slow)=>slow?t+60:t+11})).matched,0);
assert.equal((await test({prior:()=>0})).matched,0);
assert.equal((await test({prior:()=>t+60})).matched,0);
assert.equal((await test({one:{...x,deadline:t+26}})).matched,0);
assert.equal((await test({one:{...x,decided:t+61}})).matched,0);
assert.equal((await test({h:{...ph,loss:t+200}})).summary.reversal.n,0);
assert.equal((await test({one:null})).missing[0],'900000');
assert.equal((await test({two:null})).matched,0);
const reject={status:2,executed:0,failed:0};
assert.equal((await test({one:{...x,...reject},two:{...z,...reject}})).summary.failure.n,0);
const fail={status:5,executed:0,failed:t+64};
const f=await test({one:{...x,...fail},two:{...z,...fail}});
assert.equal(f.summary.failure.results[2].missed,1);assert.equal(f.summary.reversal.n,0);
const noProof=await evaluate({ev:{h:eh,items:[x]},p9:{h:ph,items:[z]}});
assert.equal(noProof.matched,0);
for(const [k,sec] of closes.entries()){
 const now=sec+600;
 const snapshot=await capture({ev:{h:{...eh,clock:now},items:[x]},p9:{h:{...ph,clock:now},items:[z]}},k+1);
 const checked=await audit(JSON.parse(json(snapshot)));assert.equal(checked.matched,0);
}
assert.equal(closes.at(-1),END+7*DAY);
console.log('Checked 14 reporting cutoffs, six live replays, calibration, exclusions, tampering, late receipts and matched outcomes.');
