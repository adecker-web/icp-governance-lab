// Post-score analysis. Neither the Lab nor the publisher uses this rule.
import assert from 'node:assert/strict';
import {fit,predict} from './model.mjs';
import {save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import records from './records.json' with {type:'json'};
import report from './report.json' with {type:'json'};
import old from '../mix108/lock.json' with {type:'json'};
import ledger from '../mix108/records.json' with {type:'json'};
import {predict as earlier} from '../mix108/model.mjs';
const pos=p=>p>=5000;
const rows=report.rows.flatMap(r=>r.checks.map(c=>{
 const f=[...data.fresh,...data.replay].find(v=>v.id===c.id);
 return {...c,...f.checks[c.j]};
})).sort((a,b)=>a.asOf-b.asOf||a.id-b.id);
function recall(c,history,tolerance=25){
 const {x}=c;
 return history.filter(r=>r.until<c.asOf&&r.id!==c.id&&r.x[0]===x[0]&&r.x[1]===x[1]&&
  pos(r.before)===pos(x[3])&&pos(r.before)!==!!r.y&&
  100*Math.abs(x[6]-r.x[6])<=tolerance*Math.max(1,x[6],r.x[6])).map(r=>r.id);
}
function decide(model){
 return rows.map(({x})=>{
  const a=predict(model,x);
  return {any:a[6]>0,dissent:a[6]>0&&2*a[6]<=a[5],team:a[4]>0};
 });
}
const base=decide(fixed.model);
const decisions=rows.map((c,k)=>{
 const seen=recall(c,rows.slice(0,k));
 assert.deepEqual(seen,recall({...c,y:1-c.y},rows));
 assert.equal(!!seen.length,c.past);
 const v=base[k];assert.equal(v.team,!!c.action);
 const a=records.find(r=>r.id===c.id&&r.j===c.j);
 assert.deepEqual(a.answer,predict(fixed.model,c.x));
 return {id:c.id,j:c.j,wrong:pos(c.before)!==!!c.y,...v,seen,history:!!seen.length,union:v.dissent||!!seen.length};
});
function metrics(flags,keep=()=>true){
 const part=decisions.filter(keep),sent=decisions.filter((d,k)=>keep(d,k)&&flags[k]);
 const unique=a=>new Set(a.map(d=>d.id)).size;
 const mistakes=part.filter(d=>d.wrong),hits=sent.filter(d=>d.wrong);
 const cost=mistakes.length-hits.length+sent.length/4;
 return {checks:part.length,errors:mistakes.length,flagged:sent.length,caught:hits.length,correct:sent.length-hits.length,
  releases:unique(part),errorReleases:unique(mistakes),reviewReleases:unique(sent),hitReleases:unique(hits),cost};
}
const strategies=Object.fromEntries(['team','any','dissent','history','union'].map(key=>[key,metrics(decisions.map(v=>v[key]))]));
assert.equal(strategies.history.caught,report.all.previous.caught);
assert.equal(strategies.team.flagged,report.all.team.flagged);
const flags=decisions.map(d=>d.union);
const families=report.families.map(({ids})=>({ids,...metrics(flags,r=>!ids.includes(r.id))}));
const steps=[0,21600].map(t=>({t,...metrics(flags,(_,k)=>rows[k].x[1]===t)}));
const unique=[...new Set(rows.map(v=>v.id))];
const split=data.train[34].code[0];
const sweep=[0,10,15,20,25,30,40,50,100].map(tolerance=>({tolerance,
 ...metrics(rows.map((r,k)=>base[k].dissent||recall(r,rows,tolerance).length>0))}));
const dropMemory=unique.map(id=>({id,...metrics(decisions.map(d=>d.dissent||d.seen.some(i=>i!==id)))}));
const dropTrain=[],stress=[];
for(const r of data.train){
 // Calendar split and every evaluation target remain unchanged.
 const m=fit(data.train.filter(v=>v.id!==r.id).map(v=>v.code),split);
 const d=decide(m);
 dropTrain.push({id:r.id,...metrics(d.map((v,k)=>v.dissent||decisions[k].history))});
 for(const id of unique)stress.push(metrics(d.map((v,k)=>v.dissent||decisions[k].seen.some(i=>i!==id))));
}
const combined={tests:stress.length};
for(const field of ['flagged','caught','cost'])combined[field]=[Math.min(...stress.map(r=>r[field])),Math.max(...stress.map(r=>r[field]))];
combined.improved=stress.filter(r=>r.cost<r.errors).length;
const attribution=[];
for(const c of rows){
 const r=ledger.find(a=>a.id===c.id&&a.j===c.j);
 if(!r.answer[4])continue;
 const omit=earlier(old.model,r.x.with(6,0));
 const x=c.x.with(3,omit[2]).with(4,0),a=predict(fixed.model,x);
 attribution.push({id:c.id,j:c.j,withLink:c.before,masked:omit[2],hypothetical:a[2],review:a[4],y:c.y});
}
// A hypothetical slow registry observation postpones every memory update.
// It cannot alter labels or the locked team's review decisions.
const delays=[0,1,7,14,28,56].map(days=>({days,...metrics(rows.map((r,k)=>base[k].dissent||
 recall(r,rows.filter(v=>v.until+days*86400<r.asOf)).length>0))}));
const result={exploratory:true,live:false,decisions,strategies,families,steps,sweep,delays,dropMemory,dropTrain,combined,attribution};
save('challenge',result);
console.log(strategies.union,steps,combined,attribution);
console.log(dropMemory.filter(x=>x.caught<strategies.union.caught),sweep.map(a=>[a.tolerance,a.caught,a.flagged]),delays.map(a=>[a.days,a.caught,a.flagged]));
