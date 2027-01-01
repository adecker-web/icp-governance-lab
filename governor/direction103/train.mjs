import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {digest} from '../bounded100/lock.mjs';
import {train as prior,infer as earlier} from '../paired102/train.mjs';
import previous from '../paired102/lock.json' with {type:'json'};
import original from '../paired102/input.json' with {type:'json'};
import ledger from '../paired102/records.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import {fit,predict,stress} from './model.mjs';
import {build} from './source.mjs';
export function train(){
 assert.deepEqual(prior(),previous);
 assert.deepEqual([...original.fresh,...original.replay].flatMap(r=>earlier(previous,r)),ledger);
 assert.deepEqual(build(),data);
 const names=['direction103/PROTOCOL.md','direction103/source.mjs','direction103/model.mjs','direction103/train.mjs',
  'direction103/input.json','direction103/Rules.lean','direction103/Learn.mo','direction103/Lab.mo','direction103/serial.mjs',
  'paired102/lock.json','paired102/input.json','paired102/records.json'];
 const source=Object.fromEntries(names.map(f=>[f,hash(readFileSync(f))]));
 const model=fit(data.train.map(r=>r.code)),memory=digest(data.train);
 const rule=digest([source,previous.rule,memory,model]);
 return {rule,memory,source,model,phase102:previous.rule};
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
 console.log('Parent',stress(fixed.model,1),'Variant',stress(fixed.model,2));
}
