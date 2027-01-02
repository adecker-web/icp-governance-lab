import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {digest} from '../bounded100/lock.mjs';
import {train as prior,infer as earlier} from '../dissent110/train.mjs';
import previous from '../dissent110/lock.json' with {type:'json'};
import original from '../dissent110/input.json' with {type:'json'};
import ledger from '../dissent110/records.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import active from './activations.json' with {type:'json'};
import cases from '../paths80/cases.json' with {type:'json'};
import {predict} from './model.mjs';
import {learn} from './lessons.mjs';
import {games,canaries} from './game.mjs';
import {build} from './source.mjs';
export function train(){
 assert.deepEqual(prior(),previous);
 assert.deepEqual([...original.fresh,...original.replay].flatMap(r=>earlier(previous,r)),ledger);
 assert.deepEqual(build(),data);
 const names=['PROTOCOL.md','train.mjs','model.mjs','source.mjs','Learn.mo','Rules.lean','Lab.mo','Govern.mo',
  'serial.mjs','input.json','lessons.mjs','policy.mjs','game.mjs','market.mjs','encode.cpp','features.py',
  'activations.json'].map(n=>'counsel111/'+n).concat(['dissent110/lock.json','dissent110/input.json',
  'dissent110/records.json','dissent110/model.mjs','dissent110/Learn.mo','paths80/Paths.mo','paths80/model.mjs',
  'paths80/cases.json','transitions77/Model.mo','transitions77/model.mjs','outlook64/daily.json','outlook64/split.json',
  'challenge69/controllers.json','select88/basis.json']);
 const source=Object.fromEntries(names.map(f=>[f,hash(readFileSync(f))]));
 const model=previous.model,memory=previous.memory;
 const trained=learn();
 const game=digest(games(trained.head,active)),replay=digest(canaries(cases));
 const rule=digest([source,previous.rule,memory,trained,game,replay]);
 return {rule,memory,source,model,phase110:previous.rule,...trained,game,replay};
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
