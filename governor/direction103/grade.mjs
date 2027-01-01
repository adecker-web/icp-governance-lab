import assert from 'node:assert/strict';
import {notes} from '../evidence101/memory.mjs';
import {components} from '../paired102/grade.mjs';
import upstream from '../paired102/report.json' with {type:'json'};
import baseInputs from '../paired102/input.json' with {type:'json'};
import {fit,predict,stress} from './model.mjs';
import {save} from './io.mjs';
import data from './input.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import checks from './records.json' with {type:'json'};
import {frame} from './source.mjs';
import older from '../paired102/records.json' with {type:'json'};

const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
export const names=['equal','phase101','phase102','variant','nominal','phase103','combined'];
const mse=(p,y)=>(p-y*10000)**2/1e8;
function decisions(rows,i,j){
 const part=rows.filter(r=>r.tests.length>j);
 return {n:part.length,falseAlarms:part.filter(r=>!r.y&&r.tests[j].by[i]>=5000).map(r=>r.id),
  misses:part.filter(r=>r.y&&r.tests[j].by[i]<5000).map(r=>r.id)};
}
export function summary(rows){
 const tests=rows.flatMap(r=>r.tests);
 const scores=names.map((name,i)=>({name,by:mean(rows.map(r=>mean(r.tests.map(v=>mse(v.by[i],r.y))))),
  first:decisions(rows,i,0),hour12:decisions(rows,i,2),changes:tests.filter(v=>v.by[i]!==v.by[1]).length}));
 return {n:rows.length,active:rows.filter(r=>r.y).length,checks:tests.length,
  reason:[0,1,2,3].map(k=>tests.filter(t=>t.reason===k).length),scores,
  tiesVariant:tests.filter(v=>v.by[5]===v.by[3]).length,
  next:mean(rows.map(r=>mean(r.tests.map(v=>mse(v.next,v.tomorrow)))))};
}
function evaluate(frames,records,before,omitted=0){
 const model=omitted?fit(data.train.map(v=>v.code).filter(v=>v[0]!==omitted)):fixed.model;
 assert.equal(frames.length,before.length);
 assert.equal(new Set(records.map(a=>a.key)).size,records.length);
 const rows=frames.map(f=>{
  const b=before.find(r=>r.id===f.id);
  assert.equal(b.tests.length,f.checks.length);
  const role=f.e?.role??0;
  const tests=f.checks.map((c,j)=>{
   const r=records.find(a=>a.id===f.id&&a.j===j),base=b.tests[j];
   assert.equal(j,c.j);assert.equal(j,base.j);assert.equal(c.x[0],role);
   assert.equal(base.by[1],c.x[3]);assert.equal(base.next,c.x[4]);assert.deepEqual(r.x,c.x);
   const x=omitted?c.x.filter((v,i)=>i<5||v!==omitted):c.x;
   const answer=predict(model,x),combined=predict(model,x,true);
   if(!omitted)assert.deepEqual(answer,r.answer);
   const [ok,p,q,nominal,reason]=answer;
   assert.equal(ok,1);assert.equal(q,base.next);
   const by=[base.by[0],base.by[1],base.by[4],role===2?base.by[2]:base.by[1],nominal,p,combined[1]];
   for(const k of [4,5,6])assert.ok(by[k]>=q&&by[k]<=10000&&Math.abs(by[k]-by[1])<=1000);
   assert.ok(Math.abs(by[6]-by[1])<=Math.abs(p-by[1])&&Math.abs(p-by[1])<=Math.abs(by[4]-by[1]));
   if(reason!==3)assert.equal(p,by[1]);
   return {j,by,next:q,tomorrow:base.tomorrow,reason};
  });
  return {id:f.id,role,y:b.y,tests};
 });
 assert.equal(rows.reduce((s,r)=>s+r.tests.length,0),records.length);
 return rows;
}
// The denominator 60 works for one through six checks per subject.
// Flipping a label changes only its own contribution to the frozen score.
export function fragility(rows){
 const gain=(r,y)=>r.tests.reduce((s,t)=>s+((t.by[1]-10000*y)**2-(t.by[5]-10000*y)**2),0)*(60/r.tests.length);
 const units=rows.reduce((s,r)=>s+gain(r,r.y),0);
 const costs=rows.map(r=>({id:r.id,cost:gain(r,r.y)-gain(r,1-r.y)})).sort((a,b)=>b.cost-a.cost||a.id-b.id);
 let remaining=units;
 const flips=[];
 for(const c of costs){
  if(remaining<=0||c.cost<=0)break;
  remaining-=c.cost;flips.push(c.id);
 }
 return {units,denominator:rows.length*60*1e8,costs,remaining,flips,minimum:remaining<=0?flips.length:null};
}
export function assess(index,frames,records,before,split=false){
 const rows=evaluate(frames,records,before);
 const all=summary(rows),groups={},failed=[];
 for(const k of split?['fresh','replay']:['cohort']){
  const g=groups[k]=split?summary(rows.filter(r=>data[k].some(v=>v.id===r.id))):all;
  if(!g.active||g.active===g.n)failed.push(k+' both classes');
  const current=g.scores[5];
  for(const ref of g.scores.slice(0,2)){
   if(current.by>ref.by)failed.push(k+' deadline vs '+ref.name);
   for(const t of ['first','hour12'])for(const f of ['falseAlarms','misses']){
    if(current[t][f].some(id=>!ref[t][f].includes(id)))failed.push(k+' new '+t+' '+f+' vs '+ref.name);
   }
  }
 }
 if(!all.n||all.scores.slice(0,3).some(s=>all.scores[5].by>=s.by))failed.push('overall deadline');
 if(all.scores[5].by>all.scores[3].by)failed.push('variant control');
 const families=components(index,before).map(({ids})=>{
  const part=summary(rows.filter(r=>!ids.includes(r.id)));
  return {ids,remaining:part.n,baseline:part.scores[1].by,directional:part.scores[5].by};
 });
 if(!families.length||families.some(f=>!f.remaining||f.directional>=f.baseline))failed.push('evaluation family');
 const refits=[...new Set(data.train.map(r=>r.code[0]))].map(group=>{
  const lessonIds=data.train.filter(r=>r.code[0]===group).map(r=>r.id);
  const s=summary(evaluate(frames,records,before,group)).scores[5];
  return {group,lessonIds,...s};
 });
 const flips=rows.flatMap(r=>r.tests.filter(v=>(v.by[1]>=5000)!==(v.by[5]>=5000))
  .map(v=>({id:r.id,j:v.j,from:v.by[1],to:v.by[5],y:r.y})));
 const training=[1,2].map(role=>({role,standard:stress(fixed.model,role),combined:stress(fixed.model,role,[],true)}));
 return {all,groups,training,families,refits,fragility:fragility(rows),flips,failed,
  status:failed.length?'reject':'awaiting independent review',voting:false,promote:false,rows};
}
if(import.meta.main){
 const frames=[...baseInputs.fresh,...baseInputs.replay].map(f=>frame(data.train,f,older));
 assert.deepEqual(frames,[...data.fresh,...data.replay]);
 const r=assess(notes,frames,checks,upstream.rows,true);
 assert.equal(r.all.checks,94);assert.equal(r.all.next,upstream.all.next);
 assert.equal(r.all.scores[1].by,upstream.all.scores[1].by);
 assert.equal(r.all.scores[2].by,upstream.all.scores[4].by);
 save('report',r);
 console.log(r.all.scores.map(s=>[s.name,s.by,s.changes,s.hour12.misses]),r.failed,r.flips,r.fragility.flips);
 console.log('Family refits',r.refits.map(t=>[t.group,t.by,t.changes]));
}
