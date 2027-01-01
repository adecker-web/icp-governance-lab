import assert from 'node:assert/strict';
import {notes,linked} from '../evidence101/memory.mjs';
import {ns} from '../stall89/data.mjs';
import {marks} from '../survival98/model.mjs';
import {outcome} from './source.mjs';
import {joint,bounds} from './model.mjs';
import {save} from './io.mjs';
import {mapEvents} from './events.mjs';
import events from './events.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import previous from '../evidence101/report.json' with {type:'json'};
import checks from './records.json' with {type:'json'};
const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
const error=(p,y)=>(p-10000*y)**2/1e8;
export const names=['equal','phase101','early','waiting','paired'];
export function evaluate(index,arrivals,frames,records,before){
 const rows=frames.map(r=>{
  const base=before.find(a=>a.id===r.id);
  const {self,other,mask,y}=outcome({t:r.t,id:r.id,x:[0,0,(511-(r.h-r.t)/3600)/24]},r.e,arrivals,index);
  assert.equal(base.active,y);
  const expected=marks.filter(t=>self===null||BigInt(self)>=ns(r.t+t));
  assert.equal(expected.length,r.checks.length);assert.equal(expected.length,base.tests.length);
  const tests=r.checks.map((v,j)=>{
   const p=records.find(p=>p.id===r.id&&p.j===j),b=base.tests[j];
   assert.equal(b.j,j);assert.deepEqual(p.x,v.x);assert.equal(b.by[2],v.x[4]);
   assert.equal(v.asOf,r.t+expected[j]);
   assert.equal(v.other,other!==null&&BigInt(other)<ns(v.asOf)?other:null);
   const [ok,paired,early,wait,next,reason]=p.answer;
   assert.equal(ok,1);assert.equal(next,b.next);
   const by=[b.by[0],b.by[2],early,wait,paired];
   for(const z of by.slice(2))assert.ok(z>=next&&z<=10000&&Math.abs(z-b.by[2])<=1000);
   if(!j)assert.equal(new Set(by.slice(2)).size,1);
   return {j,by,next,tomorrow:b.y,reason};
  });
  let paths=null,exposure=null;
  if(r.e){
   const {answer}=records.find(p=>p.id===r.id&&!p.j);
   paths=[12,8].map(i=>joint(answer.slice(i,i+4),r.e.role,false).weights);
   if(r.e.role===1)exposure=Number(other!==null&&BigInt(other)<ns(r.t+43200));
  }
  return {id:r.id,y,mask,exposure,paths,tests};
 });
 assert.equal(rows.reduce((n,r)=>n+r.tests.length,0),records.length);
 return rows;
}
function decisions(rows,i,j){
 const waiting=rows.filter(v=>v.tests.length>j);
 return {n:waiting.length,falseAlarms:waiting.filter(r=>!r.y&&r.tests[j].by[i]>=5000).map(r=>r.id),
  misses:waiting.filter(r=>r.y&&r.tests[j].by[i]<5000).map(r=>r.id)};
}
export function summarize(rows){
 const linked=rows.filter(r=>r.paths),parents=rows.filter(r=>r.exposure!==null);
 const cells=[0,0,0,0],outcomes=[0,0,0,0],reason=[0,0,0,0];
 for(const r of parents)cells[2*r.exposure+r.y]++;
 for(const r of linked)outcomes[r.mask]++;
 const tests=rows.flatMap(r=>r.tests);
 for(const t of tests)reason[t.reason]++;
 const jointLoss=[0,1].map(k=>mean(linked.map(r=>{
  const w=r.paths[k],n=w.reduce((a,b)=>a+b,0);
  return w.reduce((s,v,j)=>s+(v/n-Number(j===r.mask))**2,0);
 })));
 const scores=names.map((name,i)=>({name,by:mean(rows.map(r=>mean(r.tests.map(t=>error(t.by[i],r.y))))),
  first:decisions(rows,i,0),hour12:decisions(rows,i,2)}));
 return {n:rows.length,active:rows.filter(r=>r.y).length,checks:tests.length,reason,linked:linked.length,
  changes:tests.filter(v=>v.by[4]!==v.by[1]).length,flips:tests.filter(v=>(v.by[4]>=5000)!==(v.by[1]>=5000)).length,
  next:mean(rows.map(r=>mean(r.tests.map(v=>error(v.next,v.tomorrow))))),scores,jointLoss,outcomes,cells,bounds:bounds(cells)};
}
export function components(index,rows){
 const groups=[];
 for(const r of rows){
  const ids=[r.id];
  for(let i=groups.length-1;i>=0;i--)if(groups[i].some(id=>linked(index.get(id),index.get(r.id))))ids.push(...groups.splice(i,1)[0]);
  groups.push(ids);
 }
 return groups.map(ids=>{
  const part=summarize(rows.filter(r=>!ids.includes(r.id)));
  return {ids:ids.sort((a,b)=>a-b),remaining:part.n,baseline:part.scores[1].by,paired:part.scores[4].by};
 });
}
export function assess(index,rows,split=false){
 const all=summarize(rows),families=components(index,rows),groups={},failed=[],timing=[];
 for(const k of split?['fresh','replay']:['cohort']){
  const g=groups[k]=split?summarize(rows.filter(r=>data[k].some(v=>v.id===r.id))):all;
  if(!g.active||g.active===g.n)failed.push(k+' both classes');
  const trial=g.scores[4];
  for(const ref of g.scores.slice(0,2)){
   if(trial.by>ref.by)failed.push(k+' deadline vs '+ref.name);
   for(const j of ['first','hour12'])for(const key of ['falseAlarms','misses']){
    if(trial[j][key].some(v=>!ref[j][key].includes(v)))failed.push(k+' new '+j+' '+key+' vs '+ref.name);
   }
  }
  if(!g.n||trial.by>=g.scores[3].by)timing.push(k);
 }
 if(!all.n||all.scores[4].by>=Math.min(all.scores[0].by,all.scores[1].by))failed.push('overall deadline');
 if(!families.length||families.some(f=>!f.remaining||f.paired>=f.baseline))failed.push('family sensitivity');
 return {all,groups,families,failed,timing,status:failed.length?'reject':'awaiting independent review',
  timingSupported:!timing.length,promote:false,voting:false,rows};
}
if(import.meta.main){
 const arrivals=mapEvents(events);
 const rows=evaluate(notes,arrivals,[...data.fresh,...data.replay],checks,previous.rows);
 const result=assess(notes,rows,true);
 assert.equal(result.all.checks,94);
 assert.ok(Math.abs(result.all.scores[1].by-previous.all.scores[2].by)<1e-14);
 save('report',result);
 console.log(JSON.stringify({...result,rows:undefined},null,1));
}
