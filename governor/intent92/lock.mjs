import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {fit,forecast,query,daily,delayed,serial} from './model.mjs';
import {examples} from './data.mjs';
import input from './input.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import earlier from '../trust91/lock.json' with {type:'json'};
import restart from '../stall89/lock.json' with {type:'json'};
export const digest=x=>hash(JSON.stringify(x));
export function lock(){
 assert.deepEqual(fit(examples(input)),model);
 assert.equal(digest([input.train,model]),pins.tag);
 assert.equal(hash(serial(pins.tag,model)),pins.checkpoint);
 const results=[];
 const rows=[...input.fresh,...input.replay].map((r,i)=>{
  assert.deepEqual(Object.keys(r),['id','family','days']);assert.equal(r.days.length,21);
  const prev=earlier.rows[i],ref=restart.rows[i];
  assert.equal(prev.id,r.id);assert.equal(ref.id,r.id);
  let delays=0;
  const days=r.days.map(([s],d)=>{
   const p=forecast(model,query(r,d));results.push(p);
   assert.equal(p[0][0],1);
   const a=prev.days[d];assert.equal(p[1][0],a[9]);
   if(s>=2)assert.ok(p[1].every(v=>v===a[9]));
   const result=[[a[0],a[1],a[3],a[6],...p[1]]];
   if(s===1&&ref.days[d].length===3){
    assert.equal(p[4][0],ref.days[d][2][2]);result.push(p[4]);delays++;
   }else assert.equal(p.length,4);
   return result;
  });
  assert.ok(delays<=1);
  return {id:r.id,days};
 });
 assert.equal(results.length,525);
 return {protocol:hash(readFileSync('intent92/PROTOCOL.md')),pins,phase91:digest(earlier),input:digest(input),
  daily,delayed,units:'basis points',prospective:earlier.prospective,raw:digest(results),rows};
}
if(import.meta.main)save('lock',lock());
