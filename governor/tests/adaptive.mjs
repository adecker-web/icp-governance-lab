import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {audit,capture,closes,json,unpack} from '../adaptive/archive.mjs';
import {verify} from '../adaptive/api.mjs';
import {inspect,match} from '../adaptive/score.mjs';
import {archive,history} from '../adaptive/history.mjs';
import {summarize} from '../adaptive/metrics.mjs';
import {generate} from '../adaptive/plan.mjs';
import {learn} from '../adaptive/learning.mjs';
import {DAY,END} from '../trial/core.mjs';
import {check} from '../adaptive/controls.mjs';
import challenge from '../adaptive/challenge.json' with {type:'json'};
import {sha} from '../differential/runtime.mjs';
assert.equal(sha(read('adaptive/outputs.json')),challenge.plans);
const control=check(challenge);
assert.deepEqual([control.adaptive,control.ordered,control.total,control.clean,control.falseAlerts],[19,24,39,13,0]);
const broken=structuredClone(challenge);
broken.variants[0].runs[144738][0][1][6]++;
assert.throws(()=>check(broken));
const open=JSON.parse(read('adaptive/reports/opening.json'));
const data=unpack(open),h=data.obs.h,r=await audit(open);
assert.equal(r.examples.length,13);
const summary=summarize(history);
assert.deepEqual([summary.n,summary.releases,summary.incidents,summary.events],[58,13,1,2]);
assert.deepEqual(summary.results.map(x=>[x.hits,x.falseAlarms]),[[0,0],[0,0],[0,0],[0,0],[2,5],[2,0],[2,0],[2,0]]);
assert.equal(summary.results[7].brier,0.02932956);
assert.equal(summary.ordered.brier,summary.allOnly.brier);
assert.equal(summary.newlyCaught+summary.newFalseAlarms+summary.sequenceOnly,0);
assert.equal(learn(history,END).releases,0);
assert.equal(new Set(archive.map(x=>x.plan.adaptive.join())).size,12);
assert.equal(archive.filter(x=>x.fallback).length,2);
const sample=data.obs.items.find(x=>Number(x.id)===144738);
const p=inspect(sample);
for(const {plan:{adaptive:a,control:b},flags,control} of archive){
 assert.equal(a.length,9);assert.equal(new Set(a).size,7);
 assert.equal(a.indexOf(6),b.indexOf(6));assert.deepEqual([...a].sort(),[...b].sort());
 assert.equal(flags+control,0);
}
assert.throws(()=>generate({primary:6},{secondary:0}));
for(const patch of [{packet:sample.packet+','},{at:25},{old:sample.next},{example:false},{flags:2},{second:'Edited'},
 {fallback:!sample.fallback},{recorded:1},{other:{...sample.other,stance:1}}])await assert.rejects(verify({...sample,...patch}));
const edit=(...idx)=>sample.packet.split(',').map((v,i)=>idx.includes(i)?'99123':v).join(',');
for(const patch of [{control:1},{flags:1},{packet:edit(119)},{packet:edit(11,47,83)},{packet:edit(8)},{packet:sample.packet+',0'},
 {packet:edit(119,155,191)},{packet:edit(335)},{other:{at:0}},{packet:''}])assert.throws(()=>inspect({...sample,...patch}));
const t=Number(h.opened)+50;
const x={...sample,example:false,id:900000,at:t,seen:t+1,score:{...sample.score,at:t+2},
 other:{...sample.other,at:t+3},recorded:t+4};
const f={id:900003,deadline:t+180,filed:t+20,requested:{old:x.old,next:x.next},chance:162};
const lab={...history.find(a=>a.lab.id===p.id).lab,id:x.id,at:t,cert:t+10};
const row={...history[0],id:String(f.id),old:x.old,version:x.next,election:x.id,example:false,filed:f.filed,
  cert:t+50,sealed:t+50,decision:t+90,until:t+201,ready:true,status:'Scored',y:1,incident:'900008',
  prob:[240,183,162,162,162,162,162],times:[1,2,3,4,5,6,7].map(v=>t+v*7),rules:162,lab,fixed:162};
const run=(cert=t+8,stage=row,items=[x],base=f)=>match({h:{...h,clock:t+8*DAY},items},
 {rows:[stage],issues:[]},[base],t+8*DAY,()=>cert);
const good=await run();assert.equal(good.summary.n,1);assert.equal(good.rows[0].matched,t+50);
for(const bad of [await run(0),await run(t+90),await run(t+60,{...row,until:t+60}),await run(t+10,{...row,old:x.next}),
 await run(t+10,row,[]),await run(t+10,{...row,ready:false,status:'Following'}),await run(t+10,row,[x],{...f,deadline:t+50}),
 await run(t+10,{...row,lab:{...lab,digests:['a','b']}}),await run(t+10,{...row,lab:{...lab,prompt:'wrong'}}),
 await run(t+10,{...row,filed:t-51}),await run(t+10,{...row,sealed:0})])assert.equal(bad.summary.n,0);
await assert.rejects(run(t+12,row,[x,x]));
await assert.rejects(run(t+10,row,[x],{...f,chance:169}));
await assert.rejects(run(t+10,row,[{...x,id:p.id}]));
const changed={...x,packet:edit(119,155,191),flags:1};
const hit=await run(t+8,row,[changed]);
assert.deepEqual([hit.summary.newlyCaught,hit.summary.exclusive,hit.summary.extraCoverage,hit.rows[0].prob[7]],[1,1,0,562]);
const negative=await run(t+8,{...row,y:0,incident:null},[changed]);
assert.equal(negative.summary.newFalseAlarms,1);
const order=await run(t+8,row,[{...x,packet:edit(335,371,407),control:1}]);
assert.equal(order.summary.ordered.hits,1);assert.equal(order.summary.results[7].hits,0);
const wide=await run(t+8,{...row,lab:{...lab,a:{...lab.a,change:2}}},[changed]);
assert.equal(wide.summary.extraCoverage,1);assert.equal(wide.summary.exclusive,0);
assert.equal(wide.rows[0].prob[7],562);
assert.equal(learn([...hit.rows,...negative.rows],t+8*DAY).releases,1);
assert.throws(()=>learn(hit.rows,t+20));
for(const [i,cut] of closes.entries()){
 const bump=p=>({h:{...p.h,clock:cut+500},items:[]});
 const copy=z=>z.obs?{obs:bump(z.obs),base:copy(z.base)}:{ev:bump(z.ev),p9:bump(z.p9)};
 const s=await capture(copy(data),i+1);
 assert.equal((await audit(JSON.parse(json(s)))).summary.n,0);
}
assert.equal(closes.at(-1),END+7*DAY);
console.log('Verified 13 adaptive receipts, 58 stages, eight forecasts, matched controls, timing, attribution, tampering and all 14 reporting cutoffs.');
