import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {fit,forecast,queries,marks,names,hour,end} from './model.mjs';
import {digest,projections,lock} from './lock.mjs';
import {ns,source} from '../stall89/data.mjs';
import {observed} from './data.mjs';
import m from './model.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import prior from '../compete97/lock.json' with {type:'json'};
import notes from '../forecast87/notes.json' with {type:'json'};
import truth from '../adoption93/independent.json' with {type:'json'};

const before=(v,s)=>v!==null&&BigInt(v)<ns(s);
const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
const loss=(p,y)=>(p-10000*y)**2/1e8;
export const omissions=data.train.map((_,i)=>fit(data.train.filter((_,j)=>j!==i)));
export function assess(r,event,late,model=m,omit=omissions){
 const {id,x,d}=r,{self,peer,cause}=event;
 assert.equal(id,event.id);assert.equal(x[2],d);
 const h=end(d),active=Number(self!==null),times=projections(model,x);
 const intervals=times[0][1].map(p=>p[2]),checks=[],causes=[];
 for(const [t,answers,alt] of times){
  if(t===24*hour||t===h){
   const actual=t===h||before(self,t)||before(peer,t)?cause:0;
   causes.push({t,actual,values:answers.map(a=>a[1])});
  }
  if(t===h||before(self,t))continue;
  const seen=Number(before(peer,t));
  if(seen){assert.ok(alt);answers[3]=alt}
  const yes=Number(before(self,t+24*hour)||active&&t+24*hour>=h);
  const by=answers.map(a=>a[0][1]),next=answers.map(a=>a[0][2]);
  const values=[by[3]];
  if(marks.includes(t))for(const sub of omit)values.push(forecast(sub,[...x,t,seen])[0][1]);
  const row={t,seen,yes,by,next};
  if(marks.includes(t))row.range=[Math.min(...values),Math.max(...values)];
  checks.push(row);
 }
 assert.equal(checks[0].by[3],x[0]);
 return {id,d,x,active,intervals,checks,causes,late,event};
}
function compare(rows,keep){
 const n=rows.reduce((sum,r)=>sum+r.checks.filter(a=>keep(a.t)).length,0);
 const stats={n};
 for(const key of ['by','next'])stats[key]=names.map((_,j)=>mean(rows.map(r=>
  mean(r.checks.filter(a=>keep(a.t)).map(a=>loss(a[key][j],key==='by'?r.active:a.yes))))));
 return stats;
}
export function summary(rows,count){
 const started=rows.filter(r=>r.active),linked=rows.filter(r=>r.x[3]),waiting=rows.filter(r=>r.checks.some(a=>a.t===48*hour));
 const first=rows.map(r=>r.checks[0]);
 const interval=names.map((_,j)=>{
  let hits=0;const widths=[],errors=[];
  for(const r of started){
   const [lo,mid,hi]=r.intervals[j],s=BigInt(r.event.self);
   if(ns(lo)<=s&&s<=ns(hi))hits++;
   widths.push((hi-lo)/hour);errors.push(Math.abs(Number(s)/1e9-mid)/hour);
  }
  errors.sort((a,b)=>a-b);const i=Math.floor(errors.length/2);
  return {hits,width:mean(widths),medianError:errors.length?(errors[i]+errors[errors.length-1-i])/2:null};
 });
 const cause=[0,1].map(i=>names.map((_,j)=>mean(linked.map(r=>{
  const a=r.causes[i];return a.values[j].reduce((sum,p,k)=>sum+loss(p,Number(a.actual===(k+1)%3)),0);
 }))));
 const follow=waiting.map(r=>({id:r.id,y:r.active,values:[r.late,...r.checks.find(a=>a.t===48*hour).by]}));
 const checkpoints=marks.map(t=>{
  const samples=rows.map(r=>[r,r.checks.find(a=>a.t===t)]).filter(([,a])=>a);
  return {t,n:samples.length,active:samples.filter(([r])=>r.active).length,
   by:names.map((_,j)=>mean(samples.map(([r,a])=>loss(a.by[j],r.active)))),
   next:names.map((_,j)=>mean(samples.map(([,a])=>loss(a.next[j],a.yes))))};
 });
 return {count,windows:count*21,n:rows.length,active:started.length,linked:linked.length,interval,cause,checkpoints,
  over:names.map((_,j)=>rows.filter((r,i)=>!r.active&&first[i].by[j]>=5000).length),
  under:names.map((_,j)=>rows.filter((r,i)=>r.active&&first[i].by[j]<5000).length),
  scores:compare(rows,t=>marks.includes(t)),daily:compare(rows,t=>t%86400===0),
  follow:{n:waiting.length,brier:[0,1,2,3,4].map(j=>mean(follow.map(r=>loss(r.values[j],r.y))))}};
}
export function checks(g,n){
 if(g.count!==n||g.windows!==n*21||!g.active||g.n<=g.active||g.n>n||g.checkpoints[0].n!==g.n)return ['coverage'];
 const fail=[];
 if(g.over[3]>g.over[1]||g.under[3]>g.under[1])fail.push('initial errors');
 for(let i=0;i<3;i++){
  if(!(g.scores.next[3]<g.scores.next[i]))fail.push('next day vs '+names[i]);
  if(!(g.scores.by[3]<=g.scores.by[i]))fail.push('by deadline vs '+names[i]);
 }
 if(!g.follow.n||g.follow.brier[4]>g.follow.brier[0])fail.push('follow-up vs Phase 97');
 if(5*g.interval[3].hits<4*g.active)fail.push('timing coverage');
 return fail;
}
export function competition(g){
 return ['24 hours','deadline'].filter((_,i)=>!g.linked||!(g.cause[i][3]<g.cause[i][2]));
}
export function grade(events,unfamiliar){
 assert.deepEqual(lock(),fixed);
 const groups={},rows=[],failures={};
 for(const [k,n] of [['fresh',6],['replay',19]]){
  const sample=data[k].filter(r=>r.x).map(r=>{
   const event=events.find(v=>v.id===r.id),old=prior.rows.find(v=>v.id===r.id);
   assert.equal(Number(event.self!==null),truth.labels.find(v=>v.id===r.id).active);
   assert.equal(digest(projections(m,r.x)),fixed.rows.find(v=>v.id===r.id).paths);
   return assess(r,event,old.answer[1][0]);
  });
  groups[k]=summary(sample,n);failures[k]=checks(groups[k],n);rows.push(...sample);
 }
 const all=summary(rows,25);
 failures.competition=competition(all);
 failures.unfamiliar=unfamiliar.n&&unfamiliar.scores.next[3]<unfamiliar.scores.next[0]?[]:['no gain over waiting'];
 return {lock:hash(readFileSync('survival98/lock.json')),groups,all,failures,
  status:Object.values(failures).flat().length?'reject':'review',promote:false,voting:false,rows};
}
if(import.meta.main){
 const read=n=>JSON.parse(readFileSync('survival98/'+n+'.json'));
 const cases=[...data.fresh,...data.replay].filter(r=>r.x);
 const events=read('events');
 if(process.argv[2]==='--inputs'){
  const {arrivals}=source(),docs=new Map(notes.list.map(r=>[r.id,r]));
  assert.deepEqual(cases.map(r=>observed(r,docs,arrivals)),events);
 }
 const r=grade(events,read('diagnostics').unfamiliar);
 save('report',r);console.log(r.status,r.failures);
 for(const [k,g] of Object.entries({...r.groups,all:r.all}))console.log(k,g.n,g.scores,g.interval[3],g.follow,g.cause.map(s=>s.slice(2)));
}
