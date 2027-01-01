import assert from 'node:assert/strict';
import {notes} from '../evidence101/memory.mjs';
import {components} from '../paired102/grade.mjs';
import upstream from '../direction103/report.json' with {type:'json'};
import {fit,predict} from './model.mjs';
import {save} from './io.mjs';
import data from './input.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import checks from './records.json' with {type:'json'};

export const names=['phase103','timing','rollout','phase104'];
const avg=xs=>xs.length?xs.reduce((s,v)=>s+v,0)/xs.length:null;
const loss=(x,y)=>(x-10000*y)**2/1e8;
const metrics=['joint','by','next'];
function decisions(rows,i,j){
 const pool=rows.filter(r=>r.tests.length>j);
 return {n:pool.length,falseAlarms:pool.filter(r=>!r.y&&r.tests[j].by[i]>=5000).map(r=>r.id),
  misses:pool.filter(r=>r.y&&r.tests[j].by[i]<5000).map(r=>r.id)};
}
export function summary(rows){
 const checks=rows.flatMap(r=>r.tests);
 const scores=names.map((name,i)=>{
  const mean=f=>avg(rows.map(r=>avg(r.tests.map(t=>f(t,r.y)))));
  const by=mean((t,y)=>loss(t.by[i],y)),next=mean(t=>loss(t.next[i],t.tomorrow));
  const joint=mean((t,y)=>loss(t.next[i],t.tomorrow)+loss(t.by[i]-t.next[i],y-t.tomorrow)+loss(t.by[i],y));
  return {name,joint,by,next,first:decisions(rows,i,0),hour12:decisions(rows,i,2),
   changed:checks.filter(t=>t.by[i]!==t.by[0]||t.next[i]!==t.next[0]).length};
 });
 return {n:rows.length,checks:checks.length,active:rows.filter(r=>r.y).length,scores};
}
function evaluate(frames,records,before,omit=0,remove=0){
 const m=omit?fit(data.train.filter(v=>v.id!==omit).map(v=>v.code)):fixed.model;
 assert.equal(frames.length,before.length);
 assert.equal(new Set(records.map(r=>r.key)).size,records.length);
 const rows=frames.map(f=>{
  const old=before.find(v=>v.id===f.id);
  assert.equal(old.tests.length,f.checks.length);
  const tests=f.checks.map((c,j)=>{
   const r=records.find(v=>v.id===f.id&&v.j===j),b=old.tests[j];
   assert.equal(j,c.j);assert.equal(j,b.j);assert.deepEqual(c.x,r.x);
   assert.equal(b.by[5],c.x[3]);assert.equal(b.next,c.x[4]);assert.ok(b.tomorrow<=old.y);
   const x=c.x.slice();x[5]=Math.max(0,x[5]-remove);
   const answer=predict(m,x);
   if(!omit&&!remove)assert.deepEqual(answer,r.answer);
   const [ok,d,q,l,n,P,Q,D,T]=answer;
   assert.ok(ok&&q+l+n===10000&&q+l===d);
   const by=[x[3],P,D,d],next=[x[4],Q,T,q];
   by.forEach((p,i)=>assert.ok(0<=next[i]&&next[i]<=p&&p<=10000));
   return {j,by,next,tomorrow:b.tomorrow};
  });
  return {id:f.id,role:old.role,y:old.y,tests};
 });
 assert.equal(rows.reduce((s,r)=>s+r.tests.length,0),records.length);
 return rows;
}
export function assess(index,frames,records,before,split=false){
 const rows=evaluate(frames,records,before),all=summary(rows),groups={},failed=[];
 for(const k of split?['fresh','replay']:['cohort']){
  const g=groups[k]=split?summary(rows.filter(r=>data[k].some(v=>v.id===r.id))):all;
  if(!g.active||g.active===g.n)failed.push(k+' both classes');
  const [base,,,current]=g.scores;
  for(const m of metrics)if(current[m]>base[m])failed.push(k+' '+m);
  for(const t of ['first','hour12'])for(const e of ['falseAlarms','misses']){
   if(current[t][e].some(id=>!base[t][e].includes(id)))failed.push(k+' new '+t+' '+e);
  }
 }
 for(const m of metrics)if(!all.n||all.scores[3][m]>=all.scores[0][m])failed.push('overall '+m);
 function omit(ids){
  const part=summary(rows.filter(r=>!ids.includes(r.id)));
  return {ids,n:part.n,baseline:part.scores[0].joint,joint:part.scores[3].joint};
 }
 const families=components(index,before).map(({ids})=>omit(ids));
 if(!families.length||families.some(f=>!f.n||f.joint>=f.baseline))failed.push('evaluation family');
 const refits=data.train.map(r=>{
  const {joint,by,next}=summary(evaluate(frames,records,before,r.id)).scores[3];
  return {id:r.id,joint,by,next};
 });
 const maximum=Math.max(0,...records.map(r=>r.x[5]));
 const removals=Array.from({length:maximum+1},(_,n)=>{
  const s=summary(evaluate(frames,records,before,0,n)).scores[3];
  return {removed:n,joint:s.joint,by:s.by,next:s.next,alarms:s.first.falseAlarms};
 });
 const flips=[];
 for(const r of rows)for(const t of r.tests)for(const m of ['by','next']){
  if((t[m][0]>=5000)!==(t[m][3]>=5000))flips.push({id:r.id,j:t.j,metric:m,from:t[m][0],to:t[m][3],y:m==='by'?r.y:t.tomorrow});
 }
 return {all,groups,families,refits,removals,flips,failed,rows,
  ...(split?{withoutBoth:omit([144832,144946])}:{}),
  status:failed.length?'reject':'awaiting independent review',voting:false,promote:false};
}
if(import.meta.main){
 const result=assess(notes,[...data.fresh,...data.replay],checks,upstream.rows,true);
 assert.equal(result.all.checks,94);assert.equal(result.all.scores[0].by,upstream.all.scores[5].by);
 assert.equal(result.all.scores[0].next,upstream.all.next);
 save('report',result);
 for(const g of [result.all,...Object.values(result.groups)])console.log(g.n,g.scores.map(v=>[v.name,v.joint,v.by,v.next]));
 console.log(result.failed,result.flips,result.families,result.withoutBoth);
}
