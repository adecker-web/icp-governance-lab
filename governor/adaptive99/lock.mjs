import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {fit,serial,forecast,names} from './model.mjs';
import {schedule} from '../survival98/model.mjs';
import {lock as oldLock} from '../survival98/lock.mjs';
import earlier from '../survival98/lock.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import m from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
export const digest=v=>hash(JSON.stringify(v));
export function projections(model,x){
 return schedule(x[2]).map(t=>[t,forecast(model,[...x,t,0]),x[3]&&t?forecast(model,[...x,t,1]):null]);
}
export function bind(r){
 if(r.d<0)return {id:r.id,d:r.d};
 const paths=projections(m,r.x);
 return {id:r.id,d:r.d,first:paths[0][1],paths:digest(paths)};
}
export function lock(){
 assert.deepEqual(oldLock(),earlier);
 assert.deepEqual(fit(data.training),m);
 assert.equal(digest([data.training,m]),pins.tag);
 assert.equal(hash(serial(pins.tag,m)),pins.checkpoint);
 const rows=[...data.fresh,...data.replay].map((r,i)=>{
  const prev=earlier.rows[i],item=bind(r);
  assert.equal(prev.id,r.id);assert.equal(prev.d,r.d);
  if(r.d>=0){
   assert.equal(item.first[0][1],r.x[0]);
   assert.deepEqual(item.first.slice(5,8),prev.first.slice(1).map(v=>v[0].slice(1)));
  }
  return item;
 });
 const file=n=>hash(readFileSync('adaptive99/'+n));
 return {protocol:file('PROTOCOL.md'),pins,phase98:digest(earlier),inputs:digest(data),training:file('data.mjs'),
  rule:file('model.mjs'),names,units:'basis points and seconds from T',prospective:earlier.prospective,rows};
}
if(import.meta.main)save('lock',lock());
