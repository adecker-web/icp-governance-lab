import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {digest} from '../bounded100/lock.mjs';
import {train as prior,infer as earlier} from '../counsel111/train.mjs';
import previous from '../counsel111/lock.json' with {type:'json'};
import original from '../counsel111/input.json' with {type:'json'};
import ledger from '../counsel111/records.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import inputs from './archive.json' with {type:'json'};
import decisions from './mandates.json' with {type:'json'};
import {archive} from './archive.mjs';
import {policy,route} from './policy.mjs';
import {learn} from './router.mjs';
import {generate} from './program.mjs';
import {inspect} from './verifier.mjs';
import {predict} from './model.mjs';
import {build} from './source.mjs';
export function issue(head){
 const docs=inputs.rows.map(({packet})=>{
  const r=generate(head,packet);
  assert.equal(inspect(head,packet,r),r[0][0]);return r;
 });
 assert.equal(docs.length,216);return docs;
}
export function train(){
 assert.deepEqual(prior(),previous);
 assert.deepEqual([...original.fresh,...original.replay].flatMap(r=>earlier(previous,r)),ledger);
 assert.deepEqual(build(),data);
 assert.deepEqual(archive(),inputs);
 const names=['PROTOCOL.md','train.mjs','model.mjs','source.mjs','Learn.mo','Rules.lean','Lab.mo','Evidence.mo',
  'serial.mjs','input.json','archive.mjs','archive.json','router.mjs','program.mjs','verifier.mjs','encode.cpp',
  'features.py','features.json','policy.mjs','policy.json','motions.mjs','mandates.mjs','mandates.json','io.mjs']
  .map(n=>'proof112/'+n).concat(['counsel111/lock.json','counsel111/input.json','counsel111/records.json',
   'counsel111/model.mjs','counsel111/Learn.mo','paths80/model.mjs','transitions77/requests.mjs',
   'transitions77/requests.json','transitions77/routing.json','transitions77/prestate.json','transitions77/direct.json',
   'transitions77/Model.mo','transitions77/model.mjs','interactions78/requests.json','select88/basis.json']);
 const source=Object.fromEntries(names.map(f=>[f,hash(readFileSync(f))]));
 const model=previous.model,memory=previous.memory,trained=learn(),evidence=digest(issue(trained.head));
 assert.deepEqual(decisions.map(d=>[d.id,route(d.kind),d.status]),[[141307,1,2],[143662,1,4],[143733,2,4]]);
 const motions=policy().concat(decisions.map(({id,status,digest},i)=>
  [id,i+3,status,...digest.match(/.{8}/g).map(v=>parseInt(v,16))]));
 const rule=digest([source,previous.rule,memory,trained,evidence,motions]);
 return {rule,memory,source,model,phase111:previous.rule,...trained,evidence,motions};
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
 save('evidence',issue(fixed.head));
}
