import assert from 'node:assert/strict';
import {keyOf} from '../transitions77/history.mjs';
import {step,day,types} from '../paths80/model.mjs';
import {names,schedule,sparse,dense,labels,same,plan} from './model.mjs';
import {atDelay,inspect} from './replay.mjs';
import {match,encode} from './match.mjs';
import {predict,filings} from './predict.mjs';
import {save,hash} from './io.mjs';
import forecasts from './predictions.json' with {type:'json'};
import status from './status.json' with {type:'json'};
const sum=(a,f)=>a.reduce((s,x)=>s+Number(f(x)),0);
const avg=(a,f)=>a.length?sum(a,f)/a.length:null;
const tally=a=>Object.fromEntries([...new Set(a)].map(k=>[k,a.filter(v=>v===k).length]));
function score(rows){
 const groups=Object.values(Object.groupBy(rows,c=>c.key));
 const errors=(a,j)=>avg(a,c=>((c.p[j]-(c.y?10000:0))/10000)**2);
 const m=names.map((_,j)=>errors(rows,j)),eq=names.map((_,j)=>avg(groups,g=>errors(g,j)));
 return {n:rows.length,yes:sum(rows,c=>c.y),keys:groups.length,brier:m,equal:eq,titleLead:!!rows.length&&m[0]<m[1]&&eq[0]<eq[1]};
}
function cadence(rows,when){
 const changed=rows.filter(c=>c.trace.length>2);
 function lag(c){
  const h=c.trace[2][0]/(day/24);
  return when(c).find(x=>x>=h)-h;
 }
 return {reads:sum(rows,c=>when(c).length),n:changed.length,meanHours:avg(changed,lag),within6:sum(changed,c=>lag(c)<=6)};
}
function factual(rows){
 const a=rows.map(c=>{
  const v=inspect(c.packet),prior=step(c.packet[1],c.packet[2]);
  const hit=same(prior,c.observed);
  return {...v,hit,revised:v.result.length>0,correct:same(v.result,c.observed)};
 });
 return {n:a.length,changed:sum(a,x=>x.changed),newer:sum(a,x=>x.newVersion),restored:sum(a,x=>!x.changed&&x.intervened),
  filed:sum(a,x=>x.hit),projected:sum(a,x=>x.revised),correct:sum(a,x=>x.correct),recovered:sum(a,x=>!x.hit&&x.correct),
  reasons:tally(a.map(x=>labels[x.reason])),moved:rows.filter((_,i)=>a[i].changed).map(c=>c.id)};
}
function delayed(rows,h){
 const a=rows.map(c=>inspect(atDelay(c,h).packet));
 for(const x of a){
  assert.equal(x.guard,2);assert.ok(!x.reviewDown);
  if(x.intervened)assert.notEqual(x.reason,1);
 }
 return {hours:h,n:a.length,changed:sum(a,x=>x.changed),blindApplied:sum(a,x=>x.blind),blindDown:sum(a,x=>x.blindDown),
  strictWithheld:sum(a,x=>x.intervened),adaptiveDown:sum(a,x=>x.reviewDown),
  drafts:sum(a,x=>x.reason===6||x.reason===7),satisfied:sum(a,x=>x.reason===2),
  reasons:tally(a.map(x=>labels[x.reason])),affected:rows.filter((_,i)=>a[i].blindDown).map(c=>c.id)};
}
function report(rows,all){
 return {requests:all.length,excluded:tally(all.filter(z=>z.reason).map(z=>z.reason)),
  score:score(rows),direct:score(rows.filter(c=>c.direct)),archive:score(rows.filter(c=>!c.direct)),
  types:types.map((name,k)=>({name,...score(rows.filter(c=>c.k===k))})),
  cadence:[cadence(rows,c=>schedule(c.p[0])),cadence(rows,()=>sparse),cadence(rows,()=>dense)],
  observed:factual(rows),delays:dense.map(h=>delayed(rows,h))};
}
export const packets=cases=>cases.flatMap(c=>[c.packet,...dense.map(h=>atDelay(c,h).packet)]);
if(import.meta.main){
 const fs=filings();assert.deepEqual(predict(fs),forecasts);
 const {data,digest}=match(fs,status),cases=[],events=[];
 for(const [i,z] of data.entries()){
  const p=forecasts[i];assert.equal(z.id,p.id);
  if(z.reason){events.push([z.id,z.reason]);continue}
  const {r,id,start,version,changes}=z;
  const item={id,version,start,k:r.k,key:r.kind+' '+keyOf(r),title:r.title,direct:r.direct,p:p.p,
   y:Number(changes.some(c=>c.elapsed<=day)),versions:changes.map(c=>c.v),...encode(z)};
  assert.deepEqual(step(item.trace[0],item.trace[1]),item.observed);
  cases.push(item);events.push([id,z.exec,version,item.y]);
 }
 const primary=x=>x.id<=145000,repeat=x=>!primary(x);
 const packetsDigest=hash(JSON.stringify(packets(cases).map(plan)));
 const results={digest,packetsDigest,primary:report(cases.filter(primary),data.filter(primary)),replay:report(cases.filter(repeat),data.filter(repeat))};
 save('cases',cases);save('events',events);save('report',results);
 for(const r of [results.primary,results.replay])console.log(r.score,r.excluded,r.cadence,r.observed,r.delays[2]);
}
