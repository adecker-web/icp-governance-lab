import assert from 'node:assert/strict';
import {fit,predict} from './model.mjs';
import {infer} from './train.mjs';
import {save} from './io.mjs';
import data from './input.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import records from './records.json' with {type:'json'};
import original from '../mix108/report.json' with {type:'json'};
import study from '../mix108/rehearsal.json' with {type:'json'};

const mean=v=>v.length?v.reduce((s,a)=>s+a,0)/v.length:null;
const wrong=(p,y)=>(p>=5000)!==Boolean(y);
export function score(rows){
 const checks=rows.flatMap(r=>r.checks);
 const n=rows.length,count=checks.length;
 function metric(k){
  return {loss:mean(rows.map(r=>mean(r.checks.map(c=>(c[k]/1e4-c.y)**2)))),
   fp:checks.filter(c=>!c.y&&c[k]>=5000).length,fn:checks.filter(c=>c.y&&c[k]<5000).length};
 }
 function review(flag){
  const flagged=checks.filter(flag);
  const errors=checks.filter(c=>wrong(c.before,c.y)).length;
  const caught=flagged.filter(c=>wrong(c.before,c.y)).length,kept=errors-caught;
  const cost=units=>(kept*100+flagged.length*units)/100;
  return {flagged:flagged.length,caught,correct:flagged.length-caught,remaining:kept,
   coverage:count?1-flagged.length/count:null,low:cost(10),cost:cost(25),high:cost(50)};
 }
 const earlier=checks.every(c=>typeof c.past==='boolean');
 return {n,checks:count,positive:checks.filter(c=>c.y).length,before:metric('before'),after:metric('after'),
  changes:checks.filter(c=>(c.before>=5000)!==(c.after>=5000)).length,
  newErrors:checks.filter(c=>!wrong(c.before,c.y)&&wrong(c.after,c.y)).length,
  none:review(()=>false),close:review(c=>Math.abs(c.before-5000)<=1000),
  previous:earlier&&count?review(c=>c.past):null,team:review(c=>c.action!==0)};
}
export function assess(frames,output,prior,historical=false){
 assert.deepEqual(output,frames.flatMap(f=>infer(fixed,f)));
 assert.equal(output.length,new Set(output.map(r=>r.key)).size);
 const rows=prior.rows.map(row=>{
  const f=frames.find(r=>r.id===row.id);
  assert.ok(f&&row.checks.length>0&&row.checks.length<=2);
  const checks=row.checks.map(({id,j,y,estimates})=>{
   const v=f.checks[j],r=output.find(a=>a.id===id&&a.j===j);
   assert.equal(v.asOf+86400,v.until);
   const [,deadline,after,before,action]=r.answer;
   assert.ok(deadline===r.x[2]&&after<=deadline&&before===estimates[9]&&before===r.x[3]);
   const past=historical?study.decisions.find(a=>a.id===id&&a.j===j).checks.pastError:undefined;
   return {id,j,y,before,after,action,...(historical?{past}:{})};
  });
  return {id:row.id,checks};
 });
 const all=score(rows),failed=[];
 if(!all.positive||all.positive===all.checks)failed.push('both outcomes');
 if(all.team.cost>=all.none.cost)failed.push('review cost');
 if(4*all.team.flagged>all.checks)failed.push('review budget');
 if(2*all.team.caught<all.none.remaining||!all.none.remaining)failed.push('error detection');
 if(!all.n||all.after.loss>=all.before.loss)failed.push('probability loss');
 if(all.newErrors||all.after.fn>all.before.fn)failed.push('new error');
 const groups={};
 if(historical)for(const k of ['fresh','replay']){
  const part=score(rows.filter(r=>data[k].some(f=>f.id===r.id)));
  groups[k]=part;
  if(part.after.loss>part.before.loss)failed.push(k);
 }
 const families=prior.families.map(({ids})=>{
  const part=score(rows.filter(r=>!ids.includes(r.id)));
  return {ids,n:part.n,baseline:part.none.cost,cost:part.team.cost};
 });
 if(families.some(r=>!r.n||r.cost>r.baseline))failed.push('family removal');
 const refits=data.train.map(({id})=>{
  const m=fit(data.train.filter(v=>v.id!==id).map(a=>a.code),data.train[34].code[0]);
  let flips=0;
  const copy=rows.map(r=>({id:r.id,checks:r.checks.map(c=>{
   const v=output.find(q=>q.id===r.id&&q.j===c.j);
   const [,,after,,action]=predict(m,v.x);
   flips+=Number(action!==c.action);
   return {...c,after,action};
  })}));
  const s=score(copy);
  return {id,teams:m.slice(0,2).map(v=>v.slice(0,3)),flips,loss:s.after.loss,
   cost:s.team.cost,flagged:s.team.flagged,caught:s.team.caught};
 });
 if(refits.some(v=>v.cost>=all.none.cost))failed.push('memory removal');
 return {all,rows,groups,families,refits,failed,promote:false,voting:false,
  status:failed.length?'reject':'awaiting independent evidence'};
}
if(import.meta.main){
 const report=assess([...data.fresh,...data.replay],records,original,true);
 assert.ok(Math.abs(report.all.before.loss-original.all.scores[9].loss)<1e-15);
 save('report',report);
 console.log(report.all,report.failed,report.families);
 for(const key of ['cost','flagged','caught','flips'])console.log(key,Math.min(...report.refits.map(r=>r[key])),Math.max(...report.refits.map(r=>r[key])));
}
