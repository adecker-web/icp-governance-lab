import assert from 'node:assert/strict';
import {measure} from '../dissent110/grade.mjs';
import {infer} from './train.mjs';
import {save} from './io.mjs';
import {predict} from './model.mjs';
import {bank,packet} from '../counsel111/model.mjs';
import fixed from './lock.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import history from '../dissent110/input.json' with {type:'json'};
import prior from '../counsel111/report.json' with {type:'json'};
import records from './records.json' with {type:'json'};
function score(rows){
 return {baseline:measure(rows,r=>r.p),phase110:measure(rows,r=>r.earlier),phase111:measure(rows,r=>r.prev),phase112:measure(rows),
  unstable:rows.filter(r=>r.disagree).length,withheld:rows.filter(r=>r.veto).length};
}
export function assess(frames,output,previous,historical=false){
 assert.deepEqual(output,frames.flatMap(f=>infer(fixed,f)));
 assert.equal(new Set(output.map(v=>v.key)).size,output.length);
 const rows=previous.rows.map(({id,j,y,p:base,q:forecast,prev:earlier})=>{
  const f=frames.find(v=>v.id===id),{x,answer:a}=output.find(v=>v.id===id&&v.j===j);
  assert.equal(f.checks[j].until-f.checks[j].asOf,86400);
  assert.ok([0,21600].includes(x[1])&&[0,1].includes(y)&&a[4]!==5);
  assert.equal(base,a[3]);assert.equal(forecast,a[5]);assert.equal(earlier,a[6]);
  return {id,j,y,p:base,earlier,prev:forecast,q:a[2],disagree:a[11],veto:a[12]};
 });
 const all=score(rows),{baseline,phase110,phase111,phase112:m}=all;
 const failed=[],groups={};
 if(!rows.some(c=>c.y)||!rows.some(c=>!c.y))failed.push('both outcomes');
 if(!(m.loss<baseline.loss&&m.loss<phase110.loss&&m.loss<phase111.loss))failed.push('probability loss');
 if(!m.fixes)failed.push('no fix');
 if(m.harms||m.fn>baseline.fn||rows.some(r=>(r.q>=5000)!==!!r.y&&[r.prev,r.earlier].some(x=>(x>=5000)===!!r.y)))failed.push('harm');
 if(historical)for(const group of ['fresh','replay']){
  const part=score(rows.filter(c=>data[group].some(v=>v.id===c.id)));
  groups[group]=part;
  if(part.phase112.loss>part.baseline.loss)failed.push(group);
 }
 return {all,rows,groups,failed,status:failed.length?'reject':'hold for independent validation',promote:false,voting:false};
}
// Hold the same scoring targets. Remove the outer source first, then
// rebuild every inner fit and the corresponding reversal gate.
function stress(result){
 const {rows,all,failed}=result;
 const inputs=rows.map(r=>records.find(v=>r.id===v.id&&r.j===v.j).x.slice(0,15));
 function remove(id,memory){
  const b=bank(history,memory?0:id,memory?id:0);
  const q=inputs.map(x=>predict(b.models[0],packet(b,x),b.total));
  assert.ok(q.every(a=>a[0]));
  const metrics=measure(rows.map((r,j)=>({...r,q:q[j][2]})));
  return {id,histories:b.total,...metrics,
   changed:rows.flatMap((r,i)=>r.q===q[i][2]?[]:[[r.id,r.j,q[i][2]]])};
 }
 for(const source of ['memory','specialists']){
  const memory=source==='memory';
  const ids=memory?[...new Set(history.archive.map(x=>x[13]))]:history.train.map(r=>r.id);
  const tests=ids.map(id=>remove(id,memory));
  result[source]=tests;
  const bad=tests.filter(r=>r.harms||r.fixes<=r.harms||r.loss>=all.baseline.loss);
  console.log(source,tests.length,'failed',bad.map(t=>t.id),'range',Math.min(...tests.map(t=>t.loss)),Math.max(...tests.map(t=>t.loss)));
  if(bad.length)failed.push(source);
 }
 if(failed.length)result.status='reject';
}
if(import.meta.main){
 const result=assess([...data.fresh,...data.replay],records,prior,true);
 console.log(result.all,result.groups,result.rows.filter(c=>c.disagree));
 stress(result);save('report',result);console.log(result.failed);
}
