import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {fit,forecast,issue,query,daily,adoption,delayed,serial} from './model.mjs';
import input from './input.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import earlier from '../intent92/lock.json' with {type:'json'};
import first from '../stall89/lock.json' with {type:'json'};
export const digest=x=>hash(JSON.stringify(x));
export function lock(){
 assert.deepEqual(fit(input.train),model);
 assert.equal(digest([input.train,model]),pins.tag);
 assert.equal(hash(serial(pins.tag,model)),pins.checkpoint);
 const results=[];
 const rows=[...input.fresh,...input.replay].map((r,i)=>{
  assert.deepEqual(Object.keys(r),['id','family','issue','days']);assert.equal(r.days.length,21);
  const prev=earlier.rows[i];assert.equal(prev.id,r.id);assert.equal(first.rows[i].id,r.id);
  assert.equal(r.issue,first.rows[i].adopt[4]);
  const start=forecast(model,issue(r.family));results.push(start);
  const days=r.days.map(([s],d)=>{
   const p=forecast(model,query(r,d));results.push(p);
   assert.equal(p[0][0],1);
   const [a,b]=prev.days[d];assert.equal(a[6],r.days[d][4]);assert.equal(!!b,!!r.days[d][5]);
   if(s>=2)assert.deepEqual(p[3],[a[6],a[6]]);
   const values=[[a[4],a[6],...p[3]],p[1],p[2][0],p[0][3]];
   if(b)values.push([b[0],b[2],...p[1]]);
   return values;
  });
  return {id:r.id,issue:[r.issue,...start[1]],days};
 });
 assert.equal(results.length,550);
 return {protocol:hash(readFileSync('adoption93/PROTOCOL.md')),pins,phase92:digest(earlier),input:digest(input),
  daily,adoption,delayed,units:'basis points',prospective:earlier.prospective,raw:digest(results),rows};
}
if(import.meta.main)save('lock',lock());
