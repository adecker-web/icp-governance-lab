import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {metrics} from '../stall89/grade.mjs';
import {hash,save} from './io.mjs';
import {lock} from './lock.mjs';
import {daily,delayed,forecast,query} from './model.mjs';
import model from './model.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import ind from './independent.json' with {type:'json'};
import old from '../experts90/independent.json' with {type:'json'};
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
  const net=stats.results[k].loss-stats.results.intent.loss;
  assert.equal(net,deltas.reduce((a,b)=>a+b,0));
  const loo=paired.map((r,i)=>(net-deltas[i])/((stats.n-r.n)*1e8));
  against[k]={wins:deltas.filter(x=>x>0).length,ties:deltas.filter(x=>!x).length,
   range:paired.length>1?[Math.min(...loo),Math.max(...loo)]:null};
 }
 return {...stats,against};
}
export function summary(rows){
 const ids=new Set(),all=[],active=[],inactive=[],delay=[],waiting=[];
 const support={direct:[0,0,0],peer:[0,0,0],repeat:[0,0],unseenCombination:0,unchanged:0};
 for(const {id,days,active:seen,y,inputs,delay:index} of rows){
  assert.ok(Number.isSafeInteger(id)&&!ids.has(id));ids.add(id);
  assert.ok([0,1].includes(seen)&&[days,inputs,y].every(a=>a.length===21));
  assert.equal(index,inputs.findIndex(x=>x[2]===1)===-1?null:inputs.findIndex(x=>x[2]===1));
  days.forEach(([p,q],d)=>{
   const x=inputs[d],a=forecast(model,x);
   assert.equal(x[0],d);assert.equal(a[0][0],1);
   assert.deepEqual(a[1],p.slice(4));assert.deepEqual(a[4],q);
   assert.equal(!!q,d===index);
   const record=[p,y[d],id];
   all.push(record);(seen?active:inactive).push(record);
   if(x[2]<2){
    waiting.push(record);
    support.direct[x[5]]++;support.peer[x[3]]++;support.repeat[x[4]]++;
    if(!a[2][4])support.unseenCombination++;
   }else{
    assert.equal(p[4],p[6]);support.unchanged++;
   }
   if(q)delay.push([q,seen,id]);
  });
 }
 return {releases:ids.size,daily:compare(all,daily),active:compare(active,daily),inactive:compare(inactive,daily),
  waiting:compare(waiting,daily),delay:compare(delay,delayed),support};
}
export function checks(g,n){
 if(g?.releases!==n||g.daily?.n!==n*21||!g.active?.n||!g.inactive?.n||g.active.n+g.inactive.n!==n*21||
    !g.delay?.n||!g.delay.positive||g.delay.n<=g.delay.positive||g.delay.n>n)return ['coverage'];
 const failed=[];
 for(const [task,k] of [...['guarded91','family','stat89','age90'].map(k=>['daily',k]),['active','guarded91'],
  ['inactive','guarded91'],['delay','restart89'],['delay','family']]){
  const a=g[task].results?.intent?.loss,b=g[task].results?.[k]?.loss;
  if(![a,b].every(v=>Number.isSafeInteger(v)&&v>=0)||(task==='active'?a>b:a>=b))failed.push(task+'.'+k);
 }
 return failed;
}
export function grade(){
 assert.deepEqual(lock(),fixed);
 assert.equal(hash(readFileSync('intent92/lock.json')),ind.lock);
 assert.deepEqual(ind.labels.map(({id,active,y})=>({id,active,y})),old.labels);
 const groups={},failures={};
 for(const [k,n] of [['fresh',6],['replay',19]]){
  const g=summary(data[k].map(r=>({...ind.labels.find(x=>x.id===r.id),
   days:fixed.rows.find(x=>x.id===r.id).days,inputs:r.days.map((_,d)=>query(r,d))})));
  for(const t of ['daily','active','inactive','delay'])
   assert.deepEqual((t==='delay'?delayed:daily).map(j=>g[t].results[j].loss),ind.errors[k][t]);
  groups[k]=g;failures[k]=checks(g,n);
 }
 return {groups,failures,lock:ind.lock,status:Object.values(failures).flat().length?'reject':'hold',promote:false,voting:false};
}
if(import.meta.main){
 const report=grade();save('report',report);
 console.log(report.status,report.failures);
 for(const [k,g] of Object.entries(report.groups))console.log(k,g.support,g.daily.against.guarded91,g.delay.against.restart89);
}
