// Only the already published test windows, converted into development labels.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {save,hash} from './io.mjs';
const read=(d,name)=>JSON.parse(readFileSync(d+'/'+name+'.json'));
const first='transitions77',next='interactions78',history=[];
const horizon=[3600,86400,172800,604800],cut=1798761600;
for(const dir of [next,first]){
 const inputs=new Map(read(dir,'requests').map(r=>[r.id,r]));
 const outcomes=dir===next?read(dir,'events'):read(dir,'after').map(a=>[a.id,a.executed,a.failed]);
 const snapshots=dir===next?read(dir,'observations'):[];
 const key=dir===next?read(dir,'predictions').rows:read(dir,'results').detail;
 for(const [i,[id,at,failed,j]] of outcomes.entries()){
  const row=inputs.get(id),{kind,args,filed}=row,q=key[i];
  assert.equal(q.id,id);
  const k=kind==='guest'?0:kind==='members'?3:args.deployment_progress>0&&args.deployment_progress<1?1:2;
  assert.ok(filed+604800<cut&&(!at||at>=filed&&at<cut&&!failed));
  const timing=horizon.map(end=>Number(at>0&&at<=filed+end));
  const y=dir===next?(q.exclude||j<0?2:Number(q.isolated!==hash(JSON.stringify(snapshots[j].value)))):q.miss??2;
  history.push([id,k,...timing,y]);
 }
}
assert.equal(new Set(history.map(r=>r[0])).size,history.length);
const groups=Array.from({length:5},()=>Array(7).fill(0));
for(const [,kind,...v] of history)for(const k of [kind,4]){
 const a=groups[k];a[0]++;
 for(let i=0;i<4;i++)a[1+i]+=v[i];
 if(v[4]!==2){a[5]++;a[6]+=v[4]}
}
const model={cut,close:1798612800+90*86400,anchor:145778,horizon,groups,smoothing:1,prior:32,sha256:hash(JSON.stringify(history))};
console.log(groups);
save('model',model);
