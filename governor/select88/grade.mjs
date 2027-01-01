import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {save,hash,load} from './io.mjs';
import {lock,digest} from './lock.mjs';
import {stages} from './model.mjs';
import fixed from './lock.json' with {type:'json'};
import panel from './panel.json' with {type:'json'};
import base from '../gen51/outputs.json' with {type:'json'};
const read=n=>JSON.parse(readFileSync('select88/'+n+'.json'));
function totals(rows,names){
 assert.ok(rows.length>0);
 const loss=Object.fromEntries(names.map((k,i)=>[k,rows.reduce((s,r)=>{
  assert.ok(Number.isInteger(r.p[i])&&r.p[i]>=0&&r.p[i]<=10000);
  return s+(r.p[i]-10000*r.y)**2;
 },0)]));
 const brier=Object.fromEntries(names.map(k=>[k,Number((loss[k]/(1e8*rows.length)).toFixed(8))]));
 return {n:rows.length,positive:rows.filter(r=>r.y).length,brier,loss};
}
export function evaluate(group,scores){
 const releases=panel[group],a=[],d=[];
 const names=group==='fresh'?fixed.daily.slice(0,5):fixed.daily;
 for(const r of releases){
  const p=fixed.rows.find(v=>v.id===r.id),z=scores.labels.find(v=>v.id===r.id);
  assert.ok(p&&z&&z.daily.length===21&&p.days.length===21&&[0,1].includes(z.y));
  assert.ok(z.daily.every(v=>[0,1].includes(v)&&v<=z.y));
  a.push({y:z.y,p:p.adoption});
  for(let j=0;j<21;j++){
   assert.equal(p.days[j].length,names.length);
   d.push({p:p.days[j],y:z.daily[j],stage:r.day[j][2],adopt:z.y});
  }
 }
 const adoption=totals(a,fixed.adoption),daily=totals(d,names);
 const sums=Object.fromEntries([['adopt',adoption],['daily',daily]].flatMap(([t,r])=>
  Object.entries(r.loss).map(([k,v])=>[t+'.'+k,v])));
 assert.deepEqual(sums,scores.squared[group]);
 const parts=rows=>rows.length?totals(rows,names):null;
 const byStage=Object.fromEntries(stages.map((k,i)=>[k,parts(d.filter(r=>r.stage===i))]));
 return {adoption,daily,inactive:parts(d.filter(r=>!r.adopt)),byStage};
}
export function gate(panels,retention,k){
 const reasons=[];
 for(const group of ['fresh','replay']){
  const x=panels[group];
  if(x?.adoption?.n!==(group==='fresh'?6:19)||x?.daily?.n!==x.adoption.n*21){reasons.push(group+'.coverage');continue}
  const compare=(scope,against,weak=false)=>{
   const v=x[scope]?.loss;
   for(const b of against){
    if(![v?.[k],v?.[b]].every(z=>Number.isSafeInteger(z)&&z>=0))reasons.push(group+'.'+scope+'.missing');
    else if(weak?v[k]>v[b]:v[k]>=v[b])reasons.push(group+'.'+scope+'.'+b);
   }
  };
  compare('adoption',['kind','frozen']);
  compare('daily',group==='fresh'?['calendar','frozen']:['calendar','frozen','feedback87','before87']);
  compare('inactive',['calendar'],true);
 }
 const actions=retention?.[k]?.actions;
 if(actions?.length!==190||!actions.every((v,i)=>v===base[i].output[2]))reasons.push('retention');
 return {decision:reasons.length?'reject':'hold for prospective evidence',reasons,promote:false};
}
export function grade(scores,retention){
 assert.deepEqual(lock(),fixed);
 assert.equal(scores.lock,hash(readFileSync('select88/lock.json')));
 assert.deepEqual(scores.labels.map(r=>r.id),fixed.rows.map(r=>r.id));
 assert.deepEqual(retention.frozen.actions,base.map(r=>r.output[2]));
 const panels={fresh:evaluate('fresh',scores),replay:evaluate('replay',scores)};
 const candidates={};
 for(const k of ['free','bounded']){
  const drift=retention[k].actions.flatMap((a,i)=>a===base[i].output[2]?[]:[i]);
  assert.deepEqual(drift,retention[k].changed);
  candidates[k]={...gate(panels,retention,k),changed:drift.length};
 }
 return {lock:scores.lock,independent:digest(scores),retention:digest(retention),cases:base.length,
  panels,candidates,prospective:{...fixed.prospective,status:'pending'},voting:false};
}
if(import.meta.main){
 const offline=process.argv.includes('--offline');
 const scores=offline?read('independent'):load('independent');
 const retention=offline?read('retention'):load('retention');
 const report=grade(scores,retention);
 save('report',report);
 console.log(report.candidates);
}
