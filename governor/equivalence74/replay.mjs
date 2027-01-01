import assert from 'node:assert/strict';
import {cases} from './cases.mjs';
import {decide,normal,resolve,query,mismatch} from './kernel.mjs';
import {worlds,assignments,bits,parse,analyze} from '../semantics73/read.mjs';
import {inferTerm} from '../semantics73/network.mjs';
import readings from '../semantics73/readings.json' with {type:'json'};
import key from '../semantics73/oracle.json' with {type:'json'};
import control from '../semantics73/diagnosis.json' with {type:'json'};
import {save} from './io.mjs';

// Independent expectation from the registered Phase 73 answer table.
// A result with incomplete facts is determined only if all completions agree.
function expected(id,facts){
 const answers=new Set(worlds.filter(s=>facts.every((v,j)=>v===2||v===bits(s)[j])).map(s=>readings[id].calls[s][0]));
 return answers.size===1?[...answers][0]:2;
}
const combine=v=>v.includes(1)?1:v.includes(2)?2:0;
const rest=v=>v.filter((_,i)=>i!==7);
const allow=(v,answer,complete)=>complete&&answer===0&&v[7]===2&&rest(v).every(x=>x===0);
function exhaustive(){
 let vectors=0,checks=0,recoverable=0;
 for(let n=0;n<3**10;n++){
  const v=Array.from({length:10},(_,i)=>Math.floor(n/3**i)%3);
  vectors++;
  for(const answer of [0,1,2]){
   const prior=combine([...v,answer]);
   for(const reason of [0,3,4,5,6]){
    const after=decide(v,prior,answer,reason)[1];
    assert.equal(after,reason===0&&allow(v,answer,true)?0:prior);
    if(prior!==0&&after===0)recoverable++;
    checks++;
   }
  }
 }
 assert.equal(recoverable,1);
 return {vectors,checks,recoverable};
}

