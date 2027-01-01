import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {save,hash} from './io.mjs';
import {lock} from './lock.mjs';
import {daily,delayed,forecast} from './model.mjs';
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
  const net=stats.results[k].loss-stats.results.guarded.loss;
  assert.equal(net,deltas.reduce((a,b)=>a+b,0));
  const loo=paired.map((r,i)=>(net-deltas[i])/((stats.n-r.n)*1e8));
  against[k]={wins:deltas.filter(x=>x>0).length,ties:deltas.filter(x=>!x).length,
   range:paired.length>1?[Math.min(...loo),Math.max(...loo)]:null};
 }
 return {...stats,against};
}

function mixed(rows,indices){
 const cells=new Map();
 for(const r of rows){
  if(r.d<0)continue;
  const key=indices.map(i=>r.x[i]).join('/');
  if(!cells.has(key))cells.set(key,[[],[]]);
  cells.get(key)[r.active].push(r.id);
 }
 const conflicting=[...cells.values()].filter(([a,b])=>a.length&&b.length);
 return {groups:cells.size,conflicting,mixed:conflicting.flat(2).length,
  least:conflicting.reduce((n,[a,b])=>n+Math.min(a.length,b.length),0)};
}
export function summary(rows){
 const sets={daily:[],active:[],inactive:[],delay:[]},ids=new Set();
 let handled=0,changed=0;
 for(const row of rows){
  const {id,days,d,delay,answer,active,y,x}=row;
  assert.ok(!ids.has(id)&&Number.isSafeInteger(id));ids.add(id);
  assert.ok(y.length===21&&days.length===21&&[0,1].includes(active));
  assert.ok(Number.isInteger(d)&&[-1,1,2].includes(d));
  if(d>=0){
   assert.deepEqual(answer,forecast(weights,x));assert.equal(answer[0][0],1);
   const [[,p,,,q,flags]]=answer;
   assert.deepEqual(delay.slice(2),[x[9],p,q]);
   if(flags)assert.equal(q,x[9]);else handled++;
   sets.delay.push([delay,active,id]);
  }else assert.ok(!answer&&!delay);
  for(const [j,p] of days.entries()){
   if(j!==d||answer[0][5])assert.equal(p[0],p[2]);
   if(p[0]!==p[2])changed++;
   const v=[p,y[j],id];
   sets.daily.push(v);sets[active?'active':'inactive'].push(v);
  }
 }
 const over=delayed.map((_,i)=>sets.delay.filter(([p,y])=>!y&&p[i]>=5000).length);
 const under=delayed.map((_,i)=>sets.delay.filter(([p,y])=>y&&p[i]<5000).length);
 return {releases:ids.size,handled,changed,over,under,prior:mixed(rows,[0,4]),context:mixed(rows,[0,1,2,3,4,5,6,7,8]),
  ...Object.fromEntries(Object.entries(sets).map(([key,items])=>[key,compare(items,key==='delay'?delayed:daily)]))};
}
export function checks(g,n){
 if(g?.releases!==n||g.daily?.n!==n*21||!g.active?.n||!g.inactive?.n||g.active.n+g.inactive.n!==n*21||
    !g.delay?.positive||g.delay.positive>=g.delay.n||g.delay.n>n||!Number.isInteger(g.handled)||g.handled>g.delay.n)return ['coverage'];
 const failures=[];
 if(g.handled*2<g.delay.n)failures.push('coverage');
 if(!(g.over?.[4]<g.over?.[2]))failures.push('false starts');
 for(const k of ['delay','daily','active','inactive']){
  const a=g[k].results.guarded.loss;
  for(const ref of k==='delay'?delayed.slice(0,3):['adoption93']){
   const b=g[k].results[ref].loss;
   if(![a,b].every(v=>Number.isSafeInteger(v)&&v>=0)||(k==='delay'||k==='daily'?a>=b:a>b))failures.push(k+'.'+ref);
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
 return {groups,failures,lock:hash(readFileSync('context94/lock.json')),status:Object.values(failures).flat().length?'reject':'hold',promote:false,voting:false};
}
if(import.meta.main){
 const result=grade();save('report',result);
 console.log(result.status,result.failures);
 for(const [group,g] of Object.entries(result.groups)){
  console.log(group,g.handled,g.changed,g.over,g.under,g.prior.mixed,g.context.mixed);
  for(const t of ['delay','daily','active','inactive']){
   const vals=Object.values(g[t].results);console.log(t,vals.map(x=>x.brier.toFixed(6)),vals.slice(0,-2).map(v=>(100*(vals.at(-1).loss/v.loss-1)).toFixed(2)));
  }
 }
}
