import assert from 'node:assert/strict';
import {derive} from '../transitions77/prepare.mjs';
import {read,later} from '../paths80/inputs.mjs';
import {fit,forecast,schedule} from './model.mjs';
import {save} from './io.mjs';
import training from './training.json' with {type:'json'};
import model from './model.json' with {type:'json'};
export function filings(){
 const all=read(later,'requests').filter(q=>q.kind!=='motion');
 const direct=read(later,'direct'),flags=new Map(direct.records.map(([id,v])=>[id,v==='matched']));
 const derived=derive(all,read(later,'prestate'),direct,read(later,'encoded'));
 return all.map((r,i)=>{
  const q=derived[i],k=r.kind==='guest'?0:r.kind==='members'?3:r.args.deployment_progress>0&&r.args.deployment_progress<1?1:2;
  return {...r,k,direct:flags.get(r.id),exclude:q.exclude,x:q.x&&[k,q.x[1]%2,q.x[2]]};
 });
}
export function predict(rows){
 assert.deepEqual(fit(training.data),model);
 return rows.map(({id,x,direct,exclude})=>{
  if(exclude)return {id,exclude};
  const p=forecast(model,x);return {id,x,direct,p,first:schedule(p[0])[0]};
 });
}
if(import.meta.main){
 const rows=predict(filings());
 for(const block of [rows.filter(r=>r.id<=145000),rows.filter(r=>r.id>145000)])
  console.log(block.length,'public requests',block.filter(x=>x.p).length,'forecasts',block.filter(x=>x.direct).length,'direct');
 save('predictions',rows);
}
