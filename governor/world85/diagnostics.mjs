// Post-score attribution. Keep the registered policies, draws and results unchanged.
import assert from 'node:assert/strict';
import {choices,inspect,solve,total} from './plan.mjs';
import {trace} from './check.mjs';
import {packet} from './scenario.mjs';
import {save} from './io.mjs';
import {digest} from './bench.mjs';
import archive from './archive.json' with {type:'json'};
import lock from './lock.json' with {type:'json'};
import report from './report.json' with {type:'json'};

assert.equal(digest(lock),report.commitment);
const rows=lock.cases.map(([i,j,e,ids],k)=>{
 const pair=archive.pairs[i],w=inspect(packet(pair,e));
 // Remove similarity weighting only. Retain operation family, size and recent activity.
 const risk=w.q.flatMap(v=>[v[5],v[9]]);
 const alternative=solve({...w,risk}).map(s=>s.i);
 const branches=ids[0];
 const chosen=alternative.map(v=>choices[v]);
 assert.equal(chosen[0][0],chosen[1][0]);
 // Check optimality without sharing the search or transition implementation.
 const cost=choices.map(s=>[0,1].map(z=>total(trace(w,s,z,risk))));
 const score=(a,b)=>(10000-e[0])*cost[a][0]+e[0]*cost[b][1];
 for(const [a,s] of choices.entries())for(const [b,t] of choices.entries())
  if(s[0]===t[0])assert.ok(score(...alternative)<=score(a,b));
 // Only now reveal the observation and the same replay charges.
 const z=report.shocks[k],observed=pair.labels.map(y=>10000*y);
 const loss=s=>total(trace(w,s,z,observed));
 const actual=choices[branches[z]],base=loss(actual);
 const omit=loss(actual.map(v=>v===2?4:v))-base;
 const swap=loss(actual.map(v=>v<2?1-v:v))-base;
 return {i,j,alternative,base,other:loss(chosen[z]),omit,swap,
  reserve:actual.includes(2),contingent:branches[0]!==branches[1],
  changed:branches.some((v,b)=>v!==alternative[b]),changedFirst:actual[0]!==chosen[z][0],
  changedRealized:branches[z]!==alternative[z]};
});
const count=f=>rows.filter(f).length;
const stats=list=>({n:list.length,mean:list.reduce((a,b)=>a+b,0)/list.length,
 lower:list.filter(v=>v<0).length,equal:list.filter(v=>v===0).length,higher:list.filter(v=>v>0).length});
assert.equal(stats(rows.map(r=>r.base)).mean,report.overall.metrics[0].loss);
for(const [key,metric] of [['omit','omitted'],['swap','swapped']]){
 const {mean,lower,equal,higher}=stats(rows.map(r=>r[key]));
 assert.deepEqual({change:mean,sign:[lower,equal,higher]},report.overall[metric]);
}
save('diagnostics',{exploratory:true,commitment:report.commitment,contingent:count(r=>r.contingent),
 withoutLanguage:{loss:stats(rows.map(r=>r.other)).mean,delta:stats(rows.map(r=>r.other-r.base)),
  changed:count(r=>r.changed),changedFirst:count(r=>r.changedFirst),changedRealized:count(r=>r.changedRealized),
  schedules:digest(rows.map(r=>r.alternative))},
 removeIfUsed:stats(rows.filter(r=>r.reserve).map(r=>r.omit))});
