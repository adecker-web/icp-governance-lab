import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {derive} from '../transitions77/prepare.mjs';
import {forecast} from './model.mjs';
export const read=(dir,n)=>JSON.parse(readFileSync(dir+'/'+n+'.json'));
export const older='interactions78',later='transitions77';
export function inputs(dir){
 const threshold=dir===older?141000:145000;
 const all=read(dir,'requests').filter(q=>q.id>threshold&&q.kind!=='motion');
 const direct=read(dir,'direct'),flags=new Map(direct.records.map(([id,v])=>[id,v==='matched']));
 const derived=derive(all,read(dir,'prestate'),direct,read(dir,'encoded'));
 assert.deepEqual(read(dir,'routing').records.filter(([id,k])=>id>threshold&&['members','guest','engine'].includes(k)).map(r=>r[0]),all.map(r=>r.id));
 return all.map((r,i)=>{
  const q=derived[i],k=r.kind==='guest'?0:r.kind==='members'?3:r.args.deployment_progress>0&&r.args.deployment_progress<1?1:2;
  return {...r,k,direct:flags.get(r.id),exclude:q.exclude,x:q.x&&[k,q.x[1]%2,q.x[2]]};
 });
}
export function predict(m){
 return inputs(later).map(({id,x,exclude,direct})=>exclude?{id,exclude}:{id,x,direct,p:forecast(m,x)});
}
