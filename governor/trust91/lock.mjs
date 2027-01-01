import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {query,forecast,fit,names,serial} from './model.mjs';
import {replay} from './data.mjs';
import input from './input.json' with {type:'json'};
import m from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import earlier from '../experts90/model.json' with {type:'json'};
import prior from '../experts90/input.json' with {type:'json'};
import old from '../experts90/lock.json' with {type:'json'};
export const digest=x=>hash(JSON.stringify(x));
export function lock(){
 assert.deepEqual(input,replay());
 assert.deepEqual(m,fit(input.examples));
 assert.equal(digest([input,earlier,m]),pins.tag);
 assert.equal(hash(serial(pins.tag,m)),pins.checkpoint);
 const results=[];
 const rows=[...prior.fresh,...prior.replay].map((r,i)=>{
  assert.deepEqual(Object.keys(r),['id','family','lm','days']);
  assert.equal(r.days.length,21);
  const ref=old.rows[i];assert.equal(ref.id,r.id);
  const days=r.days.map((row,d)=>{
   assert.equal(row[0],d);
   const p=forecast(m,query(r,row));results.push(p);
   assert.equal(p[0][0],1);
   assert.deepEqual(p[1],ref.days[d].slice(2,6));
   assert.equal(p[2][0],ref.days[d][8]);
   return [...ref.days[d].slice(0,6),...p[2]];
  });
  return {id:r.id,days};
 });
 assert.equal(results.length,525);
 return {protocol:hash(readFileSync('trust91/PROTOCOL.md')),pins,phase90:digest(old),input:digest(input),
  names,units:'basis points',prospective:old.prospective,raw:digest(results),rows};
}
if(import.meta.main)save('lock',lock());
