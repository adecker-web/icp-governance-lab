import {save,load,encode} from './features.mjs';
import {parse,analyze,report,assignments,bits,worlds,unknown} from './read.mjs';
import {fit,predict,blank,inferTerm} from './network.mjs';
import {controls} from './controls.mjs';
import {readDocument} from './record.mjs';
import {live} from './api.mjs';
import opening from './opening.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import assert from 'node:assert/strict';
const [,,task,seed]=process.argv;
if(task==='draw'){
 const {draw}=await import('./draw.mjs');
 const {inputs,oracle}=draw(seed);save('inputs',inputs);save('oracle',oracle);
}else if(task==='predict'){
 const inputs=load('inputs');assert.equal(inputs.length,108);
 for(const r of inputs)assert.equal(Object.keys(r).sort().join(),'term,text');
 const texts=inputs.map(r=>r.term);
 const code=encode(texts);
 const {represent}=await import('../logic72/features.mjs');
 const ctx=represent(inputs.map(r=>r.text));
 const lab=await live(opening.id);
 const neural=await lab.classify(code.x),w=fit(training,true).at(-1).w;
 const rows=inputs.map(({term,text},i)=>{
  const x=code.x[i],v=ctx.checks[i],forms=parse(text,term);
  const guess=analyze(forms,neural[i]);
  return {term,text,x,v,neural:neural[i],plain:predict(w,blank(x)),...controls(training,term,x),
   bounds:guess.variants.map(a=>[a.lo,a.hi]),calls:worlds.map(n=>report(guess,bits(n),v)[2])};
 });
 const external=load('documents').map(readDocument);
 save('predictions',{lab:opening.id,vectors:code.vectors,votes:code.votes,policyVectors:ctx.vectors,policyVotes:ctx.votes,rows,external});
}else if(task==='verify'){
 const p=load('predictions'),examples=load('oracle');
 const lab=await live(opening.id);
 const known=await lab.identify(examples.map(r=>r.replies));
 const catalog=examples.map(({term,replies},i)=>{
  assert.equal(term,p.rows[i].term);assert.ok(known[i]<6);
  assert.equal(known[i],inferTerm(replies));
  return {term,replies,h:known[i]};
 });
 const verified=p.rows.map((r,i)=>{
  const forms=parse(r.text,r.term),a=analyze(forms,catalog[i].h);
  const calls=worlds.map(n=>report(a,bits(n),r.v).slice(1,3));
  return {status:a.status,bounds:a.variants.map(v=>[v.lo,v.hi]),witnesses:a.witnesses,calls};
 });
 const batch=p.rows.flatMap((r,i)=>assignments.map(facts=>({v:r.v,forms:parse(r.text,r.term),facts,observations:catalog[i].replies})));
 for(let i=0;i<batch.length;i+=48)await lab.recheck(batch.slice(i,i+48));
 console.log('Verified',batch.length,'readings with partial evidence.');
 save('catalog',catalog);save('readings',verified);
}else if(task==='grade'){
 const {grade}=await import('./grade.mjs');
 const scores=grade(load('predictions'),load('oracle'),load('payloads'),load('catalog'),load('readings'));
 save('results',scores);console.log(JSON.stringify(scores));
}else throw Error('Use draw, predict, verify or grade');
