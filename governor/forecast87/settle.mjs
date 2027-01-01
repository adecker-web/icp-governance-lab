import assert from 'node:assert/strict';
import {follow} from '../predictive86/settle.mjs';
import {score} from './grade.mjs';
import fixed from './lock.json' with {type:'json'};
import prior from '../predictive86/lock.json' with {type:'json'};
import {lock,digest} from './lock.mjs';
import {save} from './io.mjs';

// The original scorer verifies the signed, gap-free registry path for this exact order of subnets.
export function compare(result){
 assert.equal(result.lock,fixed.prior);
 assert.equal(result.finish,fixed.finish);
 const base={lock:digest(fixed),prior:result.lock,finish:fixed.finish,status:result.status};
 if(result.status!=='complete')return base;
 assert.equal(result.missing,0);
 assert.equal(result.labels.length,fixed.forward.length);
 const rows=fixed.forward.map((r,i)=>{
  const other=prior.forward[i],y=result.labels[i];
  assert.equal(r.subnet,other.subnet);assert.equal(r.version,other.version);
  assert.ok(Number.isInteger(y)&&y>=0&&y<4);
  return {group:fixed.start,defer:r.gate[0]!==1,p:[...r.forecasts,other.forecasts[0],other.forecasts[3]],y};
 });
 const weekly=score(rows,1);
 return {...base,through:result.through,labels:result.labels,evidence:result.evidence,weekly};
}
if(import.meta.main){
 assert.deepEqual(lock(),fixed);
 const result=compare(await follow(Math.floor(Date.now()/1000)));
 console.log(result.status,new Date(result.finish*1000).toISOString(),result.weekly?.n??0,'scored');
 if(result.status==='complete')save('week-one',result);
}
