// Read-only IC calls. Challenge both reviewers with a clean, changed and inconsistent peer trace.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL} from '@icp-sdk/core/candid';
import {LEX,TRI,connect} from '../council/api.mjs';
import {resolve,deliberation} from '../council/plan.mjs';
import {cases} from '../council/controls.mjs';
import {reference} from '../adaptive/compare.mjs';
import assert from 'node:assert/strict';
const {Text,Vec,Nat8,Nat,Opt,Func,Service}=IDL,b=Vec(Nat8);
const service=()=>Service({propose:Func([Text,Text],[b],['query']),review:Func([Text,Text,b],[b],['query']),
 audit:Func([b,Vec(Nat)],[Opt(Nat)],['query'])});
await connect();
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const [lex,tri]=[LEX,TRI].map(canisterId=>Actor.createActor(service,{agent,canisterId}));
const groups=['Lexical','Trigram',''].map(k=>cases.find(x=>resolve(x).revised===k));
for(const x of groups){
 const args=[x.prompt,x.second];
 const [a,b]=await Promise.all([lex.propose(...args),tri.propose(...args)]);
 const [l,r]=await Promise.all([lex.review(...args,b),tri.review(...args,a)]);
 assert.deepEqual({word:[...a],gram:[...b],byWord:[...l],byGram:[...r]},deliberation(x));
 console.log('Verified both drafts and reciprocal reviews',x.id,resolve(x).revised||'unchanged');
}
const plan=resolve(groups[0]);
await Promise.all([lex,tri].map(async(judge,i)=>{
 const trace=reference(plan[i?'adaptive':'control'],plan.shape);
 const raw=Array(6).fill(trace).flat().map(BigInt);
 const audit=()=>judge.audit(plan.code,raw);
 assert.deepEqual(await audit(),[0n]);
 raw[124]=999999n;
 assert.deepEqual(await audit(),[]);
 raw[160]=raw[196]=999999n;
 assert.deepEqual(await audit(),[5n]);
 assert.deepEqual(await judge.audit(plan.code.slice(1),raw),[]);
}));
console.log('Both governors validated clean sequences, detected the repeated step-five change and rejected inconsistent evidence.');
