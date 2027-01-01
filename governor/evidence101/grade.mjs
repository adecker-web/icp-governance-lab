import assert from 'node:assert/strict';
import {linked,notes} from './memory.mjs';
import {save} from './io.mjs';
import prior from '../bounded100/report.json' with {type:'json'};
import input from '../bounded100/input.json' with {type:'json'};
import checks from './records.json' with {type:'json'};
import cpu from './native.json' with {type:'json'};
import ternary from './ternary.json' with {type:'json'};
const mean=a=>a.length?a.reduce((s,z)=>s+z,0)/a.length:null;
const loss=(p,y)=>(p-10000*y)**2/1e8;
export const methods=['equal','phase100','robust','nominal','four'];
function counts(list){
 return {n:list.length,falseAlarms:list.filter(([p,y])=>p>=5000&&!y).length,
  misses:list.filter(([p,y])=>p<5000&&y).length};
}
function summarize(rows){
 const scores=methods.map((name,i)=>{
  const by=mean(rows.map(a=>mean(a.tests.map(v=>loss(v.by[i],a.active)))));
  const at12=rows.flatMap(a=>a.tests.filter(v=>v.j===2).map(v=>[v.by[i],a.active]));
  return {name,by,...counts(at12)};
 });
 const active=rows.filter(a=>a.active).length,tests=rows.flatMap(a=>a.tests);
 return {releases:rows.length,checks:tests.length,active,disputes:tests.filter(v=>v.disputed).length,
  changed:tests.filter(v=>v.by[2]!==v.by[1]).length,
  flips:tests.filter(v=>(v.by[2]>=5000)!==(v.by[1]>=5000)).length,
  next:mean(rows.map(a=>mean(a.tests.map(v=>loss(v.next,v.y))))),scores};
}
export function gates(result){
 const failures=[];
 if(!result.active||result.active===result.releases)return ['both outcomes required'];
 for(const ref of result.scores.slice(0,2)){
  for(const key of ['by','falseAlarms','misses'])if(result.scores[2][key]>ref[key])failures.push(key+' vs '+ref.name);
 }
 return failures;
}
function families(index,rows){
 const sets=[];
 for(const {id} of rows){
  const block=[id];
  for(let k=sets.length-1;k>=0;k--){
   if(sets[k].some(v=>linked(index.get(v),index.get(id))))block.push(...sets.splice(k,1)[0]);
  }
  sets.push(block);
 }
 return sets.map(ids=>{
  const rest=rows.filter(r=>!ids.includes(r.id));
  const {scores}=summarize(rest);
  return {ids:ids.sort((a,b)=>a-b),loss:scores.slice(0,3).map(v=>v.by)};
 });
}
export function assess(index,previous,records,split=false){
 const rows=previous.map(a=>{
  const tests=a.rows.map(v=>{
   const r=records.find(z=>z.id===a.id&&z.j===v.j);
   assert.deepEqual(r.x.slice(1,3),v.value);
   assert.equal(a.active,v.target[0]);
   for(const [ok,p,q] of r.answers){
    assert.ok(ok&&p>=q&&q===v.value[1]&&Math.abs(p-v.value[0])<=490);
    if(!r.disputed)assert.equal(p,v.value[0]);
   }
   return {j:v.j,disputed:r.disputed,by:[v.equal[0],v.value[0],...r.answers.map(z=>z[1])],next:v.value[1],y:v.target[1]};
  });
  assert.equal(a.first[0],tests[0].by[2]);
  return {id:a.id,active:a.active,tests};
 });
 const all=summarize(rows),groups={},failed=[];
 assert.equal(records.length,all.checks);
 for(const k of split?['fresh','replay']:['cohort']){
  const part=split?rows.filter(v=>input[k].some(a=>a.id===v.id)):rows;
  const summary=groups[k]=summarize(part);
  for(const f of gates(summary))failed.push(k+' '+f);
 }
 if(!all.releases||all.scores[2].by>=Math.min(all.scores[0].by,all.scores[1].by))failed.push('overall deadline loss');
 return {status:failed.length?'reject':'awaiting independent review',failed,all,groups,families:families(index,rows),
  rows,promote:false,voting:false};
}
export function decoderStudy(){
 const entries=[...input.fresh,...input.replay].map(r=>[r.id,r.d<0?1:prior.rows.find(v=>v.id===r.id).active]);
 const scores=entries.map(([id,y])=>[id,y,cpu.find(v=>v.id===id).score,ternary.scores.find(v=>v[0]===id)[1]]);
 assert.equal(scores.length,25);assert.equal(scores.reduce((n,v)=>n+v[1],0),15);
 return [2,3].map(i=>({name:i===2?'original':'converted',bytes:i===2?ternary.q4Bytes:ternary.packedBytes,
  by:mean(scores.map(v=>loss(v[i],v[1]))),...counts(scores.map(v=>[v[i],v[1]]))}));
}
if(import.meta.main){
 const result=assess(notes,prior.rows,checks,true);
 const decoder=decoderStudy();
 assert.ok(Math.abs(result.all.next-prior.all.scores[1][3])<1e-12);
 assert.ok(Math.abs(result.all.scores[1].by-prior.all.scores[0][3])<1e-12);
 save('report',{...result,decoder});
 console.log(result.all,result.failed,decoder,result.families.length,result.families.filter(f=>f.loss[2]<Math.min(...f.loss.slice(0,2))).length);
}
