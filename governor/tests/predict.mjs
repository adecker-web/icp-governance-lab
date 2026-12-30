import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {DAY,END,SETTLE} from '../trial/core.mjs';
import {audit,capture,deadlines,label,stringify,unpack} from '../predict/archive.mjs';
import {evaluate,inspect,observation,changes,economic,params,CLOSE} from '../predict/score.mjs';
import {verify,FIT} from '../predict/api.mjs';
const hash=file=>createHash('sha256').update(read('predict/'+file)).digest('hex');
assert.equal(hash('model.json'),FIT);
assert.equal(hash('frame.csv'),params.source);
const snapshot=JSON.parse(read('predict/reports/opening.json','utf8'));
await audit(snapshot);
const {h,items}=unpack(snapshot),get=id=>items.find(x=>String(x.id)===String(id));
const a=get(144973),b=get(144987);
assert.equal(snapshot.report.totals.seen,0);
assert.equal(snapshot.report.rows.find(x=>x.id==='144973').watch[0].hours,22.52);
assert.notEqual(a.prompt,b.prompt);
assert.equal(new Set(items.filter(x=>x.engine).map(x=>x.prompt)).size,5);
assert.throws(()=>inspect({...a,call:'Reject'}),/decision/);
assert.throws(()=>inspect({...a,roll:'987'}),/forecast/);
assert.throws(()=>inspect({...a,recentFailure:Number(a.filed)+1}),/future/);
await assert.rejects(verify({...a,evidence:a.evidence+'!'},false),/match/);
await assert.rejects(verify({...a,call:'Reject'},true),/match/);
await assert.rejects(verify({...a,early:a.slow},false),/match/);
assert.equal(await verify({...a,early:[]},false),0);
assert.equal(params.validation.affectedPairs,1);
assert.equal(params.live.n,4140);
assert.equal(params.live.rollN,83);
assert.equal(params.live.failures,16);
assert.equal(params.live.rollEvents,2);
assert.equal(params.validation.failure.n,1064);
assert.equal(params.validation.rollback.n,58);
assert.ok(params.validation.failure.brier>params.validation.failure.baseline);
assert.ok(params.validation.rollback.brier>params.validation.rollback.baseline);

// A synthetic clock exercises strict timing boundaries and exclusions only.
// Signature checks above use the real receipts. Synthetic rows can never pass them.
const t=Number(h.opened)+600;
const x={...a,id:900000n,example:false,initial:1,issued:t+8,seen:t+7,filed:t,deadline:t+240,decided:t+60,observedDecision:t+63,
  executed:t+65,failed:0,resolvedAt:t+67,early:[],slow:[],score:{...a.score,at:t+20},status:4,
  chance:params.live.table[Number(a.index)],roll:params.live.roll[2],
  prior:{...a.prior,read:t+8,version:55,changed:t-8000},budget:h.budget};
const evt={id:900002n,at:t+DAY,seen:t+DAY+5,pair:b.requested,failure:false};
const end=t+100*DAY;
const hd={...h,clock:end,through:end,lastScan:end,budget:{...h.budget,at:end},alerts:[evt]};
const data={items:[x],h:hd};
const stamp=async(v,slow)=>slow?t+27:t+12;
const test=(cut=end,y=x,f=stamp)=>evaluate({h:hd,items:[y]},cut,f);
assert.equal((await evaluate(data)).totals.timely,0);
assert.equal((await test(t+8)).rows.length,0);
assert.equal((await test(t+20)).rows[0].critic,'Pending');
assert.equal((await test(t+63)).rows[0].outcome,'Pending');
assert.equal((await test(t+67)).rows[0].outcome,'Adopted');
assert.equal((await test(t+68)).rows[0].outcome,'Executed');
assert.equal((await test(t+68)).totals.failure.n,0);
assert.equal((await test(t+DAY+5)).rows[0].watch[0].ref,undefined);
assert.equal((await test(t+DAY+6)).rows[0].watch[0].state,'Following');
assert.equal((await test(t+7*DAY+65)).totals.reversal.n,0);
const first=await test(t+7*DAY+66);
assert.equal(first.totals.failure.n,1);
assert.equal(first.totals.reversal.events,1);
assert.deepEqual(first.totals.follow.map(z=>z.reversed),[1,0,0]);
assert.equal(first.totals.reversal.brier,Number(((1-x.roll/1e4)**2).toFixed(8)));
assert.deepEqual((await test()).totals.follow.map(z=>z.n),[1,1,1]);
assert.equal((await test(end,x,async()=>t+60)).totals.timely,0);
assert.equal((await test(end,x,async(v,s)=>s?t+60:t+15)).totals.paired,0);
assert.equal((await test(end,{...x,deadline:t+27})).totals.paired,0);
assert.equal((await test(end,{...x,observedDecision:0})).totals.timely,0);
const rejected=await test(end,{...x,status:2,executed:0,resolvedAt:0});
assert.equal(rejected.totals.failure.n,0);assert.equal(rejected.totals.reversal.n,0);assert.equal(rejected.totals.disagreement,1);
const fail=await test(end,{...x,status:5,executed:0,failed:t+65});
assert.equal(fail.totals.failure.events,1);assert.equal(fail.totals.reversal.n,0);
assert.equal((await test(end,x,async()=>{throw Error('bad proof')})).totals.timely,0);
assert.equal(observation(x,{...hd,loss:t+10},7,[evt]).state,'Incomplete');
assert.equal(observation(x,{...hd,uncertain:[900001n]},7,[]).state,'Incomplete');
for(const other of [{...evt,failure:true},{...evt,at:t},{...evt,at:x.executed+7*DAY+1},{...evt,pair:x.requested},
  {...evt,pair:{...evt.pair,old:'different'}}])assert.equal(observation(x,hd,7,[other]).state,'No observed reversal');
assert.equal(observation(x,hd,7,[{...evt,at:x.executed+7*DAY}]).state,'Reversed');
assert.equal(economic({at:0}),null);
const later={...h.budget,at:Number(h.budget.at)+30*DAY};
assert.equal(changes(h.budget,[later],30,later.at),null);
assert.equal(changes(h.budget,[later],30,later.at+1).supply,0);
assert.equal(changes(h.budget,[later],7,later.at+1),null);
assert.equal(deadlines.length,16);assert.equal(deadlines[12],END);assert.equal(deadlines[13],SETTLE);
assert.equal(deadlines.at(-1),CLOSE);assert.equal(label(14),'settlement');assert.equal(label(16),'follow-90');
for(const [i,cut] of deadlines.entries()){
 const z=await capture({...data,h:{...hd,clock:cut+1,through:cut,lastScan:cut}},i+1,cut);
 assert.equal(z.report.totals.timely,0);
 assert.equal(z.report.totals.seen,1);
 await audit(JSON.parse(stringify(z)));
}
console.log('All 16 cutoff simulations, production certificates, reversals, missing data, economic and scoring checks passed.');
