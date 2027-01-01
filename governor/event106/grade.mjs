import assert from 'node:assert/strict';
import {ns} from '../stall89/data.mjs';
import {notes,linked} from '../evidence101/memory.mjs';
import {mapEvents} from '../paired102/events.mjs';
import events from '../paired102/events.json' with {type:'json'};
import previous from '../transfer105/report.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import records from './records.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import {infer} from './train.mjs';
import {predict} from './model.mjs';
import {save} from './io.mjs';

const names=['hold','first','event','poll'];
export const poll=t=>Math.ceil((t-780)/1800)*1800+780;
function evaluate(index,arrivals,f,prior,rows){
 const {id,t,h,checks}=f;
 const first=arrivals.get(index.get(id).version)?.[0];
 assert.ok(first===undefined||first>=ns(t));
 const y=Number(first!==undefined&&first<=ns(h));
 assert.equal(prior.y,y);assert.equal(prior.id,id);
 const stop=first!==undefined&&first<ns(t+43200)?first:ns(t+43200);
 if(stop===ns(t))return null;
 assert.deepEqual(rows,infer(fixed,f));
 assert.equal(checks[0].asOf,t);
 for(const c of checks){
  assert.ok(ns(c.asOf)<stop&&c.seen.every(v=>BigInt(v[0])<ns(c.asOf)));
  assert.equal(c.x[0],prior.tests[c.step].by[5]);
 }
 const times=[...new Set(checks.flatMap(c=>[c.asOf,poll(c.asOf)]))].sort((a,b)=>a-b).filter(v=>ns(v)<stop);
 const totals=names.map(()=>({error:0n,fp:0n,fn:0n}));
 const timeline=[];
 for(const [i,at] of times.entries()){
  const c=checks.findLast(v=>v.asOf<=at),b=checks.findLast(v=>poll(v.asOf)<=at);
  const [p,n,k]=c.x,[,q,novel,trigger,,naive]=rows[c.j].answer;
  const sampled=predict(fixed.model,[p,n,b?.x[2]??0])[1];
  const by=[p,naive,q,sampled];
  const dt=(i+1<times.length?ns(times[i+1]):stop)-ns(at);
  assert.ok(dt>0n);
  for(const [j,v] of by.entries()){
   const a=totals[j];a.error+=dt*BigInt((v-10000*y)**2);
   if(v>=5000&&!y)a.fp+=dt;
   if(v<5000&&y)a.fn+=dt;
  }
  if(c.asOf===at||timeline.at(-1)?.by[3]!==sampled)timeline.push({at,j:c.j,k,novel,trigger,by});
 }
 const scores=totals.map((s,i)=>({name:names[i],loss:Number(s.error)/Number(stop-ns(t))/1e8,
  fp:Number(s.fp)/1e9,fn:Number(s.fn)/1e9}));
 return {id,t,y,children:f.e.children.map(v=>v[0]),stop:String(stop),seconds:Number(stop-ns(t))/1e9,timeline,scores};
}
export function summary(rows){
 const total=fn=>rows.reduce((s,r)=>s+fn(r),0);
 const scores=names.map((name,i)=>({name,loss:rows.length?total(r=>r.scores[i].loss)/rows.length:null,
  fp:total(r=>r.scores[i].fp),fn:total(r=>r.scores[i].fn),changed:total(r=>Number(r.timeline.some(v=>v.by[0]!==v.by[i])))}));
 return {n:rows.length,active:total(r=>r.y),scores};
}
function components(index,rows){
 const parts=[];
 for(const r of rows){
  const ids=[r.id];
  for(let i=parts.length-1;i>=0;i--)if(parts[i].some(id=>linked(index.get(id),index.get(r.id))))ids.push(...parts.splice(i,1)[0]);
  parts.push(ids.sort((a,b)=>a-b));
 }
 return parts;
}
export function assess(index,arrivals,frames,answers,before,split=false){
 assert.equal(frames.length,before.length);
 assert.equal(answers.length,new Set(answers.map(v=>v.key)).size);
 assert.equal(answers.length,frames.reduce((a,f)=>a+f.checks.length,0));
 const rows=frames.map((f,i)=>evaluate(index,arrivals,f,before[i],answers.filter(r=>r.id===f.id))).filter(Boolean);
 const all=summary(rows),groups={},failed=[];
 for(const k of split?['fresh','replay']:['cohort']){
  const g=groups[k]=split?summary(rows.filter(r=>data[k].some(v=>v.id===r.id))):all;
  if(!g.active||g.n===g.active)failed.push(k+' both classes');
  if(g.scores[2].loss>g.scores[0].loss)failed.push(k+' loss');
 }
 if(!rows.length||all.scores[2].loss>=all.scores[0].loss)failed.push('overall loss');
 if(all.scores[3].loss>all.scores[0].loss)failed.push('polling loss');
 for(const r of rows)for(const key of ['fp','fn'])if(r.scores[2][key]>r.scores[0][key])failed.push(r.id+' '+key);
 const families=components(index,rows).map(ids=>{
  const inside=summary(rows.filter(r=>ids.includes(r.id))),outside=summary(rows.filter(r=>!ids.includes(r.id)));
  return {ids,improved:inside.scores[2].loss<inside.scores[0].loss,hold:outside.scores[0].loss,event:outside.scores[2].loss};
 });
 if(families.filter(f=>f.improved).length<2)failed.push('fewer than two improving families');
 if(families.some(f=>f.event===null||f.event>=f.hold))failed.push('leave one family out');
 const calls={falseAlarms:rows.filter(r=>r.timeline[0].by[0]>=5000&&!r.y).map(r=>r.id),
  misses:rows.filter(r=>r.timeline[0].by[0]<5000&&r.y).map(r=>r.id)};
 const single=data.train.filter(v=>v.code[1]&&v.code[2]).map(v=>v.id);
 return {all,groups,calls,single,families,rows,failed,checks:answers.length,
  status:failed.length?'reject':'awaiting independent review',promote:false,voting:false};
}
if(import.meta.main){
 const out=assess(notes,mapEvents(events),[...data.fresh,...data.replay],records,previous.rows,true);
 assert.equal(out.all.n,23);assert.equal(out.checks,50);
 save('report',out);
 console.log(out.all,out.failed,out.calls,out.single);
 for(const row of out.rows.filter(r=>r.timeline.some(v=>v.k||v.novel)))console.log(row.id,row.timeline.map(v=>[new Date(v.at*1000).toISOString(),v.k,v.by]));
}
