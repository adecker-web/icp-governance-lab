// No answer key is read during 'predict'. A separate grader joins by opaque ID.
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {infer} from '../gen51/run.mjs';
import {hypothetical,grade} from './review.mjs';
import {challenge} from './challenge.mjs';
const [,,mode,source,extra]=process.argv,dir='build/68/';
const get=f=>JSON.parse(read(f)),save=(f,data)=>write(dir+f+'.json',JSON.stringify(data)+'\n');
const sha=f=>createHash('sha256').update(read(f)).digest('hex');
if(mode==='generate'){
 const {rows,key}=challenge(source);
 save('inputs',rows);save('key',key);
 console.log(rows.length,'unseen cases',sha(dir+'inputs.json'),sha(dir+'key.json'));
}else if(mode==='predict'){
 const rows=get(source);
 assert.ok(rows.length>0&&rows.length<=128&&new Set(rows.map(r=>r.id)).size===rows.length);
 for(const r of rows){
  assert.match(r.id,/^[a-zA-Z0-9_-]{1,50}$/);
  assert.ok(Object.keys(r).every(k=>['facts','signal','conditions','id','checks'].includes(k)));
 }
 const t=Date.now();
 infer(rows);
 const elapsed=Date.now()-t;
 const tuned=get('build/51/forward-results.json');
 execFileSync('python3',['integrated68/original.py'],{stdio:'inherit'});
 const g1=get('build/51/outside.json');
 const predictions=rows.map((r,i)=>({id:r.id,...hypothetical(r,tuned[i],g1[i])}));
 save('predictions',{inputs:sha(source),predictions});
 console.log('Prediction commitment',sha(dir+'predictions.json'),'Gen 2 batch elapsed ms',elapsed);
}else if(mode==='grade'){
 const sample=get(source),key=get(extra);
 const result={inputs:sample.inputs,predictions:sha(source),key:sha(extra),summary:grade(sample.predictions,key)};
 result.groups=Array.from(new Set(key.map(r=>r.kind))).map(kind=>{
  const subset=key.filter(r=>r.kind===kind),ids=new Set(subset.map(r=>r.id));
  return {kind,summary:grade(sample.predictions.filter(p=>ids.has(p.id)),subset)};
 });
 save('results',result);console.log(result.summary);
}else throw Error('Expected generate, predict or grade');
