import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {audit,capture,closes,json,unpack} from '../council/archive.mjs';
import {verify} from '../council/api.mjs';
import {inspect,match} from '../council/score.mjs';
import {archive,history} from '../council/history.mjs';
import {summarize} from '../council/metrics.mjs';
import {resolve,deliberation,review} from '../council/plan.mjs';
import {learn} from '../council/learning.mjs';
import {DAY,END} from '../trial/core.mjs';
import {check} from '../council/controls.mjs';
import challenge from '../council/challenge.json' with {type:'json'};
import {sha} from '../differential/runtime.mjs';
import {cases} from '../council/controls.mjs';
import {history as prior} from '../stateful/history.mjs';
assert.deepEqual(['lessons.json','briefs.json','plan.mjs'].map(k=>sha(read('council/'+k))),challenge.hashes);
const control=check(challenge);
assert.equal(control.n,24);
assert.deepEqual(control.totals,[8,23,24]);
assert.equal(control.revisions,20);
assert.equal(control.gained,1);assert.equal(control.lost,0);
assert.deepEqual(control.falseAlerts,[0,0,0]);
for(const i of [0,1,2])assert.equal(control.details.filter(x=>!x.partial&&x.hits[i]).length,[6,18,18][i]);
const broken=structuredClone(challenge);
broken.variants[0].runs[201][0][1][6]++;
assert.throws(()=>check(broken));
assert.deepEqual(history.map(x=>[x.id,x.prob.slice(0,9)]),prior.map(x=>[x.id,x.prob]));
const open=JSON.parse(read('council/reports/opening.json'));
const data=unpack(open),h=data.obs.h,r=await audit(open);
assert.equal(r.examples.length,13);
const summary=summarize(history);
assert.deepEqual([summary.n,summary.releases,summary.incidents,summary.events],[58,13,1,2]);
assert.deepEqual(summary.results.map(x=>[x.hits,x.falseAlarms]),[[0,0],[0,0],[0,0],[0,0],[2,5],[2,0],[2,0],[2,0],[2,0],[2,0]]);
assert.equal(summary.results[9].brier,0.02932956);
assert.equal(summary.guard.brier,summary.allOnly.brier);
assert.equal(summary.newlyCaught+summary.newFalseAlarms+summary.sequenceOnly,0);
assert.equal(learn(history,END).releases,0);
assert.equal(new Set(archive.map(x=>x.plan.code.slice(1,5).join())).size,9);
assert.equal(archive.filter(x=>x.fallback).length,2);
const sample=data.obs.items.find(x=>Number(x.id)===144738);
const p=inspect(sample);
for(const {plan:{adaptive:a,control:b},flags,control} of archive){
 assert.equal(a.length,9);assert.equal(new Set(a).size,7);
 assert.equal(a.indexOf(6),b.indexOf(6));assert.deepEqual([...a].sort(),[...b].sort());
 assert.equal(flags+control,0);
}
for(const v of [...cases,...archive]){
 const u=deliberation(v),plan=resolve(v,u);
 assert.deepEqual(review(u.gram,u.word),u.byGram);
 assert.deepEqual(review(u.word,u.gram),u.byWord);
 assert.notEqual(plan.code[1],plan.code[3]);
 assert.equal(!!plan.revised,u.word[0]===u.gram[0]);
 assert.equal(plan.adaptive[4],6);assert.equal(plan.control[4],6);
 assert.throws(()=>resolve(v,{...u,byWord:[0,0,0]}));
}
assert.throws(()=>review(Array(12).fill(1),Array(12).fill(2)));
for(const patch of [{packet:sample.packet+','},{at:25},{old:sample.next},{example:false},{flags:2},{second:'Edited'},
 {fallback:!sample.fallback},{recorded:1},{checked:1},{plans:{...sample.plans,byWord:[1,1,1,1]}}])await assert.rejects(verify({...sample,...patch}));
const edit=(...idx)=>sample.packet.split(',').map((v,i)=>idx.includes(i)?'99123':v).join(',');
for(const patch of [{control:1},{flags:1},{packet:edit(119)},{packet:edit(11,47,83)},{packet:edit(8)},{packet:sample.packet+',0'},
 {packet:edit(119,155,191)},{packet:edit(335)},{plans:{...sample.plans,at:0}},{plans:{...sample.plans,gram:sample.plans.word}},{checked:0},{plans:{...sample.plans,byGram:[]}},{packet:''}])assert.throws(()=>inspect({...sample,...patch}));
