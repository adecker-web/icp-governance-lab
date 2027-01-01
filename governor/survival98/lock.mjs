import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {fit,serial,forecast,queries,names,schedule} from './model.mjs';
import m from './model.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import earlier from '../compete97/lock.json' with {type:'json'};

export const digest=x=>hash(JSON.stringify(x));
export function projections(model,x){
 const [p,c,d,l]=x;
 return schedule(d).map(t=>{
  const answers=queries(model,x,t,0).map(q=>forecast(model,q));
  const alternative=l&&t?forecast(model,[p,c,d,l,t,1]):null;
  return [t,answers,alternative];
 });
}
export function bind(r){
 if(r.d<0)return {id:r.id,d:r.d};
 const paths=projections(m,r.x);
 return {id:r.id,d:r.d,first:paths[0][1],paths:digest(paths)};
}
export function lock(){
 assert.deepEqual(fit(data.train),m);
 assert.equal(digest([data.train,m]),pins.tag);
 assert.equal(hash(serial(pins.tag,m)),pins.checkpoint);
 const rows=[...data.fresh,...data.replay].map((r,i)=>{
  const prev=earlier.rows[i];
  assert.equal(prev.id,r.id);assert.equal(prev.d,r.d);
  if(r.d>=0)assert.equal(prev.delay[8],r.x[0]);
  return bind(r);
 });
 const file=n=>hash(readFileSync('survival98/'+n));
 return {protocol:file('PROTOCOL.md'),pins,phase97:digest(earlier),inputs:digest(data),training:file('training.json'),
  extraction:file('data.mjs'),rule:file('model.mjs'),names,units:'basis points and seconds from T',prospective:earlier.prospective,rows};
}
if(import.meta.main)save('lock',lock());
