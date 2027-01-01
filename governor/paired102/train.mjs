import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {digest} from '../bounded100/lock.mjs';
import {train as earlier} from '../evidence101/train.mjs';
import previous from '../evidence101/lock.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import {fit,predict} from './model.mjs';
export function train(){
 assert.deepEqual(earlier(),previous);
 const files=['paired102/PROTOCOL.md','paired102/model.mjs','paired102/train.mjs','paired102/source.mjs',
  'paired102/Lab.mo','paired102/Learn.mo','paired102/Rules.lean','paired102/input.json','evidence101/lock.json',
  'evidence101/records.json','survival98/input.json','survival98/data.mjs','revise96/model.mjs'];
 const source=Object.fromEntries(files.map(f=>[f,hash(readFileSync(f))]));
 const model=fit(data.train.map(r=>r.code)),memory=digest(data.train);
 const rule=digest([source,previous.rule,memory,model]);
 return {rule,memory,source,model,phase101:previous.rule};
}
export function infer(fixed,r){
 return r.checks.map(v=>{
  assert.equal(v.id,r.id);
  const x=v.x,answer=predict(fixed.model,x);
  assert.equal(answer[0],1);
  const evidence=[fixed.rule,r.t,r.h,r.e,v];
  return {id:r.id,j:v.j,key:r.id+'/'+v.j+'/'+digest(evidence),x,answer};
 });
}
if(import.meta.main){
 const fixed=train();save('lock',fixed);
 const rows=[...data.fresh,...data.replay].flatMap(r=>infer(fixed,r));
 assert.equal(rows.length,94);assert.equal(new Set(rows.map(r=>r.key)).size,94);
 save('records',rows);
}
