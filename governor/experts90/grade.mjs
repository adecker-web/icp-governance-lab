import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {metrics} from '../stall89/grade.mjs';
import {hash,save} from './io.mjs';
import {lock,digest} from './lock.mjs';
import {extract} from './data.mjs';
import {names} from './model.mjs';
import data from './input.json' with {type:'json'};
import pinned from './lock.json' with {type:'json'};
import ind from './independent.json' with {type:'json'};
import prior from '../stall89/independent.json' with {type:'json'};
export function summary(rows){
 const daily=[],active=[],inactive=[],paired=[];
 const ids=new Set();
 for(const {id,days,y,deployed} of rows){
  assert.ok(!ids.has(id)&&Number.isSafeInteger(id));ids.add(id);
  assert.ok(days.length===21&&y.length===21&&[0,1].includes(deployed));
  const cases=days.map((v,d)=>[v,y[d]]);
  daily.push(...cases);(deployed?active:inactive).push(...cases);
  const e=metrics(cases,names);
  paired.push({id,deployed,loss:names.map(k=>e.results[k].loss)});
 }
 return {daily:metrics(daily,names),active:metrics(active,names),inactive:metrics(inactive,names),paired};
}
export function checks(g,n){
 const failed=[];
 if(g?.paired?.length!==n||new Set(g.paired.map(r=>r.id)).size!==n||g.daily?.n!==21*n||
  !g.active?.n||!g.inactive?.n||g.active.n+g.inactive.n!==g.daily.n)return ['coverage'];
 for(const [task,key] of [['daily','phase88'],['daily','phase89'],['daily','stat89'],['daily','equal'],
  ['daily','noLM'],['inactive','phase89'],['active','phase88']]){
  const a=g[task].results?.adaptive?.loss,b=g[task].results?.[key]?.loss;
  if(![a,b].every(v=>Number.isSafeInteger(v)&&v>=0)||(task==='daily'?a>=b:a>b))failed.push(task+'.'+key);
 }
 return failed;
}
export function grade(){
 assert.deepEqual(lock(),pinned);
 assert.equal(hash(readFileSync('experts90/lock.json')),ind.lock);
 assert.deepEqual(prior.labels.map(x=>({id:x.id,active:x.y,y:x.outcomes.map(r=>r[0])})),ind.labels);
 const groups={},failures={};
 for(const [k,n] of [['fresh',6],['replay',19]]){
  const g=summary(data[k].map(({id})=>{
   const {active,y}=ind.labels.find(r=>r.id===id);
   return {id,y,deployed:active,days:pinned.rows.find(r=>r.id===id).days};
  }));
  for(const name of ['daily','active','inactive'])assert.deepEqual(names.map(j=>g[name].results[j].loss),ind.errors[k][name]);
  groups[k]=g;failures[k]=checks(g,n);
 }
 return {groups,failures,status:Object.values(failures).flat().length?'reject':'hold',
  lock:ind.lock,independent:digest(ind),promote:false,voting:false};
}
if(import.meta.main){
 if(!process.argv.includes('--offline'))assert.deepEqual(extract(),data);
 const report=grade();save('report',report);
 console.log(report.status,report.failures);
 for(const [k,g] of Object.entries(report.groups)){
  console.log(k,names.join(' '));
  for(const t of ['daily','active','inactive'])console.log(t,g[t].n,names.map(m=>g[t].results[m].brier.toFixed(6)).join(' '));
  console.log('Routed wins over Phase 89',g.paired.filter(r=>r.loss[8]<r.loss[2]).length);
 }
}
