import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {digest} from '../bounded100/lock.mjs';
import {train as prior,infer as earlier} from '../transfer105/train.mjs';
import previous from '../transfer105/lock.json' with {type:'json'};
import original from '../transfer105/input.json' with {type:'json'};
import ledger from '../transfer105/records.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import {fit,predict} from './model.mjs';
import {build} from './source.mjs';
export function train(){
 assert.deepEqual(prior(),previous);
 assert.deepEqual([...original.fresh,...original.replay].flatMap(r=>earlier(previous,r)),ledger);
 assert.deepEqual(build(),data);
 const names=['event106/PROTOCOL.md','event106/source.mjs','event106/model.mjs','event106/train.mjs',
  'event106/input.json','event106/Rules.lean','event106/Learn.mo','event106/Lab.mo','event106/serial.mjs',
  'forecast87/notes.json','survival98/input.json','survival98/training.json','transfer105/paths.json','event106/seed.json','stall89/keys.json','transfer105/lock.json','transfer105/input.json','transfer105/records.json'];
 const source=Object.fromEntries(names.map(f=>[f,hash(readFileSync(f))]));
 const model=fit(data.train.map(r=>r.code)),memory=digest(data.train);
 const rule=digest([source,previous.rule,memory,model]);
 return {rule,memory,source,model,phase105:previous.rule};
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
 assert.equal(rows.length,50);assert.equal(new Set(rows.map(r=>r.key)).size,50);
 save('records',rows);
}
