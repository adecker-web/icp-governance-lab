import assert from 'node:assert/strict';
import {close} from '../select88/panel.mjs';
import {DAY,ns} from '../stall89/data.mjs';
import {label} from '../intent92/data.mjs';
import {encode,extract} from '../survival98/data.mjs';
import {fit as clock,baseRate,marks,end} from '../survival98/model.mjs';
import {experts} from './model.mjs';
import {save} from './io.mjs';
import docs from '../forecast87/notes.json' with {type:'json'};
import history from '../survival98/training.json' with {type:'json'};
import old from '../survival98/input.json' with {type:'json'};
export const doc=new Map(docs.list.map(v=>[v.id,v]));
export const before=(stamp,t)=>stamp!==null&&BigInt(stamp)<ns(t);
export const name=r=>label(doc.get(r.id));
export const prior=(pool,r)=>pool.filter(v=>close(doc.get(v.id).filed)<r.t);
export function samples(pool){
 const base=clock(pool.map(v=>encode(v,v)));
 const times=pool.filter(r=>r.self!==null).map(r=>Number(BigInt(r.self)/1000000000n)).sort((a,b)=>a-b);
 return {base,times};
}
export function learn(pool){
 const audit=[],lessons=[],labels=[...new Set(pool.map(name))].sort();
 for(const r of pool){
  const eligible=prior(pool,r);
  audit.push({id:r.id,ids:eligible.map(v=>v.id),used:eligible.length>=8});
  if(eligible.length<8)continue;
  const m=samples(eligible),p=baseRate(m.base);
  const [,c,d,l]=r.x,y=Number(r.self!==null);
  for(const [j,t] of marks.entries()){
   if(before(r.self,t))break;
   assert.ok(t+DAY<end(d));
   const seen=Number(before(r.peer,t)),yes=Number(before(r.self,t+DAY));
   const values=experts(m,[p,c,d,l,0,t,seen]);
   lessons.push([r.id,j,c,l,seen,y,yes,...values.flat()]);
  }
 }
 return {...samples(pool),lessons,labels,audit};
}
export function input(){
 const training=learn(history);
 const cases=k=>old[k].map(r=>r.d<0?r:{id:r.id,d:r.d,x:[...r.x,Number(!training.labels.includes(name(r)))]});
 for(const r of [...old.fresh,...old.replay])assert.ok(history.every(a=>close(doc.get(a.id).filed)<doc.get(r.id).filed));
 return {training,fresh:cases('fresh'),replay:cases('replay')};
}
if(import.meta.main){
 if(process.argv[2]==='--inputs')assert.deepEqual(extract(),{data:old,history});
 const data=input(),{training:t}=data;
 save('input',data);
 console.log('Usable training releases',t.audit.filter(v=>v.used).length,'landmarks',t.lessons.length,'observed times',t.times.length);
 console.log('Training rows per elapsed bucket',marks.map((_,j)=>t.lessons.filter(v=>v[1]===j).length));
}
