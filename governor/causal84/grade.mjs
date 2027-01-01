import assert from 'node:assert/strict';
import {replay,bits,status,days} from './effect.mjs';
import {fit,family,feature,targets,labels} from './head.mjs';
import {hash,save} from './io.mjs';
import lock from './lock.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import history from './history.json' with {type:'json'};
import mature from './mature.json' with {type:'json'};
import input from '../replan83/features.json' with {type:'json'};
export const digest=a=>hash(JSON.stringify(a));
export const protocol='0521522c97e5a0f2d24660318fe57178b918b0c1',locked='5ebe94dbec7c7e84298007ea678d5c83eec0ec9d';
const sum=a=>a.reduce((s,v)=>s+v,0),avg=a=>a.length?sum(a)/a.length:null;
const group=(a,key)=>Object.values(Object.groupBy(a,key));
function score(rows,col){
 const byField=group(rows,x=>x.field);
 const p=(x,i)=>i===5?0:i===4?1:x.p[4+4*col+i]/10000;
 const loss=(x,i)=>(p(x,i)-x.v[col])**2;
 const means=a=>labels.map((_,i)=>avg(a.map(x=>loss(x,i))));
 return {count:sum(rows.map(x=>x.v[col])),probability:avg(rows.map(x=>p(x,0))),brier:means(rows),
  perField:labels.map((_,i)=>avg(byField.map(a=>avg(a.map(x=>loss(x,i)))))),
  calibration:Array.from({length:5},(_,i)=>{
   const a=rows.filter(x=>Math.min(4,Math.floor(5*p(x,0)))===i);
   return [a.length,avg(a.map(x=>p(x,0))),avg(a.map(x=>x.v[col]))];
  })};
}
function summarize(rows){
 const n=rows.length,values=rows.map(x=>x.v);
 return {n,fields:new Set(rows.map(x=>x.field)).size,direct:sum(rows.map(x=>x.direct)),zeroSupport:rows.filter(x=>!x.p[0]).length,
  changedEstimate:rows.filter(x=>x.p[4]!==x.p[5]).length,
  states:[0,1,2,3].map(j=>values.filter(v=>status(v)===j).length),
  strict:sum(values.map(v=>v[4])),local:sum(values.map(v=>v[5])),policyChanged:values.filter(v=>v[4]!==v[5]).length,
  effect:[9,10].map(j=>avg(values.map(v=>v[j]-1))),
  targets:targets.map((_,i)=>score(rows,i))};
}
export function grade(){
 for(const [rows,model] of [[training.rows,lock.model],[mature.rows,mature.model]])
  assert.deepEqual(fit(rows.map(r=>r.slice(1)),input.features),model);
 const {inputs,model,forecasts}=lock;
 assert.equal(digest(inputs.map(([id,,,,u])=>[id,model[u]])),forecasts);
 assert.equal(inputs.length,history.packets.length);
 const answers=history.packets.map(x=>replay(x)),data=days.map(()=>[]);
 const observed=new Map(mature.rows.map(([id,...v])=>[id,v]));
 assert.equal(observed.size,mature.rows.length);
 for(const [i,[id,field,,time,u,direct]] of inputs.entries()){
  const rows=answers[i],packet=history.packets[i];
  if(!packet.length){assert.ok(!observed.has(id));continue}
  assert.equal(rows.length,packet[0][0]);assert.equal(feature(packet[1],packet[2]),u);
  assert.deepEqual([u,...rows.map(bits)],observed.get(id));
  for(const [j,v] of rows.entries()){
   assert.ok(BigInt(time)+BigInt(days[j])*86400000000000n<BigInt(history.through));
   assert.ok(v[2]<=v[4]&&v[4]<=v[3]&&v[2]<=v[5]&&v[5]<=v[3]);
   assert.ok(v[1]<=v[0]&&v[9]<=v[10]&&v[10]<=2&&(!j||v[1]<=rows[j-1][1]));
   data[j].push({id,field,direct,u,p:model[u][j],v});
  }
 }
 const scores=data.map((rows,j)=>({days:days[j],trained:model[0][j][3],refit:mature.model[0][j][3],censored:inputs.length-rows.length,
  ...summarize(rows),families:[0,1,2,3].map(g=>summarize(rows.filter(r=>family(r.u)===g))),
  sources:[1,0].map(s=>summarize(rows.filter(r=>r.direct===s)))}));
 const primary=scores[2].targets[0],won=['brier','perField'].every(key=>primary[key].every((v,i)=>!i||v>primary[key][0]));
 const tests={protocol,locked,forecasts,through:history.through,requests:inputs.length,direct:sum(inputs.map(r=>r[5])),
  matched:training.early+inputs.length,excluded:training.excluded,followup:history.reasons,
  histories:answers.filter(v=>v.length).length,answers:digest(answers),labels,targets,scores,won};
 return tests;
}
if(import.meta.main){
 const result=grade();save('report',result);
 console.log(result.direct,result.followup,'win',result.won);
 for(const x of result.scores)console.log(x.days,x.trained,x.refit,x.n,x.fields,x.direct,x.targets.map(v=>v.count),x.states,
  x.strict,x.local,x.policyChanged,x.effect,x.targets[0].brier,x.targets[0].perField);
}
