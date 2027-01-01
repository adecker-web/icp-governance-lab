// Commit all three route-conditional forecasts before the first origin.
// Local draft times are never treated as evidence of public issuance.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {elections} from '../forecast87/notes.mjs';
import notes from '../forecast87/notes.json' with {type:'json'};
import {first} from './panel.mjs';
import {forecast} from './model.mjs';
import model from './model.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import {hash,load} from './io.mjs';
const start=Date.parse(fixed.prospective.from)/1000;
const digest=hash(readFileSync('select88/lock.json'));
export function cohort(files){
 assert.equal(files.lo,145779);
 const seen=new Set(notes.list.map(x=>x.version));
 return elections(files.rows).filter(d=>!seen.has(d.version)&&d.filed>=start).slice(0,20);
}
export function table(doc,values){
 assert.equal(values.length,3);
 assert.ok(values.every(x=>Number.isInteger(x)&&x>=0&&x<=10000));
 const stages=Array.from({length:21},(_,i)=>{
  const dow=new Date((first(doc.filed)+i*86400)*1000).getUTCDay();
  return [0,1,2].map(s=>forecast(model,[doc.kind,i,dow,s,...values]));
 });
 return {lock:digest,id:doc.id,filed:doc.filed,version:doc.version,source:doc.hash,
  origin:first(doc.filed),values,adoption:stages[0][0][1],days:stages.map(options=>
   options.map(([h,,,daily])=>[h[2],...daily]))};
}
export function verifyIssue(doc,values,record,publicTime,firstArrivalNs){
 assert.ok(Number.isSafeInteger(publicTime)&&publicTime>=doc.filed&&publicTime<first(doc.filed));
 if(firstArrivalNs!=null)assert.ok(BigInt(publicTime)*1000000000n<BigInt(firstArrivalNs));
 assert.deepEqual(record,table(doc,values));
}
if(import.meta.main){
 const files=load('new-files'),versions=cohort(files),now=()=>Math.floor(Date.now()/1000);
 const pending=[],missed=[],prepared=[];
 for(const record of versions){
  const path='build/88/issue-'+record.id+'.json';
  if(existsSync(path)){pending.push(record.id);continue}
  if(now()>=first(record.filed)){missed.push(record.id);continue}
  assert.ok(now()>=record.filed);
  const values=JSON.parse(execFileSync('python3',['select88/next.py','predict'],{input:record.text,encoding:'utf8'}));
  const body=JSON.stringify(table(record,values))+'\n';
  if(now()>=first(record.filed)){missed.push(record.id);continue}
  writeFileSync(path,body,{flag:'wx'});prepared.push(record.id);
 }
 console.log({opens:fixed.prospective.from,through:files.hi,eligible:versions.length,pending,missed,prepared});
}
