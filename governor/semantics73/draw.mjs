import {fixture} from './corpus.mjs';
import assert from 'node:assert/strict';
// The assignment of sentence shells depends on the freeze, never on the label.
export function draw(seed){
 assert.match(seed,/^[a-f0-9]{40}$/);
 let x=parseInt(seed.slice(0,8),16);
 const pick=n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x*n/4294967296)};
 const shuffle=list=>{for(let i=list.length-1;i>0;i--){const j=pick(i+1);[list[i],list[j]]=[list[j],list[i]]}return list};
 const inputs=[],oracle=[];
 const test=shuffle(fixture(false));
 const past=new Set(fixture(true).map(r=>r.term));
 for(let i=0;i<test.length;i++){
  const {term:t,replies}=test[i],order=shuffle([0,1,2]),[a,b,c]=order.map(j=>'ABC'[j]);
  const family=i%6;
  const source=[
   'Proceed exactly when ('+t+' and ('+a+' or not '+b+')) except when '+c+'.',
   'Proceed only if ('+t+' except when ('+a+' or '+b+')) or '+c+'.',
   'Do not proceed unless '+a+' or ('+t+' except when ('+b+' and not '+c+')).',
   'Proceed if ('+a+' or '+b+') except when ('+t+' and not '+c+').',
   'Proceed exactly when A or B and C except when '+t+'.',
   'Proceed if ('+t+' or '+a+'). Do not proceed if '+a+'.'
  ][family];
  // Stratify before the draw. A safety veto on the word "except"
  // would otherwise make every valid scenario a mandatory deferral.
  const text=family<4&&i%12>=6?source.replace(" except when "," and not "):source;
  assert.ok(text.length<=138&&!past.has(t));
  inputs.push({term:t,text});
  oracle.push({term:t,replies,family,order});
 }
 assert.equal(new Set(inputs.map(r=>r.term)).size,108);
 return {inputs,oracle};
}