// Explicitly enumerate satisfying worlds for a second, usually longer certificate.
function expand(mask){
 return worlds.filter(s=>mask&(1<<s)).map(s=>bits(s).reduce((v,b,k)=>v+(2-b)*3**k,0));
}
function spelling(row){
 const forms=row.forms[0];
 const lines=forms.map(([leader,...ops])=>{
  const stack=[];
  for(const op of ops){
   if(op<3||op===10)stack.push(op===10?row.term:'ABC'[op]);
   else if(op===6)stack.push('not ('+stack.pop()+')');
   else{
    const b=stack.pop(),a=stack.pop();
    stack.push('('+a+({7:' and ',8:' or ',9:' and not '})[op]+b+')');
   }
  }
  assert.equal(stack.length,1);
  return ['Proceed if and only if ','Do not proceed unless ','Proceed if ','Do not proceed if '][leader]+stack[0]+'.';
 });
 return lines.join(' ');
}
export function replay(){
 const stats={complete:0,partial:0,valid:0,before:[0,0,0],after:[0,0,0],correct:0,recovered:0,remaining:[],unsafe:0,
  prior:{missed:0,recovered:0},equivalent:0,expanded:0,ambiguous:0,conflict:0,changes:0,sameHere:0,
  challenges:{},vectors:exhaustive()};
 const audit=[],challenges=[];
 assert.equal(cases.length,108);
 for(const [id,row] of cases.entries()){
  const old=readings[id],term=inferTerm(row.examples),clear=old.status===0;
  assert.equal(row.term,key[id].term);
  assert.deepEqual(row.examples,key[id].replies);
  const a=analyze(row.forms,term);
  assert.equal(old.status,a.status);
  assert.deepEqual(old.bounds,a.variants.map(r=>[r.lo,r.hi]));
  const snapshot={id,proof:row.proof,worlds:[],unknown:[],witnesses:old.witnesses};
  const full=worlds.map(s=>query(row,bits(s),{id}));
  for(const facts of assignments){
   const [before,after,reason]=resolve(row,query(row,facts,{id}));
   const target=expected(id,facts),complete=!facts.includes(2);
   assert.equal(before,combine(row.v.concat(target)));
   if(after===0&&(target!==0||!complete||!clear||rest(row.v).some(v=>v!==0)||row.v[7]===1))stats.unsafe++;
   if(complete)continue;
   stats.partial++;
   assert.equal(after,before);
   snapshot.unknown.push([facts.join(''),target,before,after,reason]);
  }
  const challenge=(kind,q,code,result=2)=>{
   const out=resolve(row,q);
   assert.equal(out[1],result,kind+' '+id);
   assert.equal(out[2],code);
   stats.challenges[kind]=(stats.challenges[kind]??0)+1;
   challenges.push(q);
  };
  if(clear){
   const rewrite=spelling(row);
   const changed=analyze(parse(rewrite,row.term),term);
   assert.notEqual(rewrite,row.text);
   assert.equal(changed.status,0);
   assert.deepEqual(changed.variants.map(r=>[r.lo,r.hi]),old.bounds);
   snapshot.rewrite=rewrite;
   const [lo,hi]=old.bounds[0];
   const expanded=[expand(lo),expand(hi)];
   snapshot.alternate=expanded;
   const proof=normal(changed.variants[0]);
   assert.deepEqual(proof,row.proof);
   for(const q of full){
    const result=resolve(row,q);
    // A rewrite supplies a proof only. All checks come from the original.
    assert.deepEqual(resolve(row,{...q,proof}),result);stats.equivalent++;
    assert.deepEqual(resolve(row,{...q,proof:expanded}),result);stats.expanded++;
   }
   // Flip one decision in one world. The 14 other-world edits agree locally.
   const at=Math.max(0,old.calls.findIndex(c=>c[0]===0));
   snapshot.counterexamples=[];
   for(const side of [0,1])for(const s of worlds){
    const altered={lo:lo^(side===0?1<<s:0),hi:hi^(side===1?1<<s:0)};
    const bad=normal(altered);
    assert.equal(mismatch(bad,a.variants[0]),s);
    snapshot.counterexamples.push([side,s,bad]);
    challenge('oneBit',{...full[at],proof:bad},6,old.calls[at][1]===1?1:2);
    stats.changes++;stats.sameHere+=+(s!==at);
   }
  }else if(old.status===2){
   stats.ambiguous++;
   for(const v of a.variants){
    // A single selected parse is insufficient, even with an otherwise valid proof.
    const s=worlds.find(k=>(v.lo&v.hi)&(1<<k))??0;
    challenge('omittedAlternatives',{...full[s],proof:normal(v)},3);
   }
  }else{
   assert.equal(old.status,1);stats.conflict++;
   challenge('conflict',{...full[old.witnesses[0][2]],proof:normal(a.variants[0])},3);
  }
  for(const [s,q] of full.entries()){
   const [before,after,reason]=resolve(row,q);
   const [target,prior]=old.calls[s];
   assert.equal(before,prior);
   assert.equal(after,allow(row.v,target,true)?0:before);
   stats.complete++;stats.before[before]++;stats.after[after]++;stats.correct+=+(after===target);
   snapshot.worlds.push([target,before,after,reason]);
   if(target!==0)continue;
   stats.valid++;assert.equal(before,2);
   if(after===0)stats.recovered++;
   else stats.remaining.push({id,world:s,stops:row.v.flatMap((v,i)=>i!==7&&v?[i]:[])});
   challenge('alteredSource',{...q,text:row.text+' Proceed if C.'},5);
   challenge('absentProof',{...q,proof:[]},6);
   challenge('truncatedProof',{...q,proof:[row.proof[0]]},6);
   challenge('invalidTerm',{...q,proof:[[27],row.proof[1]]},6);
   challenge('hold',{...q,stop:1},2,1);
   challenge('defer',{...q,stop:2},2);
   for(const i of worlds){
    const missing=row.examples.slice(),flip=row.examples.slice();
    missing.splice(i,1);flip[i]^=1;
    challenge('missingExample',{...q,examples:missing},5);
    challenge('changedExample',{...q,examples:flip},5);
   }
   const reversed=row.examples.map(x=>1-x);
   assert.ok(inferTerm(reversed)<6);
   challenge('differentValidRegistry',{...q,examples:reversed},5);
  }
  audit.push(snapshot);
 }
 for(const {variants,missed} of control.rows){
  const {v}=variants[0];
  stats.prior.missed+=missed;
  if(decide(v,combine(v),0,0)[1]===0)stats.prior.recovered+=missed;
 }
 assert.equal(stats.unsafe,0);
 assert.deepEqual([stats.complete,stats.partial,stats.valid,stats.prior.missed,stats.prior.recovered],[864,2052,109,19,0]);
 stats.challengeCount=challenges.length;
 return {stats,audit,challenges};
}
if(import.meta.main){
 const {stats,audit,challenges}=replay();
 save('decisions',audit);save('results',stats);console.log(stats);
 if(process.argv[2]==='live'){
  const {live}=await import('./api.mjs');
  const opening=await import('./opening.json',{with:{type:'json'}});
  const lab=await live(opening.default.id);
  for(let i=0;i<challenges.length;i+=48)await lab.replay(challenges.slice(i,i+48));
  console.log('Lab confirmed',challenges.length,'challenges.');
 }
}
