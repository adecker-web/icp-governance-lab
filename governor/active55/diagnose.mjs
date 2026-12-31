// Exploratory sensitivity check after scoring. Keep the archived primary
// outcomes and all trained weights unchanged. Match replies, including the
// cost of an unfinished final interaction, rather than just phrases.
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {matrix,lookup} from './learn.mjs';
import {fit,stream,shuffled} from './acquire.mjs';
import {plan,elicit} from './planner.mjs';
import {simulator} from './authority.mjs';
import {assess,table} from './measure.mjs';
const get=k=>JSON.parse(read('active55/'+k+'.json'));
const results=get('summary'),{seed}=results;
const pool=matrix(get('pool-votes').calls),source=simulator(get('pool'));
const votes=get('held-votes').calls;
const nominal=results.training.cost.queries;
const avg=arr=>arr.reduce((a,b)=>a+b,0)/arr.length;
const trials=[];
for(let j=0;j<32;j++){
 const order=shuffled(72,stream(seed,100+j));
 const trial=fit(pool,source,seed,order,72);
 let spent=0,n=0;
 for(const c of trial.model.costs){
  if(spent+c>nominal)break;
  spent+=c;n++;
 }
 const paid=fit(pool,source,seed,order,n).model;
 assert.deepEqual(paid.index,order.slice(0,n));
 assert.ok(nominal-spent<trial.model.costs[n]);
 trials.push({paid,n,unused:nominal-spent});
}
const report={nominal,trainingLabels:trials.map(t=>t.n),incomplete:trials.map(t=>t.unused)};
for(const [k,split] of ['related','distant'].entries()){
 const res=results[split],r=res.rows,ev=res.evidence,groups=get(split);
 const fixed=trials.map(t=>assess(r,x=>lookup(t.paid,pool,x.s,votes[x.s]).m).right);
 const slots=stream(seed,300+k),errors=r.map(()=>slots(7)),answer=simulator(groups);
 const random=trials.map((_,j)=>{
  const order=shuffled(r.length,stream(seed,400+k*32+j));
  let cost=0,mistakes=0,count=0;
  const answers=new Map();
  for(const i of order){
   const {prior,s,m}=r[i];
   const {log,result}=elicit(plan(prior).tree,answer(s,errors[i]));
   if(cost+log.length>ev.queries)break;
   assert.equal(result,r[i].y);cost+=log.length;
   answers.set(s,result);count++;mistakes+=+(m!==result);
  }
  return {mistakes,count,right:assess(r,x=>answers.get(x.s)??x.m).right};
 });
 const misses=r.filter(x=>x.m!==x.y).sort((a,b)=>b.gap-a.gap);
 const selected=new Set(ev.records.map(t=>r[t.i].s));
 report[split]={
  fixed,meanRight:avg(fixed),wins:fixed.filter(x=>x<res.current.right).length,
  ties:fixed.filter(x=>x===res.current.right).length,
  fixes:r.filter(x=>x.base!==x.y&&x.m===x.y).length,
  regressions:r.filter(x=>x.base===x.y&&x.m!==x.y).length,
  changed:r.filter(x=>x.base!==x.m).length,
  mostConfidentMiss:misses.find(x=>!selected.has(x.s)),
  evidenceBudget:ev.queries,randomLabels:avg(random.map(x=>x.count)),
  randomMistakes:avg(random.map(x=>x.mistakes)),randomRight:avg(random.map(x=>x.right))
 };
 assert.deepEqual(table(groups).map(x=>x.s),r.map(x=>x.s));
}
const body=JSON.stringify(report,null,2)+'\n';
if(existsSync('active55/diagnostics.json'))assert.equal(body,read('active55/diagnostics.json','utf8'));
write('build/55/diagnostics.json',body);
console.log('Equal-reply controls',avg(report.trainingLabels),report.related,report.distant);
