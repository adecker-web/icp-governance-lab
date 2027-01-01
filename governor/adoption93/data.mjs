import assert from 'node:assert/strict';
import {save} from './io.mjs';
import {extract as reconstruct} from '../intent92/data.mjs';
import {lock as reproduce} from '../intent92/lock.mjs';
import {source,truth} from '../stall89/data.mjs';
import {close} from '../select88/panel.mjs';
import frozen from '../intent92/lock.json' with {type:'json'};
import rows from '../intent92/input.json' with {type:'json'};
import base from '../stall89/input.json' with {type:'json'};
import old from '../stall89/lock.json' with {type:'json'};

export function extract(){
 assert.deepEqual(reconstruct(),rows);assert.deepEqual(reproduce(),frozen);
 const {arrivals}=source();
 const cohort=base.fit.concat(base.cal);
 assert.deepEqual(cohort.map(x=>x.id),rows.cohort);
 assert.equal(base.fit.length,50);assert.equal(base.cal.length,12);
 assert.ok(Math.max(...base.cal.map(r=>close(r.filed)))<Math.min(...base.fresh.map(r=>r.filed)));
 const train=[];
 for(const [i,r] of cohort.entries()){
  const {id,family,filed,y}=r,epoch=Number(i>=50);
  const actual=truth(filed,arrivals.get(r.version)??[]);
  assert.deepEqual(actual,{y,outcomes:r.outcomes});
  train.push([id,epoch,family,21,0,0,0,y,0,0]);
  for(const [d,,s,ask] of r.days){
   if(s>=2)continue;
   const [x]=rows.train.filter(x=>x[0]===id&&x[1]===d&&x[2]!==7);
   assert.equal(x[3],family);assert.equal(x[7],actual.outcomes[d][0]);
   train.push([id,epoch,family,d,...x.slice(4,7),y,x[7],ask]);
  }
 }
 const out={train};
 for(const group of ['fresh','replay'])out[group]=rows[group].map(r=>{
  const ref=frozen.rows.find(a=>a.id===r.id),issue=old.rows.find(a=>a.id===r.id).adopt[4];
  const days=r.days.map(([s,c,b,a],d)=>{
   const [daily,delay]=ref.days[d];
   return [s,c,b,a,daily[6],Number(!!delay)];
  });
  return {id:r.id,family:r.family,issue,days};
 });
 assert.deepEqual([train.length,train.filter(r=>r[9]).length],[412,52]);
 return out;
}
if(import.meta.main)save('input',extract());
