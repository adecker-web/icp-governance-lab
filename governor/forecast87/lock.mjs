import assert from 'node:assert/strict';
import {save,hash} from './io.mjs';
import {valid,states,methods,query,forecast,serial} from './model.mjs';
import {fit} from './train.mjs';
import m from './model.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import input from './input.json' with {type:'json'};
import notes from './notes.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import prior from '../predictive86/lock.json' with {type:'json'};
import old from '../predictive86/inputs.json' with {type:'json'};
export const digest=a=>hash(JSON.stringify(a));
export const protocol='5a967e07e01a762efd3086de005ceae15a2332e0';
export function lock(){
 assert.deepEqual(fit(),m);
 assert.equal(digest([training,notes,input,m]),manifest.tag);
 assert.equal(hash(serial(manifest.tag,m,input.forward)),manifest.checkpoint);
 const predict=r=>{
  assert.equal(r.length,5);assert.ok(valid(r[2]));
  const p=forecast(m,query(r[2]));
  assert.ok([1,5].includes(p[0][0])&&p.length===9);
  return p;
 };
 const archived=input.test.map(predict),live=input.forward.map(predict);
 assert.equal(input.forward.length,prior.forward.length);
 const forward=input.forward.map(([t,k],i)=>{
  assert.equal(t,prior.asOf);assert.equal(old.subnets[k],prior.forward[i].subnet);
  return {subnet:old.subnets[k],version:prior.forward[i].version,gate:live[i][0],forecasts:live[i].slice(1)};
 });
 return {protocol,manifest,prior:digest(prior),states,methods,units:'basis points then prediction set mask',
  archived:archived.length,archivedHash:digest(archived),forwardHash:digest(live),
  asOf:prior.asOf,start:prior.start,finish:prior.finish,forward};
}
if(import.meta.main)save('lock',lock());
