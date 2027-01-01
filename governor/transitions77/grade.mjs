import {isDeepStrictEqual as same} from 'node:util';
import assert from 'node:assert/strict';
import {load,save,hash} from './io.mjs';
import {history,ns,project,span} from './history.mjs';
import {predict} from './predict.mjs';
import {methods} from './model.mjs';
import requests from './requests.json' with {type:'json'};
import prestate from './prestate.json' with {type:'json'};
import direct from './direct.json' with {type:'json'};
import routing from './routing.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import old from '../grounded76/predictions.json' with {type:'json'};
import truth from '../grounded76/targets.json' with {type:'json'};
import {ops} from '../grounded76/evidence.mjs';

export const index=new Map(requests.map(r=>[r.id,r])),before=new Map(prestate);
const proof=new Map(direct.records.map(x=>[x[0],x[1]]));
const count=(rows,fn)=>rows.filter(fn).length;
const tally=items=>items.reduce((m,k)=>{m[k]=(m[k]??0)+1;return m},{});
function demonstration(){
 const earlier=new Map(truth),confusion={motions:0,other:0,rightMotion:0,rightOther:0,calledMotionOnOther:0};
 for(const [id,,i,group] of old.proposals){
  if(group!=='primary')continue;
  const typed=earlier.get(id),title=ops[old.rows[i].preds[0]];
  assert.ok(typed);
  if(typed==='Motion'){
   confusion.motions++;if(title===typed)confusion.rightMotion++;
  }else{
   confusion.other++;if(title===typed)confusion.rightOther++;
   if(title==='Motion')confusion.calledMotionOnOther++;
  }
 }
 assert.equal(confusion.motions+confusion.other,81);return confusion;
}
// Values contain only the field mapped to the action, its version, time and record digest.
export function open(predictions){
 assert.deepEqual(predictions,predict());
 const db=history(),status=new Map(load('status').map(([id,...s])=>[id,s]));
 for(const [id,...s] of load('direct-status'))assert.deepEqual(status.get(id),s);
 return predictions.rows.map(({id})=>{
  const r=index.get(id),[executed,failed]=status.get(id);
  assert.ok(!executed||executed>=r.filed);
  const after=db.at(r,true),stream=db.stream(r),near=[];
  if(executed)for(const [i,w] of stream.entries()){
   if(BigInt(w.ns)<ns(executed-10)||BigInt(w.ns)>=ns(executed+11))continue;
   const prev=project(r.kind,stream[i-1]),next=project(r.kind,w);
   if(!same(prev?.value,next?.value))near.push({prior:prev,write:next});
  }
  return {id,after,executed,failed,near};
 });
}
export function grade(p,outcomes){
 assert.deepEqual(p,predict());assert.equal(p.rows.length,outcomes.length);
 const ids=[...routing.records.map(r=>r[0]),...routing.missing,...routing.excluded].sort((a,b)=>a-b);
 assert.deepEqual(ids,Array.from({length:1778},(_,i)=>144001+i));
 assert.deepEqual(routing.records.filter(r=>r[1]!=='other').map(r=>r.slice(0,2)),requests.map(r=>[r.id,r.kind]));
 const detail=p.rows.map(({id,exclude,risk,target},i)=>{
  const {after,executed,failed,near}=outcomes[i],r=index.get(id);
  assert.equal(id,outcomes[i].id);
  if(after)assert.ok(BigInt(after.ns)<=ns(r.filed+span)&&after.v>=before.get(id).v);
  const base={id,kind:r.kind,direct:proof.get(id)==='matched'};
  if(exclude||!after)return {...base,exclude:exclude??'missingOutcome'};
  assert.ok(risk.length===methods.length&&risk.every(x=>Number.isInteger(x)&&x>=0&&x<=10000));
  const miss=Number(!same(target,after.value)),hold=Number(same(before.get(id).value,after.value));
  const execution=!executed?(failed?'failed':'noExecution'):near.length===0?'noChange':near.length>1?'ambiguous':
   same(near[0].write?.value,target)?'matched':'different';
  return {...base,miss,hold,execution,risk,late:!!executed&&executed>=r.filed+span};
 });
 const scored=detail.filter(q=>!q.exclude);
 const summary=rows=>{
  const n=rows.length,errors=count(rows,r=>r.miss),written=rows.filter(r=>r.execution==='matched');
  const brier=Object.fromEntries(methods.map((method,i)=>[method,n?rows.reduce((s,r)=>s+(r.risk[i]-r.miss*10000)**2,0)/(n*1e8):null]));
  return {n,errors,achieved:n-errors,unchanged:count(rows,r=>r.hold),
   distinct:new Set(rows.map(r=>JSON.stringify([r.kind,index.get(r.id).args]))).size,
   execution:tally(rows.map(r=>r.execution)),late:count(rows,r=>r.late),
   writtenByHorizonThenDifferent:count(written,r=>r.miss&&!r.late),brier};
 };
 const overall=summary(scored),score=overall.brier;
 const byKind=Object.fromEntries(['guest','engine','members'].map(k=>[k,summary(scored.filter(r=>r.kind===k))]));
 const route=rows=>({n:rows.length,kinds:tally(rows.map(r=>r[1]))});
 return {lock:hash(JSON.stringify(p)+'\n'),routing:{all:route(routing.records),test:route(routing.records.filter(r=>r[0]>145000)),
   missing:routing.missing.length,excluded:routing.excluded.length,compared:direct.comparison.length,
   sources:tally(direct.records.map(r=>r[1])),demo:demonstration()},
  training:{n:training.data.length,miss:count(training.data,r=>r[3]===1),exclusions:training.exclusions},
  excluded:detail.filter(r=>r.exclude),overall,byKind,direct:summary(scored.filter(r=>r.direct)),
  archive:summary(scored.filter(r=>!r.direct)),distinctRiskInputs:new Set(scored.map(r=>r.risk[0])).size,
  changesFromEncoder:count(scored,r=>r.risk[0]!==r.risk[1]),
  lead:overall.n>0&&methods.slice(1).every(m=>score.lab<score[m]),gen2:overall.n>0&&score.lab<score.noGen2,
  detail};
}
if(import.meta.main){
 const p=load('predictions'),after=open(p),report=grade(p,after);
 save('after',after);save('results',report);
 const {detail,...summary}=report;console.log(JSON.stringify(summary,null,2));
}
