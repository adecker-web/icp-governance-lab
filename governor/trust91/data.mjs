import assert from 'node:assert/strict';
import {close} from '../select88/panel.mjs';
import {fit as fit89,examples as daily89} from '../stall89/model.mjs';
import {fit as fit90,examples as daily90,forecast,query} from '../experts90/model.mjs';
import prior from '../stall89/input.json' with {type:'json'};
import inputs from '../experts90/input.json' with {type:'json'};
import {save} from './io.mjs';
export const training=[...inputs.fit,...inputs.cal];
const old=[...prior.fit,...prior.cal];
export const blocks=Array.from({length:7},(_,j)=>[Date.UTC(2026,j,1)/1000,Date.UTC(2026,j===6?8:j+1,1)/1000]);
export function replay(rows=training){
 assert.deepEqual(rows.map(r=>r.id),old.map(r=>r.id));
 const folds=[],examples=[];
 for(const [k,[start,end]] of blocks.entries()){
  const eligible=old.filter(r=>close(r.filed)<start);
  const held=old.filter(r=>r.filed>=start&&r.filed<end);
  assert.ok(eligible.length&&held.length);
  const train=rows.filter(r=>eligible.some(x=>x.id===r.id));
  for(const t of train){
   const p=eligible.find(r=>r.id===t.id);
   assert.equal(t.y,p.y);assert.deepEqual(t.daily,p.outcomes.map(v=>v[0]));
  }
  // Replace every frozen prior cell. The timing fit below reads no decoder scores.
  const m=fit90(daily90(train),[]);
  const family=fit89(daily89(eligible),[]).slice(0,115);
  m.splice(0,115,...family);
  folds.push({start,end,train:eligible.map(r=>r.id),lastClose:Math.max(...eligible.map(r=>close(r.filed))),test:held.map(r=>r.id)});
  for(const doc of held){
   const r=rows.find(x=>x.id===doc.id);
   const [yes,n]=m[r.family],rate=Math.floor((yes*10000+10000)/(n+2));
   // A family-only score gives the same adoption rate in all variants.
   for(const day of r.days){
    const [d,,s]=day,x=query({...r,lm:rate},day);
    const p=forecast(m,x);assert.equal(p[0][0],1);
    examples.push([k,r.id,s,r.daily[d],...p[2]]);
   }
  }
 }
 const ids=folds.flatMap(f=>f.test);
 assert.equal(new Set(ids).size,49);assert.equal(ids.length,49);
 assert.ok(old.every(r=>close(r.filed)<prior.fresh[0].filed));
 assert.equal(examples.length,49*21);
 return {folds,examples};
}
if(import.meta.main){
 const data=replay();save('input',data);
 console.log('Fit and evaluation releases',data.folds.map(x=>[x.train.length,x.test.length]));
}
