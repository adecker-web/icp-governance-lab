import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {metrics} from '../stall89/grade.mjs';
import {hash,save} from './io.mjs';
import {lock} from './lock.mjs';
import {names,choose} from './model.mjs';
import data from '../experts90/input.json' with {type:'json'};
import truth from '../experts90/independent.json' with {type:'json'};
import frozen from './lock.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import independent from './independent.json' with {type:'json'};
export function summary(rows){
 const daily=[],active=[],inactive=[],paired=[],ids=new Set();
 const counts=Array(10).fill(0),routes=Array(5).fill(0);
 for(const {id,deployed,days,y,stages} of rows){
  assert.ok(Number.isSafeInteger(id)&&!ids.has(id));ids.add(id);
  assert.ok([0,1].includes(deployed)&&[days,y,stages].every(x=>x.length===21));
  const cases=days.map((v,d)=>{
   const [meta,result]=choose(model,stages[d],v.slice(2,6));
   assert.equal(meta[0],1);assert.deepEqual(result,v.slice(7));
   counts[meta[2]]++;routes[meta[5]]++;
   return [v,y[d]];
  });
  daily.push(...cases);(deployed?active:inactive).push(...cases);
  const errors=metrics(cases,names);
  paired.push({id,deployed,loss:names.map(k=>errors.results[k].loss)});
 }
 const total=metrics(daily,names),comparisons={};
 if(paired.length>1)for(const [j,k] of names.slice(0,-1).entries()){
  const differences=paired.map(({loss})=>loss[j]-loss[9]);
  const delta=total.results[k].loss-total.results.guarded.loss;
  assert.equal(delta,differences.reduce((a,b)=>a+b,0));
  const remaining=differences.map(v=>(delta-v)/((daily.length-21)*1e8));
  comparisons[k]={wins:differences.filter(d=>d>0).length,ties:differences.filter(d=>!d).length,
   advantage:delta/(daily.length*1e8),range:[Math.min(...remaining),Math.max(...remaining)]};
 }
 return {daily:total,active:metrics(active,names),inactive:metrics(inactive,names),paired,counts,routes,comparisons};
}
export function checks(g,n){
 if(g?.paired?.length!==n||new Set(g.paired.map(x=>x.id)).size!==n||g.daily?.n!==n*21||
    !g.active?.n||!g.inactive?.n||g.active.n+g.inactive.n!==n*21)return ['coverage'];
 const failed=[];
 for(const [task,k] of [...names.slice(1,7).map(name=>['daily',name]),['active','phase88'],['inactive','phase90']]){
  const a=g[task].results?.guarded?.loss,b=g[task].results?.[k]?.loss;
  if(![a,b].every(x=>Number.isSafeInteger(x)&&x>=0)||(task==='daily'?a>=b:a>b))failed.push(task+'.'+k);
 }
 return failed;
}
export function grade(){
 assert.deepEqual(lock(),frozen);
 assert.equal(hash(readFileSync('trust91/lock.json')),independent.lock);
 assert.equal(hash(readFileSync('experts90/lock.json')),truth.lock);
 const groups={},failures={};
 for(const [k,n] of [['fresh',6],['replay',19]]){
  const g=summary(data[k].map(r=>{
   const {id,active,y}=truth.labels.find(a=>a.id===r.id);
   return {id,y,deployed:active,days:frozen.rows.find(v=>v.id===id).days,stages:r.days.map(d=>d[2])};
  }));
  for(const t of ['daily','active','inactive'])assert.deepEqual(names.map(j=>g[t].results[j].loss),independent.errors[k][t]);
  groups[k]=g;failures[k]=checks(g,n);
 }
 return {groups,failures,lock:independent.lock,status:Object.values(failures).flat().length?'reject':'hold',
  promote:false,voting:false};
}
if(import.meta.main){
 const report=grade();save('report',report);
 console.log(report.status,report.failures);
 for(const [k,g] of Object.entries(report.groups)){
  console.log(k,'decisions',g.routes,'against Phase 90',g.comparisons.phase90,'against age',g.comparisons.age);
 }
}
