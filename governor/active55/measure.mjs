import {plan,elicit,flat,laws} from './planner.mjs';
import {fit,stream,shuffled} from './acquire.mjs';
import {lookup} from './learn.mjs';
import {permits,simulator} from './authority.mjs';
import earlier from '../semantics54/questions.json' with {type:'json'};
import assert from 'node:assert/strict';

export function table(groups){
 return Object.entries(groups).flatMap(([m,terms])=>terms.map(s=>({s,y:Number(m)}))).sort((a,b)=>a.s<b.s?-1:1);
}
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
export function assess(rows,read){
 const z={n:0,phrases:0,exact:0,right:0,unsafe:0,holds:0,defer:0};
 for(const row of rows){
  const m=read(row);
  assert.ok(m===null||laws.includes(m));
  z.phrases++;z.exact+=+(row.y===m);
  for(const v of [99,100,101]){
   z.n++;
   if(m===null){z.defer++;continue;}
   const a=permits(m,v,100),b=permits(row.y,v,100);
   if(a===b)z.right++;else if(a)z.unsafe++;else z.holds++;
  }
 }
 assert.equal(z.n,z.right+z.unsafe+z.holds+z.defer);
 return z;
}
// Compare identical reporting conditions on the same expressions. An unused
// late slot is not an observed lie. Every cost includes confirmation replies.
export function cost(records,keys){
 const totals={queries:0,uniform:0,phase54:0,triplicate:9*records.length,actualFlips:0,
  expectedNumerator:0,uniformNumerator:0,phase54Numerator:0,weight:0};
 for(const r of records){
  assert.equal(keys[r.i].y,r.result);
  const opts=[plan(r.prior),plan(flat),{tree:earlier[0].policy}];
  const runs=opts.map(({tree})=>elicit(tree,(j,t)=>+permits(r.result,99+j,100)^+(t===r.slot)));
  assert.deepEqual(runs[0].log,r.log);
  assert.ok(runs.every(x=>x.result===r.result));
  totals.queries+=r.log.length;totals.uniform+=runs[1].log.length;totals.phase54+=runs[2].log.length;
  totals.actualFlips+=+(r.slot>0&&r.slot<=r.log.length);
  const sum=[0,0,0];
  for(const m of laws)for(let slot=0;slot<=6;slot++){
   totals.weight+=r.prior[m-1];
   for(const [j,{tree}] of opts.entries()){
    const x=elicit(tree,(c,t)=>Number(permits(m,99+c,100)!==(t===slot)));
    assert.equal(x.result,m);assert.ok(x.log.length<=6);
    sum[j]+=r.prior[m-1]*x.log.length;
   }
  }
  assert.equal(sum[0],opts[0].cost);
  assert.ok(sum[0]<=Math.min(sum[1],sum[2]));
  totals.expectedNumerator+=sum[0];totals.uniformNumerator+=sum[1];totals.phase54Numerator+=sum[2];
 }
 return totals;
}
export function trainRuns(pool,groups,seed){
 const respond=simulator(groups);
 const active=fit(pool,respond,seed);
 const controls=Array.from({length:32},(_,j)=>fit(pool,respond,seed,shuffled(72,stream(seed,100+j))));
 const full=fit(pool,respond,seed,shuffled(72,stream(seed,200)),72);
 const keys=table(groups);
 for(const run of [active,...controls,full])for(const {i,result} of run.records)assert.equal(keys[i].y,result);
 return {active,controls,full};
}
export function analyze(pool,runs,groups,votes,seed,k){
 const {active,controls,full}=runs;
 // Compute all model outputs for a sorted list of phrases without keys.
 const terms=Object.values(groups).flat().sort(),limit=terms.length/3;
 const predict=(model,s)=>lookup(model,pool,s,votes[s]);
 const raw=terms.map(s=>predict(active.model,s));
 const order=terms.map((_,i)=>i).sort((i,j)=>raw[i].gap-raw[j].gap||i-j).slice(0,limit);
 const next=stream(seed,300+k);
 const slots=terms.map(()=>next(7)),answer=simulator(groups);
 function probe(indices){
  return indices.map(i=>{
   const {prior,m,gap}=raw[i],slot=slots[i];
   const {log,result}=elicit(plan(prior).tree,answer(terms[i],slot));
   return {i,m,gap,prior,slot,log,result};
  });
 }
 const records=probe(order);
 const trials=controls.map((_,j)=>probe(shuffled(terms.length,stream(seed,400+k*32+j)).slice(0,limit)));
 const keys=table(groups);
 const rows=keys.map(({s,y},i)=>({s,y,base:votes[s][3],...raw[i]}));
 const query=log=>{
  const seen=new Map(log.map(r=>[r.i,r.result]));
  let errors=0;
  for(const r of log){
   assert.equal(r.result,rows[r.i].y);
   errors+=+(rows[r.i].y!==r.m);
  }
  const guarded=assess(rows,r=>seen.get(terms.indexOf(r.s))??null);
  const mixed=assess(rows,r=>seen.get(terms.indexOf(r.s))??r.m);
  return {errors,queries:log.reduce((n,r)=>n+r.log.length,0),guarded,mixed};
 };
 const randomAudit=trials.map(query);
 const test=model=>assess(rows,({s})=>predict(model,s).m);
 const random=controls.map(r=>r.stages.map(test));
 const curve=active.stages.map(test);
 const paired=assess(rows,r=>r.base),current=assess(rows,r=>r.m);
 assert.deepEqual(curve.at(-1),current);
 const challenge=query(records);
 assert.equal(challenge.guarded.unsafe,0);
 assert.equal(challenge.guarded.defer,(terms.length-limit)*3);
 const means=curve.map((_,i)=>mean(random.map(r=>r[i].right)));
 const randomRight=random.map(r=>r.at(-1).right);
 return {rows,paired,current,curve,full:test(full.model),random,means,
  randomRange:[Math.min(...randomRight),Math.max(...randomRight)],
  wins:randomRight.filter(x=>current.right>x).length,ties:randomRight.filter(x=>current.right===x).length,
  targets:{accuracy:100*current.right>95*current.n,over54:current.right>paired.right,overRandom:current.right>means.at(-1)},
  evidence:{records,...challenge,cost:cost(records,keys),randomErrors:mean(randomAudit.map(x=>x.errors)),
   randomQueries:mean(randomAudit.map(x=>x.queries)),randomRight:mean(randomAudit.map(x=>x.mixed.right))}};
}
