import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {save} from './io.mjs';
import {lock,digest} from './lock.mjs';
import {methods,states,names,forecast,query} from './model.mjs';
import input from './input.json' with {type:'json'};
import notes from './notes.json' with {type:'json'};
import m from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import old from '../predictive86/inputs.json' with {type:'json'};
import oldModel from '../predictive86/model.json' with {type:'json'};
import {forecast as previous} from '../predictive86/model.mjs';
import oldScores from '../predictive86/report.json' with {type:'json'};
const mean=a=>a.length?a.reduce((a,b)=>a+b,0)/a.length:null;
const avg=(a,f)=>mean(a.map(f));
const count=(a,f)=>a.filter(f).length;
const probability=p=>1-p[0]/10000;
const brier=(r,j)=>(probability(r.p[j])-Number(!!r.y))**2;
const size=mask=>[1,2,4,8].filter(v=>mask&v).length;
const correct=(r,j)=>Number(r.p[j].slice(0,-1).indexOf(Math.max(...r.p[j].slice(0,-1)))===r.y);
function metrics(a,j,name){
 const bins=Array.from({length:5},(_,i)=>{
  const b=a.filter(r=>Math.min(4,Math.floor(5*probability(r.p[j])))===i);
  return {n:b.length,predicted:avg(b,r=>probability(r.p[j])),observed:avg(b,r=>Number(!!r.y))};
 });
 return {name,n:a.length,brier:avg(a,r=>brier(r,j)),
  joint:avg(a,r=>r.p[j].slice(0,-1).reduce((s,v,k)=>s+(v/10000-Number(k===r.y))**2,0)),
  coverage:avg(a,r=>Number(!!(r.p[j].at(-1)&(1<<r.y)))),width:avg(a,r=>size(r.p[j].at(-1))),
  calibration:bins.reduce((s,b)=>s+b.n*Math.abs(b.predicted-b.observed),0)/a.length,bins};
}
function summary(a){
 const used=a.filter(r=>!r.defer);
 return {n:a.length,events:count(a,r=>r.y>0),expected:avg(a,r=>probability(r.p[0])),
  deferred:a.length-used.length,errors:count(used,r=>!correct(r,0)),issuedLoss:avg(used,r=>brier(r,0)),
  coverage:avg(a,r=>Number(!!(r.p[0].at(-1)&(1<<r.y)))),loss:avg(a,r=>brier(r,0))};
}
export function score(rows,g){
 assert.ok(rows.length);
 const labels=g?[...methods,'Phase 86 ensemble','Phase 86 action rate']:methods;
 for(const r of rows){
  assert.equal(r.p.length,labels.length);assert.ok(Number.isInteger(r.y)&&r.y>=0&&r.y<states[g].length);
  for(const p of r.p){
   assert.equal(p.length,states[g].length+1);
   assert.equal(p.slice(0,-1).reduce((a,b)=>a+b),10000);
  }
 }
 const scores=labels.map((n,i)=>metrics(rows,i,n));
 const simple=scores.slice(4).reduce((a,b)=>b.brier<a.brier?b:a);
 const groups=Object.entries(Object.groupBy(rows,r=>r.group)).map(([id,a])=>({
  id:Number(id),...summary(a),losses:labels.map((_,j)=>avg(a,r=>brier(r,j)))}));
 const history=g?[]:names.map((name,i)=>({name,...summary(rows.filter(r=>2*r.prior+r.y===i))}));
 const best=scores[0],compare=j=>({name:labels[j],delta:best.brier-scores[j].brier,
  changed:count(rows,r=>r.p[0].slice(0,-1).some((v,i)=>r.p[j][i]!==v)),
  wins:count(groups,a=>a.losses[0]<a.losses[j]),ties:count(groups,a=>a.losses[0]===a.losses[j])});
 return {...summary(rows),scores,simple:simple.name,groups,history,comparisons:labels.map((_,j)=>compare(j)),
  wins:best.brier<simple.brier,passes:best.brier<simple.brier&&best.coverage>=.9&&
   [1,2,3].every(j=>best.brier<scores[j].brier)};
}
export function grade(labels){
 assert.deepEqual(lock(),fixed);
 assert.equal(labels.length,input.test.length);
 const p=input.test.map(r=>forecast(m,query(r[2])));
 assert.equal(digest(p),fixed.archivedHash);
 const weekly=old.test.filter(r=>!r[2]);let index=0;
 const rows=input.test.map(([t,k,x,prior],i)=>{
  const answers=p[i].slice(1);
  if(x[0]){
   const rec=weekly[index++];assert.equal(rec[0],t);assert.equal(rec[3],k);
   const original=previous(oldModel,query(rec[5]));
   answers.push(original[1],original[4]);
  }
  return {g:x[0],group:x[0]?t:k,prior,p:answers,y:labels[i],defer:p[i][0][0]!==1};
 });
 assert.equal(index,weekly.length);
 const [release,fridays]=[0,1].map(g=>score(rows.filter(r=>r.g===g),g));
 for(const [j,h] of [[8,0],[9,3]])assert.equal(fridays.scores[j].brier,oldScores.weekly.metrics[h].brier);
 return {lock:digest(fixed),outcomes:digest(labels),release,weekly:fridays,eligible:release.passes&&fridays.passes};
}
if(import.meta.main){
 let labels;
 if(process.argv[2]==='--offline')labels=JSON.parse(readFileSync('forecast87/outcomes.json'));
 else{
  const {releaseOutcome}=await import('./panel.mjs');
  const outcomes=JSON.parse(readFileSync('predictive86/outcomes.json'));
  const weekly=old.test.flatMap((r,i)=>r[2]?[]:[outcomes.labels[i]]);let index=0;
  labels=input.test.map(([t,id,x])=>{
   if(x[0])return weekly[index++];
   const d=notes.list[x[24]-1];assert.equal(d.id,id);
   return releaseOutcome(t,d.version);
  });
 }
 const r=grade(labels);
 save('outcomes',labels);save('report',r);
 for(const g of [r.release,r.weekly]){
  console.log(g.n,'events',g.events,'deferred',g.deferred,'issued errors',g.errors,'won',g.wins,'pass',g.passes);
  for(const s of g.scores)console.log(s.name,...[s.brier,s.coverage,s.width,s.calibration].map(n=>n.toFixed(6)));
  for(const h of g.history)console.log(h.name,h.n,h.deferred,h.expected);
 }
}
