import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash,save} from './io.mjs';
import {query,forecast,fit,examples,names,recovery,serial} from './model.mjs';
import input from './input.json' with {type:'json'};
import m from './model.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import old from '../select88/lock.json' with {type:'json'};
import last from '../select88/model.json' with {type:'json'};
import {forecast as earlier} from '../select88/model.mjs';
export const digest=x=>hash(JSON.stringify(x));
export function lock(){
 assert.deepEqual(m,fit(examples(input.fit),examples(input.cal)));
 assert.equal(digest([input.fit,input.cal,m]),pins.tag);
 assert.equal(hash(serial(pins.tag,m)),pins.checkpoint);
 const predictions=[],observations=[...input.fresh,...input.replay];
 const rows=observations.map((r,i)=>{
  assert.ok(!('y' in r)&&!('outcomes' in r)&&r.days.length===21);
  const ref=old.rows[i];assert.equal(ref.id,r.id);
  const days=r.days.map(row=>{
   const [d,w,s,ask]=row;
   const q=query(r,row),p=forecast(m,q);predictions.push(p);
   const h=s<2?0:s===2?1:2,base=earlier(last,[r.kind,d,w,h,r.lm,0,0]);
   assert.equal(base[1][1],ref.adoption[1]);assert.equal(base[3][1],ref.days[d][2]);
   assert.equal(p.length,ask?6:4);assert.equal(p[0][0],1);
   if(ask)assert.ok(p[4].every((x,j)=>x<=p[5][j]));
   return [[ref.days[d][2],...p[3]],...p.slice(4)];
  });
  return {id:r.id,adopt:[ref.adoption[1],...forecast(m,query(r,r.days[0]))[1]],days};
 });
 assert.equal(predictions.length,525);
 return {protocol:hash(readFileSync('stall89/PROTOCOL.md')),pins,phase88:digest(old),input:digest(input),
  names,recovery,units:'basis points',prospective:old.prospective,raw:digest(predictions),rows};
}
if(import.meta.main)save('lock',lock());
