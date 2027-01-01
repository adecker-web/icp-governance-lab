import assert from 'node:assert/strict';
import {first} from '../select88/panel.mjs';
import {source,stage,DAY,ns} from '../stall89/data.mjs';
import base from '../stall89/input.json' with {type:'json'};
import {save} from './io.mjs';
export const bucket=n=>n===0?0:n===1?1:n<=5?2:n<=15?3:n<=29?4:5;
export function evidence(filed,events,d){
 const t=first(filed)+d*DAY,before=events.filter(v=>v<ns(t));
 const today=before.filter(v=>v>=ns(t-DAY));
 return [d,new Date(t*1000).getUTCDay(),stage(filed,t,before),bucket(before.length),bucket(today.length)];
}
export function extract(){
 const {arrivals}=source();
 const groups={};
 for(const [key,rows] of Object.entries(base))groups[key]=rows.map(r=>{
  const days=r.days.map(([d,w,s])=>{
   const x=evidence(r.filed,arrivals.get(r.version)??[],d);
   assert.deepEqual(x.slice(0,3),[d,w,s]);
   return x;
  });
  const {id,family,lm}=r;
  const row={id,family,lm,days};
  if(['fit','cal'].includes(key))Object.assign(row,{y:r.y,daily:r.outcomes.map(a=>a[0])});
  return row;
 });
 return groups;
}
if(import.meta.main)save('input',extract());
