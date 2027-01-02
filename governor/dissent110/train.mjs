import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {digest} from '../bounded100/lock.mjs';
import {train as prior,infer as earlier} from '../recall109/train.mjs';
import previous from '../recall109/lock.json' with {type:'json'};
import original from '../recall109/input.json' with {type:'json'};
import ledger from '../recall109/records.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import {fit,predict} from './model.mjs';
import {build} from './source.mjs';
export function train(){
 assert.deepEqual(prior(),previous);
 assert.deepEqual([...original.fresh,...original.replay].flatMap(r=>earlier(previous,r)),ledger);
 assert.deepEqual(build(),data);
 const names=['dissent110/PROTOCOL.md','dissent110/train.mjs','dissent110/model.mjs','dissent110/source.mjs',
  'dissent110/Learn.mo','dissent110/Rules.lean','dissent110/Lab.mo','dissent110/serial.mjs','dissent110/input.json',
  'recall109/lock.json','recall109/input.json','recall109/records.json','recall109/model.mjs','recall109/Learn.mo','recall109/report.json','stall89/scores.json',
  'select88/basis.json','revise96/model.mjs'];
 const source=Object.fromEntries(names.map(f=>[f,hash(readFileSync(f))]));
 const model=fit(data.train.map(r=>r.code),data.archive),memory=digest([data.train,data.archive]);
 const rule=digest([source,previous.rule,memory,model]);
 return {rule,memory,source,model,phase109:previous.rule};
}
export function infer(fixed,r){
 return r.checks.map(v=>{
  assert.equal(v.id,r.id);
  const x=v.x,answer=predict(fixed.model,x);assert.equal(x[13],r.id);assert.equal(x[14],v.asOf);
  assert.equal(answer[0],1);
  const evidence=[fixed.rule,r.t,r.h,r.e,v];
  return {id:r.id,j:v.j,key:r.id+'/'+v.j+'/'+digest(evidence),x,answer};
 });
}
if(import.meta.main){
 const fixed=train();save('lock',fixed);
 const rows=[...data.fresh,...data.replay].flatMap(r=>infer(fixed,r));
 assert.equal(rows.length,50);assert.equal(new Set(rows.map(r=>r.key)).size,50);
 save('records',rows);
}
