import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {save,hash} from './io.mjs';
import {lock} from './lock.mjs';
import {daily,delayed,adoption,query,issue,forecast} from './model.mjs';
import {metrics} from '../stall89/grade.mjs';
import weights from './model.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import ind from './independent.json' with {type:'json'};
import old from '../intent92/independent.json' with {type:'json'};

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
  const net=stats.results[k].loss-stats.results.recent.loss;
  assert.equal(net,deltas.reduce((a,b)=>a+b,0));
  const loo=paired.map((r,i)=>(net-deltas[i])/((stats.n-r.n)*1e8));
  against[k]={wins:deltas.filter(x=>x>0).length,ties:deltas.filter(x=>!x).length,
   range:paired.length>1?[Math.min(...loo),Math.max(...loo)]:null};
 }
 return {...stats,against};
}

export const names={issue:adoption,daily,active:daily,inactive:daily,waiting:daily,delay:delayed};
function falseStarts(rows,methods){
 const no=rows.filter(r=>!r[1]);
 return {n:no.length,counts:methods.map((_,i)=>no.filter(([p])=>p[i]>=5000).length)};
}
export function summary(rows){
 const records=Object.fromEntries(Object.keys(names).map(k=>[k,[]]));
 const ids=new Set();
 let cold=0,unchanged=0;
 for(const r of rows){
  const {id,days,active,y,delay,inputs,family}=r;
  assert.ok(Number.isSafeInteger(id)&&!ids.has(id));ids.add(id);
  assert.ok([0,1].includes(active)&&days.length===21&&inputs.length===21&&y.length===21);
  assert.deepEqual(r.issue.slice(1),forecast(weights,issue(family))[1]);
  records.issue.push([r.issue,active,id]);
  const at=inputs.findIndex(x=>x[2]===1);
  assert.equal(delay,at<0?null:at);
  days.forEach(([p,g,t,unsupported,late],d)=>{
   const x=inputs[d],v=forecast(weights,x);
   assert.equal(x[0],d);assert.equal(x[1],family);assert.equal(x[6],p[1]);assert.equal(x[7],Number(d===delay));
   assert.equal(v[0][0],1);
   assert.deepEqual([p.slice(2),g,t,unsupported],[v[3],v[1],v[2][0],v[0][3]]);
   const row=[p,y[d],id];
   records.daily.push(row);records[active?'active':'inactive'].push(row);
   if(x[2]<2){records.waiting.push(row);cold+=unsupported}
   else{assert.equal(p[1],p[3]);assert.ok(active);unchanged++}
   assert.equal(!!late,d===delay);
   if(late){assert.deepEqual(late.slice(2),g);records.delay.push([late,active,id])}
  });
 }
 const scores=Object.fromEntries(Object.keys(names).map(k=>[k,compare(records[k],names[k])]));
 return {...scores,releases:ids.size,cold,unchanged,
  falseStarts:{issue:falseStarts(records.issue,adoption),delay:falseStarts(records.delay,delayed)}};
}
export function checks(g,n){
 if(g?.releases!==n||g.issue?.n!==n||g.daily?.n!==n*21||!g.active?.n||!g.inactive?.n||
    g.active.n+g.inactive.n!==n*21||!g.delay?.positive||g.delay.positive>=g.delay.n||g.delay.n>n)return ['coverage'];
 const failures=[];
 for(const [key,methods] of Object.entries({issue:adoption.slice(0,-1),delay:delayed.slice(0,-1),
  daily:daily.slice(0,-1),inactive:daily.slice(0,2),active:['intent92']})){
  for(const method of methods){
   const a=g[key].results?.recent?.loss,b=g[key].results?.[method]?.loss;
   if(![a,b].every(v=>Number.isSafeInteger(v)&&v>=0)||(key==='active'?a>b:a>=b))failures.push(key+'.'+method);
  }
 }
 return failures;
}
export function grade(){
 assert.deepEqual(lock(),fixed);
 assert.equal(hash(readFileSync('adoption93/lock.json')),ind.lock);
 assert.deepEqual(ind.labels,old.labels);
 const groups={},failures={};
 for(const [key,n] of [['fresh',6],['replay',19]]){
  const g=summary(data[key].map(r=>({...ind.labels.find(x=>x.id===r.id),...fixed.rows.find(x=>x.id===r.id),
   inputs:r.days.map((_,d)=>query(r,d)),family:r.family})));
  for(const [task,methods] of Object.entries(names))
   assert.deepEqual(methods.map(k=>g[task].results[k].loss),ind.errors[key][task]);
  groups[key]=g;failures[key]=checks(g,n);
 }
 return {groups,failures,lock:ind.lock,status:Object.values(failures).flat().length?'reject':'hold',promote:false,voting:false};
}
if(import.meta.main){
 const result=grade();save('report',result);
 console.log(result.status,result.failures);
 for(const [k,g] of Object.entries(result.groups)){
  console.log(k,g.falseStarts,'cold',g.cold,'preserved',g.unchanged);
  for(const t of Object.keys(names)){
   const a=g[t],ref=Object.values(a.results);
   console.log(t,a.n,ref.map(v=>v.brier.toFixed(6)),ref.slice(0,-1).map(v=>(100*(ref.at(-1).loss/v.loss-1)).toFixed(2)));
  }
 }
}
