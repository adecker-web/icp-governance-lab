// Exploratory work only. These comparisons were selected after opening the outcomes.
import assert from 'node:assert/strict';
import {isDeepStrictEqual as same} from 'node:util';
import {input} from './field.mjs';
import {history,span,keyOf,ns} from './history.mjs';
import {load,save} from './io.mjs';
import {index,before} from './grade.mjs';
import encoded from './encoded.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import direct from './direct.json' with {type:'json'};
const features=new Map(encoded.rows),source=new Map(direct.records.map(x=>[x[0],x]));
const requests=[...index.values()].sort((r,s)=>r.filed-s.filed||r.id-s.id);
const bucket=([k,c])=>k===0&&c>=4?'partialEngine':['endpointEngine','guest','members'][k];
const counts={};
for(const r of training.data){
 const key=bucket(r);counts[key]??=[0,0];counts[key][r[3]]++;
}
const calls=Object.fromEntries(Object.entries(counts).map(([k,[a,b]])=>[k,Number(b>a)]));
const stage=r=>r.kind==='members'&&r.title.match(/\bstage (\d+) of (\d+)\b/i);
function replay(r){
 const tag=stage(r);
 if(!tag||+tag[1]<=1)return null;
 const earlier=requests.filter(p=>p.filed<r.filed&&p.filed>=r.filed-span&&keyOf(p)===keyOf(r)&&stage(p)?.[2]===tag[2]);
 if(earlier.length+1!==+tag[1]||!earlier.every((x,i)=>+stage(x)[1]===i+1))return null;
 const state={...before.get(r.id)},sizes=[state.value.length],ids=[];
 for(const q of [...earlier,r]){
  const result=input({...q,filed:r.filed},state,source.get(q.id),features);
  if(result.exclude)return null;
  ids.push(q.id);state.value=result.target;sizes.push(state.value.length);
 }
 return {ids,sizes,value:state.value};
}
const forecasts=load('predictions').rows,report=load('results'),observed=load('after'),changes=history();
const misses=[],stages=[],declined=[],reasons=[];
let labCorrect=0,noGen2Correct=0,simpleCorrect=0,rawError=0;
const week=new Set(),days=new Set();
for(const [i,q] of forecasts.entries()){
 const d=report.detail[i],r=index.get(q.id),a=observed[i],b=before.get(q.id);
 assert.equal(q.id,a.id);
 if(d.exclude){
  const args=r.args;
  declined.push({id:q.id,absent:args.node_ids_remove.filter(x=>!b.value.includes(x)).length,
   present:args.node_ids_add.filter(x=>b.value.includes(x)).length,executed:a.executed,failed:a.failed});
  continue;
 }
 const call=calls[bucket(q.x)],actual=d.miss;
 labCorrect+=Number(Number(q.risk[0]>=5000)===actual);
 noGen2Correct+=Number(Number(q.risk[1]>=5000)===actual);
 simpleCorrect+=Number(call===actual);
 const [neg,pos]=counts[bucket(q.x)];
 rawError+=(pos/(neg+pos)-actual)**2;
 if(d.kind==='members')days.add(Math.floor(r.filed/86400));
 if(d.kind==='engine')week.add(r.args.new_replica_version_id);
 if(d.miss){
  let reason='unexplained';
  const window=changes.stream(r).filter(w=>BigInt(w.ns)>=ns(r.filed)&&BigInt(w.ns)<=ns(r.filed+span));
  if(d.late&&d.hold)reason='late';
  else if(d.execution==='matched'&&a.near[0].write.v<a.after.v&&window.some(w=>w.v===a.near[0].write.v))reason='laterWrite';
  reasons.push([r.id,reason]);
 }
 const trial=replay(r);
 if(trial)stages.push({id:r.id,ids:trial.ids,sizes:trial.sizes,matched:a.near.length===1&&same(a.near[0].write.value,trial.value)});
 if(d.execution==='different'){
  const event=a.near[0],executionInput=input({...r,filed:a.executed},event.prior,source.get(r.id),features);
  misses.push({id:r.id,filedSize:b.value.length,requestedSize:q.target.length,priorSize:event.prior.value.length,actualSize:event.write.value.length,
   priorVersion:event.prior.v,writeVersion:event.write.v,rebasedMatch:same(executionInput.target,event.write.value)});
 }
}
const n=report.overall.n;
const summary={counts,calls,n,labCorrect,noGen2Correct,simpleCorrect,rawError:rawError/n,hardError:(n-simpleCorrect)/n,
 trainExceptions:Object.values(counts).reduce((s,[a,b])=>s+Math.min(a,b),0),membershipDays:days.size,engineVersions:week.size,
 misses,stages,declined};
console.log(JSON.stringify(summary));save('diagnosis',{...summary,reasons});
