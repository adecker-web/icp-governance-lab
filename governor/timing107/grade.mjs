import assert from 'node:assert/strict';
import {notes,linked} from '../evidence101/memory.mjs';
import {ns} from '../stall89/data.mjs';
import {mapEvents} from '../paired102/events.mjs';
import events from '../paired102/events.json' with {type:'json'};
import previous from '../event106/report.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import records from './records.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import {predict,scale,query,area} from './model.mjs';
import {infer} from './train.mjs';
import {save} from './io.mjs';

const m=fixed.model,avg=v=>v.length?v.reduce((a,b)=>a+b,0)/v.length:null;
const loss=(q,y)=>(q-10000*y)**2;
const names=['linear','anchored','unweighted','timing'];
export function curves(x,q,delay){
 const [p,c,t,h]=x,u=t+delay,mid=t+86400;
 assert.ok(q<=p&&u<=h);
 const A=s=>area(m,c,s,h),a=A(t),b=A(mid),z=A(h),v=A(u);
 const linear=u<=mid?scale(q,delay,86400):q+scale(p-q,u-mid,h-mid);
 const anchored=u<=mid?scale(q,v-a,b-a):q+scale(p-q,v-b,z-b);
 const input=query(x,t,u);
 return [linear,anchored,predict(m,input,false)[2],predict(m,input)[2]];
}
function measure(f,rows,prior,stamp){
 const {id,t,h,checks}=f;
 assert.equal(prior.id,id);
 const end=BigInt(prior.stop);
 assert.equal(prior.y,Number(stamp!==undefined&&stamp<=ns(h)));
 assert.deepEqual(infer(fixed,f),rows);
 const anchors=[],changes=[],exposure=[0,1].map(()=>({loss:0n,fp:0n,fn:0n}));
 let cross=null;
 for(const [j,c] of checks.entries()){
  const r=rows[j],answer=r.answer;
  assert.equal(answer[5],c.by);
  const baseline=prior.timeline.find(v=>v.at===c.asOf);
  assert.equal(baseline.by[2],c.by);
  const finish=j+1<checks.length?ns(checks[j+1].asOf):end;
  const dt=finish-ns(c.asOf);assert.ok(dt>0n);
  for(const [i,p] of [c.by,answer[1]].entries()){
   const a=exposure[i];
   a.loss+=dt*BigInt(loss(p,prior.y));
   if(p>=5000&&!prior.y)a.fp+=dt;
   if(p<5000&&prior.y)a.fn+=dt;
  }
  if(answer[1]!==c.by)changes.push({j,at:c.asOf,subnets:c.x[4],groups:answer[3],old:c.by,by:answer[1]});
  // First second the still-pending subject falls below 50% by the ORIGINAL
  // 24-hour boundary. Only the evidence available in this interval is used.
  const byDayOne=s=>predict(m,query(c.x,s,86400))[2];
  let lo=c.asOf-t,hi=Number((finish-1n)/ns(1))-t;
  if(cross===null&&byDayOne(hi)<5000){
   while(lo<hi){
    const mid=Math.floor((lo+hi)/2);
    if(byDayOne(mid)<5000)hi=mid;else lo=mid+1;
   }
   cross=lo;
  }
  if(c.asOf!==t+21600*c.step)continue;
  const tot=names.map(()=>0);
  let next,y;
  for(let hour=1;hour<=48;hour++){
   const values=curves(r.x,c.q,hour*3600);
   const label=Number(stamp!==undefined&&stamp<ns(c.asOf+hour*3600));
   values.forEach((p,i)=>{tot[i]+=loss(p,label)});
   if(hour===24){
    next=values;y=label;
    assert.equal(next[0],c.q);assert.equal(next[1],c.q);
    assert.equal(next[3],answer[2]);
   }
  }
  anchors.push({j,y,next,tot});
 }
 assert.ok(anchors.length>0);
 const deadline=exposure.map(a=>({loss:Number(a.loss)/Number(end-ns(t))/1e8,fp:Number(a.fp)/1e9,fn:Number(a.fn)/1e9}));
 assert.deepEqual(deadline[0],{loss:prior.scores[2].loss,fp:prior.scores[2].fp,fn:prior.scores[2].fn});
 return {id,t,arrival:prior.y?String(stamp):null,y:prior.y,anchors,changes,cross,deadline};
}
export function summary(rows){
 const points=rows.flatMap(v=>v.anchors);
 const scores=names.map((name,i)=>({name,
  day:avg(rows.map(r=>avg(r.anchors.map(v=>loss(v.next[i],v.y)/1e8)))),
  twoDays:avg(rows.map(r=>avg(r.anchors.map(v=>v.tot[i]/48e8)))),
  fp:points.filter(v=>!v.y&&v.next[i]>=5000).length,fn:points.filter(v=>v.y&&v.next[i]<5000).length}));
 const deadline=[0,1].map(i=>({loss:avg(rows.map(r=>r.deadline[i].loss)),
  fp:rows.reduce((s,v)=>s+v.deadline[i].fp,0),fn:rows.reduce((s,v)=>s+v.deadline[i].fn,0)}));
 return {n:rows.length,checks:points.length,positive:points.filter(v=>v.y).length,scores,deadline};
}
function parts(index,rows){
 const groups=[];
 for(const a of rows){
  const ids=[a.id];
  for(let j=groups.length-1;j>=0;j--)if(groups[j].some(i=>linked(index.get(a.id),index.get(i))))ids.push(...groups.splice(j,1)[0]);
  groups.push(ids.sort((a,b)=>a-b));
 }
 return groups;
}
export function assess(index,arrivals,frames,answers,before,split=false){
 assert.equal(answers.length,new Set(answers.map(v=>v.key)).size);
 assert.equal(answers.length,frames.reduce((a,f)=>a+f.checks.length,0));
 const rows=frames.filter(f=>f.checks.length).map(f=>measure(f,answers.filter(v=>v.id===f.id),
  before.find(r=>r.id===f.id),arrivals.get(index.get(f.id).version)?.[0]));
 assert.equal(rows.length,before.length);
 const all=summary(rows),failed=[],groups={},flips=[];
 for(const k of split?['fresh','replay']:['cohort']){
  const s=groups[k]=split?summary(rows.filter(r=>data[k].some(v=>v.id===r.id))):all;
  if(!s.positive||s.positive===s.checks)failed.push(k+' both outcomes');
  if(s.scores[3].day>s.scores[0].day)failed.push(k+' next day');
 }
 if(!rows.length||all.scores[3].day>=all.scores[0].day)failed.push('next day');
 for(const i of [0,1])if(!rows.length||all.scores[3].twoDays>=all.scores[i].twoDays)failed.push('48 hours vs '+names[i]);
 if(all.deadline[1].loss>all.deadline[0].loss)failed.push('deadline exposure');
 for(const r of rows){
  for(const k of ['fp','fn'])if(r.deadline[1][k]>r.deadline[0][k])failed.push(r.id+' deadline '+k);
  for(const a of r.anchors){
   const [from,,,to]=a.next;
   if((from>=5000)===(to>=5000))continue;
   flips.push({id:r.id,j:a.j,from,to,y:a.y});
   if((to>=5000)!==!!a.y)failed.push(r.id+' new error at '+a.j);
  }
 }
 const families=parts(index,rows).map(ids=>{
  const out=summary(rows.filter(r=>!ids.includes(r.id)));
  return {ids,n:out.n,old:out.scores[0].day,current:out.scores[3].day};
 });
 if(families.some(v=>!v.n||v.current>v.old))failed.push('family omission');
 return {all,rows,groups,families,flips,failed,...(split?{without:summary(rows.filter(r=>r.id!==144468))}:{}),
  status:failed.length?'reject':'awaiting independent review',voting:false,promote:false};
}
if(import.meta.main){
 const out=assess(notes,mapEvents(events),[...data.fresh,...data.replay],records,previous.rows,true);
 assert.equal(out.all.n,23);assert.deepEqual(out.all.deadline[0].loss,previous.all.scores[2].loss);
 save('report',out);
 console.log(out.all,out.failed,out.flips,out.families,out.without.scores.map(v=>v.day));
 console.log(out.rows.find(v=>v.id===144468),out.rows.find(v=>v.id===144832).changes);
}
