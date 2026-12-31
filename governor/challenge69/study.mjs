// Split generation, inference and grading into separate processes. The
// inference path never imports the generator or a grading key.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {infer} from '../gen51/run.mjs';
import {compare} from '../integrated68/review.mjs';
import {prepare} from './inputs.mjs';
import {live} from './api.mjs';
import opening from './opening.json' with {type:'json'};
import assert from 'node:assert/strict';
const [,,mode,path,extra]=process.argv;
const get=f=>JSON.parse(read(f)),sha=b=>createHash('sha256').update(b).digest('hex');
mkdirSync('build/69',{recursive:true});
const store=(name,data)=>{
 const s=JSON.stringify(data)+'\n';
 write('build/69/'+name+'.json',s);console.log(name,sha(s));
};
if(mode==='generate'){
 const {generate}=await import('./generate.mjs');
 const {inputs,key}=generate(path);
 store('inputs',inputs);store('key',key);
}else if(mode==='predict'||mode==='regression'){
 const old=mode==='regression',source=old?'integrated68/inputs.json':path;
 const inputs=get(source);
 assert.ok(inputs.length<=128&&inputs.length>0&&new Set(inputs.map(p=>p.id)).size===inputs.length);
 for(const r of inputs){
  assert.match(r.id,/^[\w-]{1,50}$/);
  assert.ok(Object.keys(r).every(k=>['id','filed','facts','action','signal','conditions','proof','checks'].includes(k)));
 }
 // Only the release line and its technical context are encoded.
 infer(inputs.map(p=>({facts:p.facts})));
 const out=get('build/51/forward-results.json');
 const batch=inputs.map((packet,i)=>{
  const {source=0,runtime=0,recovery=0,risk=false}=packet.conditions??{};
  const v=compare(packet,out[i],'Defer',{source,runtime,recovery,risk,rollout:!packet.signal}).v;
  return prepare(packet,v,out[i].bits);
 });
 const lab=await live(opening.id);
 const outputs=await lab.check(batch);
 if(old){
  const prior=get('integrated68/predictions.json').predictions;
  assert.deepEqual(inputs.map(({id},i)=>[id,batch[i].v]),prior.map(p=>[p.id,p.v]));
 }
 store(old?'regression':'predictions',{inputs:sha(read(source)),lab:opening.id,
  rows:inputs.map(({id},i)=>({id,input:batch[i],result:outputs[i]}))});
}else if(mode==='grade'||mode==='replay'){
 const {grade}=await import('./score.mjs');
 const old=mode==='replay',pred=old?'challenge69/regression.json':path,key=old?'integrated68/key.json':extra;
 const scores=grade(get(pred),get(key));
 store(old?'prior':'results',{predictions:sha(read(pred)),key:sha(read(key)),...scores});
 console.table(scores.summary);console.log('Alert alone',scores.head);
}else throw Error('Use generate, predict, regression, grade or replay');