const t=Number(h.opened)+50;
const x={...sample,example:false,id:900000,at:t,seen:t+1,plans:{...sample.plans,proposed:t+2,at:t+3},
 recorded:t+4,checked:t+5};
const f={id:900003,deadline:t+180,filed:t+20,requested:{old:x.old,next:x.next},chance:162};
const lab={...history.find(a=>a.lab.id===p.id).lab,id:x.id,at:t,cert:t+10};
const adaptive={...history.find(a=>a.lab.id===p.id).adaptive,id:x.id,at:t,cert:t+30};
const stateful={...history.find(a=>a.lab.id===p.id).stateful,id:x.id,at:t,cert:t+45};
const row={...history[0],id:String(f.id),old:x.old,version:x.next,election:x.id,example:false,filed:f.filed,
  cert:t+50,sealed:t+50,matched:t+50,qualified:t+50,adaptive,stateful,guard:162,ordered:162,allOnly:162,decision:t+90,until:t+201,ready:true,status:'Scored',y:1,incident:'900008',
  prob:[240,183,162,162,162,162,162,162,162],times:[1,2,3,4,5,6,7,8,9].map(v=>t+v*5),rules:162,lab,fixed:162};
const run=(cert=t+8,stage=row,items=[x],base=f)=>match({h:{...h,clock:t+8*DAY},items},
 {rows:[stage],issues:[]},[base],t+8*DAY,()=>cert);
const good=await run();assert.equal(good.summary.n,1);assert.equal(good.rows[0].reviewed,t+50);
for(const bad of [await run(0),await run(t+90),await run(t+60,{...row,until:t+60}),await run(t+10,{...row,old:x.next}),
 await run(t+10,row,[]),await run(t+10,{...row,ready:false,status:'Following'}),await run(t+10,row,[x],{...f,deadline:t+50}),
 await run(t+10,{...row,lab:{...lab,digests:['a','b']}}),await run(t+10,{...row,lab:{...lab,prompt:'wrong'}}),
 await run(t+10,{...row,filed:t-51}),await run(t+10,{...row,qualified:0}),
 await run(t+10,{...row,stateful:{...stateful,second:'unmatched'}}),
 await run(t+10,{...row,stateful:{...stateful,old:stateful.next}})])assert.equal(bad.summary.n,0);
await assert.rejects(run(t+12,row,[x,x]));
await assert.rejects(run(t+10,row,[x],{...f,chance:169}));
await assert.rejects(run(t+10,row,[{...x,id:p.id}]));
const changed={...x,packet:edit(119,155,191),flags:1};
const hit=await run(t+8,row,[changed]);
assert.deepEqual([hit.summary.newlyCaught,hit.summary.exclusive,hit.summary.extraCoverage,hit.rows[0].prob[9]],[1,1,0,562]);
const negative=await run(t+8,{...row,y:0,incident:null},[changed]);
assert.equal(negative.summary.newFalseAlarms,1);
const order=await run(t+8,row,[{...x,packet:edit(335,371,407),control:1}]);
assert.equal(order.summary.triOnly.hits,1);assert.equal(order.summary.lexOnly.hits,0);
assert.equal(order.summary.results[9].hits,1);
const dual=await run(t+8,row,[{...x,packet:edit(119,155,191,335,371,407),control:1,flags:1}]);
assert.equal(dual.rows[0].prob[9],562);
await assert.rejects(run(t+4));
const wide=await run(t+8,{...row,lab:{...lab,a:{...lab.a,change:2}}},[changed]);
assert.equal(wide.summary.exclusive,0);
const inherited=await run(t+8,{...row,prob:[...row.prob.slice(0,8),562]});
assert.equal(inherited.rows[0].prob[9],162);
assert.equal(inherited.summary.missedFromPrior,1);
assert.equal(wide.rows[0].prob[9],562);
assert.equal(learn([...hit.rows,...negative.rows],t+8*DAY).releases,1);
assert.throws(()=>learn(hit.rows,t+20));
for(const [i,cut] of closes.entries()){
 const bump=p=>({h:{...p.h,clock:cut+500},items:[]});
 const copy=z=>z.obs?{obs:bump(z.obs),base:copy(z.base)}:{ev:bump(z.ev),p9:bump(z.p9)};
 const s=await capture(copy(data),i+1);
 assert.equal((await audit(JSON.parse(json(s)))).summary.n,0);
}
assert.equal(closes.at(-1),END+7*DAY);
console.log('Verified 13 council receipts, reciprocal reviews, 58 stages, ten forecasts, matched controls, timing, attribution, tampering and all 14 reporting cutoffs.');
