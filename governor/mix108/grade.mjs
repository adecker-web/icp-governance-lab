import assert from 'node:assert/strict';
import {notes,linked} from '../evidence101/memory.mjs';
import {mapEvents} from '../paired102/events.mjs';
import {ns} from '../stall89/data.mjs';
import {save} from './io.mjs';
import {infer} from './train.mjs';
import {fit,predict} from './model.mjs';
import fixed from './lock.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import records from './records.json' with {type:'json'};
import events from '../paired102/events.json' with {type:'json'};
import before from '../timing107/records.json' with {type:'json'};
import historical from '../timing107/sensitivity.json' with {type:'json'};
const names=['schedule','phase107','nearest7','nearest6','nearest8','transport','equal','learned','protectedEqual','phase108'];
const pos=v=>v>=5000;
const mean=v=>v.length?v.reduce((a,b)=>a+b,0)/v.length:null;
export function summary(rows){
 const cases=rows.flatMap(v=>v.checks);
 const scores=names.map((name,i)=>{
  const loss=mean(rows.map(v=>mean(v.checks.map(a=>(a.estimates[i]-10000*a.y)**2/1e8))));
  const fp=cases.filter(r=>!r.y&&pos(r.estimates[i])).length;
  const fn=cases.filter(r=>r.y&&!pos(r.estimates[i])).length;
  return {name,loss,fp,fn};
 });
 return {n:rows.length,checks:cases.length,positive:cases.filter(v=>v.y).length,scores};
}
function components(index,rows){
 const parts=[];
 for(const row of rows){
  const ids=[row.id];
  for(let i=parts.length-1;i>=0;i--)if(parts[i].some(v=>linked(index.get(row.id),index.get(v))))ids.push(...parts.splice(i,1)[0]);
  parts.push(ids.sort((a,b)=>a-b));
 }
 return parts;
}
export function assess(index,arrivals,frames,output,prior,split=false){
 assert.equal(output.length,new Set(output.map(r=>r.key)).size);
 assert.equal(output.length,frames.reduce((s,r)=>s+r.checks.length,0));
 const changed=[],adjusted=[];
 const rows=frames.map(f=>{
  const {id,t}=f,checks=[];
  const stamp=arrivals.get(index.get(id).version)?.[0];
  assert.deepEqual(infer(fixed,f),output.filter(r=>r.id===id));
  for(const c of f.checks){
   const {j,asOf,until,x,previous}=c;
   const r=output.find(v=>v.id===id&&v.j===j),earlier=prior.find(v=>v.key===previous);
   assert.equal(earlier.id,id);assert.equal(earlier.j,j);
   const [,p,next,raw,guard,equal,v7,v6,v8,transport,cap,missing]=r.answer;
   assert.equal(p,earlier.answer[5]);assert.ok(next<=p);
   assert.ok(stamp===undefined||stamp>=ns(asOf));
   if(asOf!==t&&asOf!==t+21600)continue;
   assert.equal(until,asOf+86400);
   const y=Number(stamp!==undefined&&stamp<ns(until));
   const protectedEqual=missing?cap:guard?Math.max(cap,equal):equal;
   const estimates=[x[2],earlier.answer[2],v7,v6,v8,transport,equal,raw,protectedEqual,next];
   const a={id,j,y,estimates};
   checks.push(a);
   if(pos(x[2])!==pos(next))changed.push(a);
   if(next!==raw)adjusted.push(a);
  }
  assert.ok(checks.length>0&&checks.length<=2);
  return {id,checks};
 });
 const all=summary(rows),base=all.scores[0],final=all.scores.at(-1),failed=[];
 if(!all.positive||all.positive===all.checks)failed.push('both outcomes');
 if(!rows.length||final.loss>=base.loss)failed.push('schedule');
 if(split&&final.loss>all.scores[2].loss)failed.push('Phase 107 exploratory result');
 if(!split&&rows.length&&final.loss*489283724>base.loss*439642432)failed.push('gain target');
 if(final.fp>=base.fp)failed.push('false alarms');
 if(final.fn>base.fn)failed.push('misses');
 for(const a of changed)if(pos(a.estimates.at(-1))!==!!a.y)failed.push('new error '+a.id+'/'+a.j);
 const periods={};
 if(split)for(const k of ['fresh','replay']){
  const v=summary(rows.filter(r=>data[k].some(w=>w.id===r.id)));
  if(!v.n||v.scores.at(-1).loss>v.scores[0].loss)failed.push(k);
  periods[k]=v;
 }
 function omit(ids){
  const rest=summary(rows.filter(v=>!ids.includes(v.id)));
  const old=rest.scores[0],now=rest.scores.at(-1);
  if(!rest.n||now.loss>old.loss)failed.push('omission '+ids.join('/'));
  return {ids,n:rest.n,baseline:old.loss,loss:now.loss,fp:now.fp,fn:now.fn,
   gain:old.loss?1-now.loss/old.loss:null};
 }
 const families=components(index,rows).map(omit);
 const omissions=rows.map(v=>omit([v.id]));
 return {all,rows,periods,families,omissions,changed,adjusted,failed,promote:false,voting:false,
  status:failed.length?'reject':'awaiting independent evidence'};
}
if(import.meta.main){
 const frames=[...data.fresh,...data.replay];
 const result=assess(notes,mapEvents(events),frames,records,before,true);
 const ref=historical.find(v=>v.mode==='noAge');
 for(const r of result.rows.flatMap(r=>r.checks)){
  const h=ref.rows.find(v=>v.id===r.id&&v.j===r.j);
  assert.equal(r.estimates[2],h.value);assert.equal(r.y,h.y);
 }
 const exceptions=data.train.filter(r=>r.code[5]&&r.code[6]);
 const audit=exceptions.map(r=>{
  const [t,h,c,delay,...z]=r.code;
  const prior=data.train.filter(v=>v.code[1]<t);
  const m=fit(prior.map(v=>v.code));
  const checks=[0,21600].filter(s=>!delay||s<delay).map(s=>{
   const y=Number(!!delay&&delay<=s+86400);
   const estimate=predict(m,[c,10000,0,s,h-t,...z])[3];
   return {s,y,estimate};
  });
  const without=fit(data.train.filter(a=>a.id!==r.id).map(v=>v.code));
  const weights=without.slice(0,2);
  const rows=result.rows.map(v=>({...v,checks:v.checks.map(a=>{
   const rec=records.find(q=>q.id===a.id&&q.j===a.j);
   return {...a,estimates:[...a.estimates.slice(0,-1),predict(without,rec.x)[2]]};
  })}));
  return {id:r.id,delay,prior:prior.length,checks,weights,refit:summary(rows).scores.at(-1)};
 });
 save('report',{...result,audit});
 console.log(result.all,result.failed,result.families,audit);
 console.log('Gain range',Math.min(...result.omissions.map(v=>v.gain)),Math.max(...result.omissions.map(v=>v.gain)));
 for(const [k,v] of Object.entries(result.periods))console.log(k,v.scores[0],v.scores.at(-1));
}
