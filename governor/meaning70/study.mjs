// Run in separate processes. Only generate and grade read label sources.
// Use public text only. This runner has no live governance authority.
import {mkdirSync,readFileSync as read,writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {compare} from '../integrated68/review.mjs';
import {infer} from '../gen51/run.mjs';
import {live as earlier} from '../challenge69/api.mjs';
import {live} from './api.mjs';
import {canonical} from './language.mjs';
import {input,previous,validate} from './review.mjs';
import opening from './opening.json' with {type:'json'};
import oldLab from '../challenge69/opening.json' with {type:'json'};
import lessons from './lessons.json' with {type:'json'};
const [,,mode,path,other,extra]=process.argv;
const dir='build/70/',get=f=>JSON.parse(read(f)),sha=x=>createHash('sha256').update(x).digest('hex');
const dump=(name,obj)=>{
 const file=JSON.stringify(obj)+'\n';
 write(dir+name+'.json',file);console.log(name,sha(file));
};
mkdirSync(dir,{recursive:true});
const caps=[1000,50000,16,1000,0,20000];
function packet(line){
 return {facts:{line,start:1000,target:2500,passed:9,failed:0,before:caps,after:caps,tests:[0,0,0,0,0]}};
}
function features(lines){
 const distinct=[...new Set(lines)],map=new Map();
 for(let j=0;j<distinct.length;j+=128){
  const rows=distinct.slice(j,j+128).map(packet);
  infer(rows);
  const model=get('build/51/forward-results.json');
  assert.equal(rows.length,model.length);
  rows.forEach((p,i)=>{
   const {v}=compare(p,model[i],'Defer',{source:0,runtime:0,recovery:0,risk:false,rollout:true});
   map.set(p.facts.line,{v,features:model[i].bits});
  });
 }
 console.log('Distinct decoder prompts verified',distinct.length);
 return map;
}
function oldInputs(){
 const old=get('challenge69/inputs.json'),saved=get('challenge69/predictions.json');
 assert.equal(saved.inputs,sha(read('challenge69/inputs.json')));
 const indices=new Map(saved.rows.map(r=>[r.id,r]));
 const inputs=old.map(p=>({id:p.id,mode:'language',line:p.facts.line}));
 return {inputs,indices};
}
if(mode==='generate'){
 const {generate}=await import('./generate.mjs');
 const {inputs,key}=generate(path);
 const old=new Set([...lessons.map(x=>x.line),...oldInputs().inputs.map(p=>canonical(p.line))]);
 for(const p of inputs){
  validate(p);assert.ok(!old.has(canonical(p.line)));
 }
 dump('inputs',inputs);dump('key',key);
}else if(mode==='predict'||mode==='regression'){
 const prior=mode==='regression',file=prior?'challenge69/inputs.json':path;
 const {inputs,indices}=prior?oldInputs():{inputs:get(file)};
 assert.ok(inputs.length>0&&inputs.length<=128&&new Set(inputs.map(p=>p.id)).size===inputs.length);
 inputs.forEach(validate);
 const free=prior?inputs.filter(p=>indices.get(p.id).input.mode===3):inputs;
 const f=features(free.flatMap(p=>prior?[canonical(p.line)]:[p.line,canonical(p.line)]));
 const [lab,prev]=await Promise.all([live(opening.id),earlier(oldLab.id)]);
 const rows=free.map(p=>{
  const body=canonical(p.line),clean=f.get(body);
  const raw=prior?(({v,features})=>({v,features}))(indices.get(p.id).input):f.get(p.line);
  return {id:p.id,raw,clean,input:input(p,clean.v)};
 });
 const original=await prev.check(rows.map((r,i)=>previous(free[i].line,r.raw)));
 const normalized=await prev.check(rows.map((r,i)=>previous(canonical(free[i].line),r.clean)));
 const answers=await lab.check(rows.map(r=>r.input));
 const done=new Map();
 rows.forEach((r,i)=>{
  if(prior)assert.equal(original[i].call,indices.get(r.id).result.call);
  done.set(r.id,{...r,original:original[i].call,normalized:normalized[i].call,result:answers[i]});
 });
 if(prior){
  const variants=get('challenge69/invariance.json');
  const test=variants.checks.map(({input:r})=>{
   const p={id:'test',mode:'language',line:r.line};
   return input(p,f.get(canonical(p.line)).v);
  });
  const answer=await lab.check(test);
  dump('repeated',{count:test.length,results:answer.map(t=>t.call)});
 }
 const all=inputs.map(p=>{
  if(done.has(p.id))return done.get(p.id);
  assert.ok(prior);
  const {input:t,result:s}=indices.get(p.id);
  assert.ok([1,2].includes(t.mode));
  // The structured channels keep the archived decisions verbatim.
  return {id:p.id,original:s.call,normalized:s.call,result:{untrained:s.call,unverified:s.call,fixed:s.check,call:s.call}};
 });
 dump(prior?'regression':'predictions',{inputs:sha(read(file)),lab:opening.id,previous:oldLab.id,rows:all});
}else if(['grade','replay','outside'].includes(mode)){
 const prior=mode==='replay',pred=prior?'meaning70/regression.json':path;
 const file=prior?'challenge69/inputs.json':other,key=prior?'challenge69/key.json':extra;
 const {grade}=await import('./grade.mjs');
 const results=get(pred),inputs=prior?oldInputs().inputs:get(file);
 assert.equal(results.inputs,sha(read(file)));
 if(!prior)assert.ok(results.rows.every(r=>r.input));
 const scores=grade(results,inputs,get(key),mode==='grade');
 if(prior){
  const old=get('challenge69/invariance.json'),{count,results:r}=get('meaning70/repeated.json');
  assert.equal(count,100);assert.equal(r.length,count);
  let changes=0;
  for(let i=0;i<count;i+=5)changes+=+(new Set(r.slice(i,i+5)).size>1);
  scores.sensitivity={texts:20,versions:100,before:old.summary.includingBare.call,after:changes};
 }
 dump(prior?'prior':mode==='outside'?'outside':'results',{predictions:sha(read(pred)),key:sha(read(key)),...scores});
 console.table(scores.summary);console.table(scores.pairs);console.log(scores.sensitivity??scores.passed);
}else throw Error('Expected generate, predict, regression, grade, replay or outside');
