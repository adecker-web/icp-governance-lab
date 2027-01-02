// Exploratory, after seeing the evaluation. No ledger or policy writes.
import assert from 'node:assert/strict';
import {save} from './io.mjs';
import inputs from './input.json' with {type:'json'};
import report from './report.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import {predict} from './model.mjs';
const pos=p=>p>=5000;
const total=a=>a.reduce((s,v)=>s+v,0);
const frames=[...inputs.fresh,...inputs.replay];
const rows=report.rows.flatMap(({id,checks})=>checks.map(({j,y,estimates})=>{
 const f=frames.find(v=>v.id===id),c=f.checks[j];
 assert.equal(c.until-c.asOf,86400);
 const a=predict(fixed.model,c.x);
 assert.equal(a[2],estimates[9]);
 return {id,j,y,t:c.asOf,until:c.until,x:c.x,p:a[2],v:a.slice(6,10),guard:a[4],cap:a[10],absent:a[11]};
})).sort((a,b)=>a.t-b.t||a.id-b.id);
// Learn only on labels whose whole window closed before this decision.
// Form joint estimates without looking at the current label.
function decide({x,v,p,t,guard,cap,absent},history,tolerance=25){
 assert.ok(history.every(r=>r.until<t));
 const atStep=history.filter(r=>r.x[3]===x[3]);
 const errors=v.map((_,k)=>total(atStep.map(r=>(r.v[k]-10000*r.y)**2)));
 const rank=errors.map(e=>1+errors.filter(q=>q>e).length);
 const protect=q=>absent?cap:Math.min(x[1],Math.max(q,guard?cap:0));
 const combine=w=>protect(Math.floor(total(v.map((a,k)=>a*w[k]))/total(w)));
 const pair=errors.map(e=>Number(e<=errors.toSorted((a,b)=>a-b)[1]));
 const local=atStep.filter(r=>r.x[0]===x[0]);
 const bias=total(local.map(r=>10000*r.y-r.p))/(8+local.length);
 const evidence=local.filter(r=>pos(r.p)===pos(p)&&pos(r.p)!==!!r.y&&
  Math.abs(x[5]-r.x[5])*100<=tolerance*Math.max(1,x[5],r.x[5])).map(r=>r.id);
 const methods={fixed:p,equal:combine([1,1,1,1]),replay:combine(rank),pair:combine(pair),local:protect(Math.round(p+bias))};
 const checks={disagree:[x[2],...v].some(a=>pos(a)!==pos(p)),close:Math.abs(p-5000)<=1000,pastError:evidence.length>0};
 return {evidence,mature:history.length,local:local.length,rank,pair,methods,checks};
}
const decisions=rows.map((r,i)=>{
 const history=rows.filter(q=>q.until<r.t);
 assert.ok(history.every(q=>q.id!==r.id));
 const a=decide(r,history);
 const prefix=rows.slice(0,i).filter(q=>q.until<r.t);
 assert.deepEqual(a,decide({...r,y:1-r.y},prefix));
 return {id:r.id,j:r.j,...a};
});
const scores={};
for(const key of Object.keys(decisions[0].methods)){
 const p=decisions.map(d=>d.methods[key]);
 assert.ok(p.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=rows[i].x[1]));
 scores[key]={loss:total(rows.map((r,i)=>(p[i]-r.y*10000)**2))/rows.length/1e8,
  fp:rows.filter((r,i)=>!r.y&&pos(p[i])).length,fn:rows.filter((r,i)=>r.y&&!pos(p[i])).length};
}
assert.ok(rows.length===46&&frames.every(f=>rows.filter(r=>r.id===f.id).length===2));
assert.ok(Math.abs(scores.fixed.loss-report.all.scores[9].loss)<1e-15);
assert.ok(Math.abs(scores.equal.loss-report.all.scores[8].loss)<1e-15);
const reviews={};
const wrong=rows.filter(r=>pos(r.p)!==!!r.y);
for(const key of Object.keys(decisions[0].checks)){
 const alerts=rows.filter((_,i)=>decisions[i].checks[key]);
 const caught=alerts.filter(r=>wrong.includes(r)).length;
 reviews[key]={flagged:alerts.length,caught,correctFlagged:alerts.length-caught,
  kept:rows.length-alerts.length,errorsKept:wrong.length-caught,
  breakEvenCostPerError:alerts.length?caught/alerts.length:null};
}
// Keep every test case and remove only its access to a memory source.
// Also vary the tolerance on the relative difference in component counts.
function stress(tolerance,omit=null){
 const alerts=rows.filter(r=>decide(r,rows.filter(q=>q.until<r.t&&q.id!==omit),tolerance).checks.pastError);
 return {tolerance,omit,flagged:alerts.length,caught:alerts.filter(r=>wrong.includes(r)).length};
}
const sensitivity=[0,10,15,20,25,30,40,50,100].map(t=>stress(t));
const exclusions=[...new Set(decisions.flatMap(d=>d.evidence))].map(id=>stress(25,id));
assert.equal(sensitivity[4].flagged,reviews.pastError.flagged);
assert.equal(sensitivity[4].caught,reviews.pastError.caught);
// Synthetic fleet intervention. Keep the subject, deadline and schedule fixed.
// The second run masks the label link while keeping the exact same size bins.
const scenarios=[];
for(const r of rows.filter(r=>r.x[0]===3)){
 const {x}=r;
 assert.equal(x[6]+x[7],38);assert.equal(x[8],8);
 const values=[];
 for(let n=0;n<=38;n++){
  const bins=[n,38-n,8,1].filter(Boolean).sort((a,b)=>b-a);
  const z=[...x.slice(0,6),n,38-n,8,...bins];
  const a=predict(fixed.model,z),b=predict(fixed.model,z.with(6,0));
  assert.equal(a[0],1);assert.equal(b[0],1);assert.equal(a[3],b[3]);
  if(n===x[6])assert.equal(a[2],r.p);
  values.push([a[2],b[2]]);
 }
 scenarios.push({id:r.id,j:r.j,observed:x[6],values,flips:values.filter(([a,b])=>pos(a)!==pos(b)).length});
}
assert.equal(scenarios.length,6);
const result={exploratory:true,live:false,checks:rows.length,errors:wrong.length,scores,reviews,
 pairsRestricted:decisions.filter(r=>total(r.pair)<4).length,decisions,scenarios,sensitivity,exclusions};
save('rehearsal',result);
console.log(scores,reviews,result.pairsRestricted,scenarios.map(v=>[v.id,v.j,v.flips,v.values[0],v.values[1]]));
