import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {marks,baseRate,hour} from '../survival98/model.mjs';
import {assess as replay98} from '../survival98/grade.mjs';
import {ns,DAY} from '../stall89/data.mjs';
import {fit,names} from './model.mjs';
import {input,prior,name,doc,learn} from './data.mjs';
import {digest,lock,projections} from './lock.mjs';
import {hash,save} from './io.mjs';
import data from './input.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import history from '../survival98/training.json' with {type:'json'};
import report98 from '../survival98/report.json' with {type:'json'};

const avg=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
const loss=(p,y)=>(p-10000*y)**2/1e8;
function median(a){
 if(!a.length)return null;
 a.sort((x,y)=>x-y);
 const i=Math.floor(a.length/2);return (a[i]+a[a.length-1-i])/2;
}
export function assess(r,previous,m=model,pin){
 const {id,d,x}=r;
 assert.equal(previous.id,id);assert.equal(previous.d,d);
 assert.deepEqual(previous.x,x.slice(0,4));
 const paths=projections(m,x);
 if(pin)assert.equal(digest(paths),pin.paths);
 const checks=previous.checks.map(a=>{
  const [,no,yes]=paths.find(([s])=>s===a.t);
  const value=a.seen?yes:no;
  const [[ok,p,q],weights,,[bucket,n],raw,...estimates]=value;
  assert.equal(ok,1);assert.equal(weights.reduce((s,w)=>s+w),10000);
  const by=estimates.map(v=>v[0]).concat(p),next=estimates.map(v=>v[1]).concat(q);
  assert.deepEqual(by.slice(0,3),a.by.slice(1));assert.deepEqual(next.slice(0,3),a.next.slice(1));
  assert.ok(q<=p);
  const delta=yes?yes[0][1]-no[0][1]:null;
  return {t:a.t,seen:a.seen,yes:a.yes,by,next,weights,bucket,n,raw,delta};
 });
 assert.ok(checks[0].by.every(v=>v===x[0]));
 return {id,d,x,active:previous.active,self:previous.event.self,peer:previous.event.peer,
  intervals:[...previous.intervals.slice(1),paths[0][1][2]],checks};
}
function compare(rows,keep){
 const samples=rows.map(r=>[r,r.checks.filter(a=>keep(a.t))]);
 const flat=samples.flatMap(([,v])=>v);
 const result={n:flat.length};
 for(const key of ['by','next']){
  result[key]=names.map((_,i)=>avg(samples.map(([r,v])=>avg(v.map(a=>loss(a[key][i],key==='by'?r.active:a.yes))))));
  result[key+'Zeros']=names.map((_,i)=>flat.filter(a=>a[key][i]===0).length);
  result[key+'Certain']=names.map((_,i)=>flat.filter(a=>a[key][i]===10000).length);
 }
 return result;
}
export function summary(rows,count){
 const deployed=rows.filter(r=>r.active),linked=rows.filter(r=>r.x[3]),checks=rows.flatMap(r=>r.checks.filter(a=>marks.includes(a.t)));
 const timing=[0,1,2,3].map(j=>{
  let hits=0;const widths=[],errors=[],scores=[];
  for(const r of deployed){
   const [lo,mid,hi]=r.intervals[j],s=BigInt(r.self);
   if(ns(lo)<=s&&s<=ns(hi))hits++;
   const actual=Number(s)/1e9;
   widths.push((hi-lo)/hour);errors.push(Math.abs(mid-actual)/hour);
   scores.push((hi-lo+10*Math.max(0,actual-hi,lo-actual))/hour);
  }
  return {hits,width:avg(widths),medianError:median(errors),score:avg(scores)};
 });
 const certain=rows.filter(r=>r.x[0]>0&&r.x[0]<10000).flatMap(r=>r.checks).filter(a=>!a.next[5]||a.by[5]>=10000);
 const seen=checks.filter(a=>a.seen),deltas=checks.filter(a=>a.delta!==null);
 return {count,windows:count*21,n:rows.length,active:deployed.length,linked:linked.length,novel:rows.filter(r=>r.x[4]).length,
  scores:compare(rows,t=>marks.includes(t)),daily:compare(rows,t=>t%DAY===0),timing,
  falseAlarms:rows.filter(r=>!r.active&&r.checks[0].by[5]>=5000).length,
  missed:rows.filter(r=>r.active&&r.checks[0].by[5]<5000).length,
  changed:rows.filter(r=>r.checks[0].by[5]!==r.x[0]).length,certain:certain.length,
  peer:{branches:deltas.length,seen:seen.length,meanSeenChange:avg(seen.map(a=>a.delta)),maxAbsChange:Math.max(0,...deltas.map(a=>Math.abs(a.delta)))},
  floor:checks.filter(a=>a.raw[1]!==a.next[5]||a.raw[0]!==a.by[5]).length};
}
export function gates(g,count){
 const failed=[];
 if(g.count!==count||g.n>count||g.n<=g.active||!g.active||g.windows!==count*21)return ['coverage'];
 if(g.changed||g.certain)failed.push('forecast integrity');
 for(let i=0;i<5;i++){
  if(!(g.scores.by[5]<=g.scores.by[i]))failed.push('deadline vs '+names[i]);
  if(!(g.scores.next[5]<g.scores.next[i]))failed.push('next day vs '+names[i]);
 }
 const [old,now]=g.timing.slice(2);
 if(now.hits*5<g.active*4)failed.push('timing coverage');
 if(now.width>=old.width)failed.push('interval width');
 if(now.score>old.score)failed.push('interval score');
 return failed;
}
export function chronological(unfamiliar){
 const audit=[],rows=[];
 for(const r of history){
  if(unfamiliar&&doc.get(r.id).kind!==2)continue;
  const pool=prior(history,r).filter(v=>!unfamiliar||name(v)!==name(r));
  audit.push({id:r.id,ids:pool.map(v=>v.id),used:pool.length>=8});
  if(pool.length<8)continue;
  const training=learn(pool),m=fit(training),x=[baseRate(m.base),...r.x.slice(1)],d=x[2];
  const old=replay98({id:r.id,d,x},r,x[0],m.base,[]);
  const novel=Number(!training.labels.includes(name(r)));
  if(unfamiliar)assert.equal(novel,1);
  rows.push(assess({id:r.id,d,x:[...x,novel]},old,m));
 }
 return {...summary(rows,rows.length),audit};
}
export function grade(){
 assert.deepEqual(input(),data);
 assert.deepEqual(lock(),fixed);
 const groups={},rows=[],failures={};
 for(const [key,n] of [['fresh',6],['replay',19]]){
  const cases=data[key].filter(v=>v.x).map(r=>assess(r,report98.rows.find(v=>v.id===r.id),model,fixed.rows.find(v=>v.id===r.id)));
  rows.push(...cases);
  const g=summary(cases,n);groups[key]=g;failures[key]=gates(g,n);
  for(const k of ['by','next'])assert.deepEqual(g.scores[k].slice(0,3),report98.groups[key].scores[k].slice(1));
 }
 const earlier=chronological(false),unfamiliar=chronological(true),u=unfamiliar.scores.next;
 failures.unfamiliar=[0,2].filter(j=>!unfamiliar.n||!(u[5]<u[j])).map(j=>'next day vs '+names[j]);
 const all=summary(rows,25);
 return {lock:hash(readFileSync('adaptive99/lock.json')),names,groups,all,earlier,unfamiliar,failures,
  status:Object.values(failures).flat().length?'reject':'review',promote:false,voting:false,rows};
}
if(import.meta.main){
 const result=grade();
 save('report',result);console.log(result.status,result.failures);
 for(const [k,s] of Object.entries({...result.groups,all:result.all,earlier:result.earlier,unfamiliar:result.unfamiliar}))
  console.log(k,s.n,s.active,s.scores.n,s.scores.by.map(v=>v.toFixed(6)).join(' '),s.scores.next.map(v=>v.toFixed(6)).join(' '),s.timing[3]);
}
