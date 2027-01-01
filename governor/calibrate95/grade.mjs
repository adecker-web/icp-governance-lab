import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {save,hash} from './io.mjs';
import {lock} from './lock.mjs';
import {methods,forecast} from './model.mjs';
import {metrics} from '../stall89/grade.mjs';
import weights from './model.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};

import old from '../adoption93/independent.json' with {type:'json'};

export function compare(records,methods){
 const stats=metrics(records.map(x=>x.slice(0,2)),methods);
 if(!stats)return null;
 const candidate=methods.length-1;
 const ids=[...new Set(records.map(x=>x[2]))];
 const paired=ids.map(id=>{
  const rows=records.filter(x=>x[2]===id);
  const loss=methods.map((_,i)=>rows.reduce((a,[p,y])=>a+(p[i]-y*10000)**2,0));
  return {id,n:rows.length,loss};
 });
 const against={};
 for(const [j,k] of methods.slice(0,-1).entries()){
  const deltas=paired.map(r=>r.loss[j]-r.loss[candidate]);
  const net=stats.results[k].loss-stats.results.calibrated.loss;
  assert.equal(net,deltas.reduce((a,b)=>a+b,0));
  const loo=paired.map((r,i)=>(net-deltas[i])/((stats.n-r.n)*1e8));
  against[k]={wins:deltas.filter(x=>x>0).length,ties:deltas.filter(x=>!x).length,
   range:paired.length>1?[Math.min(...loo),Math.max(...loo)]:null};
 }
 return {...stats,against};
}

export function summary(rows){
 const sets={daily:[],active:[],inactive:[],delay:[],deferred:[],used:[],held:[],conflict:[]},ids=new Set();
 let changed=0;
 for(const row of rows){
  const {id,days,d,delay,answer,active,y,x}=row;
  assert.ok(!ids.has(id)&&Number.isSafeInteger(id));ids.add(id);
  assert.ok(y.length===21&&days.length===21&&[0,1].includes(active));
  assert.ok(Number.isInteger(d)&&[-1,1,2].includes(d));
  if(d>=0){
   assert.deepEqual(answer,forecast(weights,x));assert.equal(answer[0][0],1);
   const [[,w,blend,prob,hold,diag]]=answer;
   assert.deepEqual(delay,[x[1],x[2],x[5]?x[1]:x[2],blend,prob]);
   if(hold){assert.equal(w,0);assert.equal(prob,x[1])}
   const a=[delay,active,id];
   sets.delay.push(a);sets[hold?'held':'used'].push(a);
   if(x[5])sets.deferred.push(a);
   if(diag&1)sets.conflict.push(a);
  }else assert.ok(!answer&&!delay&&!x);
  for(const [j,p] of days.entries()){
   if(j!==d)assert.ok(p[0]===p[1]&&p[1]===p[2]&&p[2]===p[3]&&p[3]===p[4]);
   if(p[2]!==p[4])changed++;
   const v=[p,y[j],id];
   sets.daily.push(v);sets[active?'active':'inactive'].push(v);
  }
 }
 const over=methods.map((_,i)=>sets.delay.filter(([p,y])=>!y&&p[i]>=5000).length);
 const under=methods.map((_,i)=>sets.delay.filter(([p,y])=>y&&p[i]<5000).length);
 return {releases:ids.size,changed,over,under,
  ...Object.fromEntries(Object.entries(sets).map(([key,items])=>[key,compare(items,methods)]))};
}
export function checks(g,n){
 if(g?.releases!==n||g.daily?.n!==n*21||!g.active?.n||!g.inactive?.n||g.active.n+g.inactive.n!==n*21||
    !g.delay?.positive||g.delay.positive>=g.delay.n||g.delay.n>n||
    (g.held?.n??0)+(g.used?.n??0)!==g.delay.n)return ['coverage'];
 const failures=[];
 if(!(g.over?.[4]<g.over?.[2]))failures.push('false starts');
 if(!(g.under?.[4]<=g.under?.[2]))failures.push('missed starts');
 if(!(g.delay.results.calibrated.abs<=g.delay.results.guarded94.abs))failures.push('calibration');
 for(const k of ['delay','daily','active','inactive']){
  const a=g[k].results.calibrated.loss;
  for(const ref of k==='delay'?methods.slice(0,-1):['guarded94']){
   const b=g[k].results[ref].loss;
   if(![a,b].every(v=>Number.isSafeInteger(v)&&v>=0)||(k==='delay'?a>=b:a>b))failures.push(k+'.'+ref);
  }
 }
 return failures;
}
export function grade(){
 assert.deepEqual(lock(),fixed);
 const groups={},failures={};
 for(const [k,n] of [['fresh',6],['replay',19]]){
  const g=summary(data[k].map(r=>{
   const {active,delay,y}=old.labels.find(a=>a.id===r.id);
   assert.equal(r.d,delay??-1);
   return {...fixed.rows.find(a=>a.id===r.id),active,y,x:r.x};
  }));
  groups[k]=g;failures[k]=checks(g,n);
 }
 return {groups,failures,lock:hash(readFileSync('calibrate95/lock.json')),status:Object.values(failures).flat().length?'reject':'hold',promote:false,voting:false};
}
if(import.meta.main){
 const result=grade();save('report',result);
 console.log(result.status,result.failures);
 for(const [group,g] of Object.entries(result.groups)){
  console.log(group,g.used?.n,g.changed,g.over,g.under,g.deferred?.n,g.conflict?.n);
  for(const t of ['delay','daily','active','inactive']){
   const vals=Object.values(g[t].results);console.log(t,vals.map(x=>x.brier.toFixed(6)),vals.slice(0,-1).map(v=>(100*(vals.at(-1).loss/v.loss-1)).toFixed(2)));
  }
 }
}
