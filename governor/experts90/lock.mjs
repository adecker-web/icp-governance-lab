import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {query,forecast,fit,examples,names,serial} from './model.mjs';
import input from './input.json' with {type:'json'};
import m from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import old from '../stall89/lock.json' with {type:'json'};
export const digest=x=>hash(JSON.stringify(x));
export function lock(){
 assert.deepEqual(m,fit(examples(input.fit),examples(input.cal)));
 assert.equal(digest([input.fit,input.cal,m]),pins.tag);
 assert.equal(hash(serial(pins.tag,m)),pins.checkpoint);
 assert.deepEqual(Object.values(input).map(r=>r.length),[50,12,6,19]);
 const results=[];
 const rows=[...input.fresh,...input.replay].map((r,i)=>{
  assert.deepEqual(Object.keys(r),['id','family','lm','days']);
  assert.equal(r.days.length,21);
  const ref=old.rows[i];assert.equal(ref.id,r.id);
  const days=r.days.map((row,d)=>{
   assert.equal(row[0],d);
   const p=forecast(m,query(r,row));results.push(p);
   const [frozen,,,stat,previous]=ref.days[d][0];
   assert.equal(p[0][0],1);assert.equal(p[2][0],previous);
   assert.equal(p[1].reduce((a,b)=>a+b),4);
   return [frozen,stat,...p[2],...p[3]];
  });
  return {id:r.id,days};
 });
 return {protocol:hash(readFileSync('experts90/PROTOCOL.md')),pins,phase89:digest(old),input:digest(input),
  names,units:'basis points',prospective:old.prospective,raw:digest(results),rows};
}
if(import.meta.main)save('lock',lock());
