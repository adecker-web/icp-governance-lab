import assert from 'node:assert/strict';
import {save} from './io.mjs';
import data from '../dissent110/input.json' with {type:'json'};
import old from '../dissent110/records.json' with {type:'json'};
import {bank,packet,predict} from './model.mjs';
const fitted=bank(data);
export function check(r,asOf,until){
 const {id,j,x,key}=r;
 assert.equal(x.length,15);assert.equal(x[13],id);assert.equal(x[14],asOf);
 assert.ok(until>asOf&&until-asOf<=86400);
 assert.equal(until-asOf===86400,x[1]===0||x[1]===21600);
 const values=packet(fitted,x);
 assert.equal(predict(fitted.models[0],values)[5],r.answer[2]);
 return {id,j,asOf,until,previous:key,x:values};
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
 const group=k=>data[k].map(f=>frame(f,old));
 return {fresh:group('fresh'),replay:group('replay')};
}
if(import.meta.main)save('input',build());
