import assert from 'node:assert/strict';
import {save} from './io.mjs';
import original from '../recall109/input.json' with {type:'json'};
import old from '../recall109/records.json' with {type:'json'};
import report from '../recall109/report.json' with {type:'json'};

// The query never includes its label. Lessons have their own closure times.
export function check(r,asOf,until){
 const {id,j,x,key}=r;
 assert.equal(x.length,13);
 assert.ok(until>asOf&&until-asOf<=86400);
 assert.equal(until-asOf===86400,x[1]===0||x[1]===21600);
 return {id,j,asOf,until,previous:key,x:[...x,id,asOf]};
}
export function frame(f,up){
 const {id,t,h,e}=f;
 const checks=f.checks.map((v,j)=>{
  const r=up.find(r=>r.id===id&&r.j===j);
  assert.deepEqual(r.x,v.x);assert.equal(v.asOf,t+v.x[1]);
  return check(r,v.asOf,v.until);
 });
 return {id,t,h,e,checks};
}
export function build(){
 const group=k=>original[k].map(f=>frame(f,old));
 const fresh=group('fresh'),replay=group('replay');
 const checks=[...fresh,...replay].flatMap(f=>f.checks);
 const archive=report.rows.flatMap(f=>f.checks.map(c=>{
  const r=checks.find(v=>c.id===v.id&&c.j===v.j);
  assert.equal(r.x[3],c.before);
  assert.equal(r.until-r.asOf,86400);
  return [...r.x,c.y];
 })).sort((a,b)=>a[14]-b[14]||a[13]-b[13]);
 assert.equal(archive.length,46);
 return {train:original.train,archive,fresh,replay};
}
if(import.meta.main)save('input',build());
