import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {audit,capture,closes,json,unpack} from '../differential/archive.mjs';
import {match,inspect} from '../differential/score.mjs';
import {verify} from '../differential/api.mjs';
import {history,archive} from '../differential/history.mjs';
import {summarize} from '../differential/metrics.mjs';
import {compare,decode,selectors,risk} from '../differential/compare.mjs';
import {challenge} from '../differential/check.mjs';
import controls from '../differential/challenge.json' with {type:'json'};
import observations from '../differential/observations.json' with {type:'json'};
import {sha} from '../differential/runtime.mjs';
import {DAY,END} from '../trial/core.mjs';
const open=JSON.parse(read('differential/reports/opening.json'));
const data=unpack(open),h=data.obs.h,report=await audit(open);
assert.equal(report.examples.length,13);
assert.equal(controls.seed,sha(read('differential/observations.json')));
assert.deepEqual(controls.assignments,archive.map(x=>x.id).sort((a,b)=>sha(controls.seed+'-'+a).localeCompare(sha(controls.seed+'-'+b))).map((id,i)=>[id,i===12?6:i%6]));
const results=challenge();
assert.deepEqual([results.model,results.fixed,results.clean,results.falseAlerts],[8,1,1,0]);
assert.deepEqual(results.totals,[24,24]);
const summary=summarize(history);
assert.deepEqual([summary.n,summary.releases,summary.events,summary.incidents,summary.elevated],[58,13,2,1,0]);
assert.equal(summary.results.length,7);
assert.deepEqual(summary.results.map(z=>[z.hits,z.falseAlarms]),[[0,0],[0,0],[0,0],[0,0],[2,5],[2,0],[2,0]]);
assert.equal(summary.results[6].brier,0.02932956);
assert.equal(risk(180,1),580);assert.equal(risk(0,3),0);assert.equal(risk(9876,1),9999);
assert.equal(selectors(9,[5,5,2]).model,33);
const sample=data.obs.items.find(x=>Number(x.id)===144117);
const p=inspect(sample);
for(const x of [{packet:sample.packet+','},{at:25},{old:sample.next},{example:false},{flags:2},{prompt:'Changed input'},
 {recorded:1},{score:{...sample.score,stance:2}}])await assert.rejects(verify({...sample,...x}));
assert.throws(()=>inspect({...sample,flags:1}));
assert.throws(()=>decode(p,p.plan,sample.packet.replace(p.next,p.old)));
const runs=observations.versions[sample.old].runs[1].map(x=>x.flat());
const stretch=runs.map(v=>v.map((n,i)=>i===3?n*2:n));
assert.equal(compare(runs,stretch,1).costs,2);
assert.equal(compare(runs,[...runs.slice(0,2),stretch[2]],1).costs,0);
const bad=runs.map(v=>v.map((n,i)=>i===1?n+1:n));
assert.throws(()=>compare(bad,runs,1));assert.throws(()=>compare(runs,[bad[0],...runs.slice(1)],1));
assert.throws(()=>compare(runs.slice(1),runs,1));
const t=Number(h.opened)+50;
const x={...sample,example:false,id:900000,at:t,seen:t+1,score:{...sample.score,at:t+2},recorded:t+4};
const f={id:900003,deadline:t+180,filed:t+20,requested:{old:x.old,next:x.next},chance:162};
const r={...history[0],id:String(f.id),old:x.old,version:x.next,election:x.id,example:false,filed:f.filed,
  cert:t+50,decision:t+90,until:t+200,ready:true,status:'Scored',y:1,incident:'900008',
  prob:[240,183,162,162,162,162],times:[1,2,3,4,5,6].map(v=>t+v*8),rules:162};
const run=(cert=t+8,row=r,items=[x],stage=f)=>match({h:{...h,clock:t+8*DAY},items},{rows:[row],issues:[]},[stage],t+8*DAY,()=>cert);
const good=await run();assert.equal(good.summary.n,1);assert.equal(good.rows[0].sealed,t+50);
for(const obj of [await run(0),await run(t+90),await run(t+60,{...r,until:t+60}),await run(t+10,{...r,old:x.next}),
 await run(t+10,r,[]),await run(t+10,{...r,ready:false,status:'Following'}),await run(t+10,r,[x],{...f,deadline:t+50})])assert.equal(obj.summary.n,0);
await assert.rejects(run(t+12,r,[x,x]));
await assert.rejects(run(t+10,r,[x],{...f,chance:169}));
const z=x.packet.split(',');
for(const j of [44,116])for(const k of [0,12,24])z[j+k+1]='99';
const newAlert=await run(t+8,r,[{...x,packet:z.join(','),flags:1,control:1}]);
assert.equal(newAlert.summary.newlyCaught,1);assert.equal(newAlert.rows[0].prob[6],562);
for(const [i,cut] of closes.entries()){
 const bump=p=>({h:{...p.h,clock:cut+500},items:[]});
 const d={obs:bump(data.obs),base:{obs:bump(data.base.obs),base:{obs:bump(data.base.base.obs),
   base:{ev:bump(data.base.base.base.ev),p9:bump(data.base.base.base.p9)}}}};
 const s=await capture(d,i+1);assert.equal((await audit(JSON.parse(json(s)))).summary.n,0);
}
assert.equal(closes.at(-1),END+7*DAY);
console.log('Verified 13 certificates, seven forecasts, 14 cutoffs, six planted faults, clean control, timing exclusions and tamper checks.');
