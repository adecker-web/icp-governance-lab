// Local two-stage evaluation. Keep private answers off the repository.
// Publishing digests in order is the responsibility of separate participants.
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {engine,predict} from './match.mjs';
import {prompts,prompt} from './inputs.mjs';
import record from './states0.json' with {type:'json'};
import trained from './models.json' with {type:'json'};
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function validate(tasks){
 assert(Array.isArray(tasks)&&tasks.length>=4&&tasks.length<=256);
 const seen=new Set();
 for(const t of tasks){
  assert.deepEqual(Object.keys(t).sort(),['note','words']);
  assert(typeof t.note==='string'&&/^[a-z ]{5,184}$/.test(t.note));
  assert(Array.isArray(t.words)&&t.words.length>0&&t.words.length<=60);
  assert(t.words.every(w=>typeof w==='string'&&/^[a-z]{3,48}$/.test(w)));
  assert.deepEqual(t.words,[...new Set(t.words)].sort());
  assert(!seen.has(digest([t.note,t.words])));
  seen.add(digest([t.note,t.words]));
 }
}
export function commit(tasks,secret){
 validate(tasks);
 assert.deepEqual(Object.keys(secret).sort(),['labels','salt']);
 assert(/^[a-f0-9]{64}$/.test(secret.salt)&&typeof secret.salt==='string');
 assert(Array.isArray(secret.labels)&&secret.labels.length===tasks.length);
 assert(secret.labels.every(y=>y===0||y===1)&&new Set(secret.labels).size===2);
 return digest(['v10',tasks,secret.salt,secret.labels]);
}
function embed(tasks){
 const indexed=prompts(0),cache=new Map();
 const states=Buffer.from(record.x,'base64');
 for(const [i,t] of indexed.entries())cache.set(t,Array.from(new Int8Array(states.buffer,states.byteOffset+576*i,576)));
 const lines=tasks.map(t=>[prompt(t.note),prompt(t.words.join(' '))]);
 const missing=[...new Set(lines.flat().filter(s=>!cache.has(s)))];
 if(missing.length){
  const output=execFileSync('build/129/encode',[],{input:missing.join('\n')+'\n',maxBuffer:2000000});
  const data=output.subarray(1+output.indexOf(10,1+output.indexOf(10)));
  assert.equal(data.length,missing.length*2304);
  missing.forEach((s,i)=>{
   const v=Array.from({length:576},(_,j)=>data.readFloatLE(i*2304+j*4));
   const m=Math.max(...v.map(Math.abs));assert(Number.isFinite(m)&&m>0);
   const rounded=x=>{
    const a=Math.fround(Math.fround(x/m)*127),f=Math.floor(a);
    return a-f===0.5?(f%2===0?f:f+1):Math.round(a);
   };
   cache.set(s,v.map(rounded));
  });
 }
 return tasks.map((t,i)=>({...t,id:-(i+1),vectors:lines[i].map(k=>cache.get(k))}));
}
export function forecast(tasks,commitment){
 validate(tasks);assert(/^[0-9a-f]{64}$/.test(commitment));
 const docs=embed(tasks),e=engine(0,record,docs);
 const scores=docs.map(t=>predict(e,trained[0].models,t,t));
 const receipt={task:digest(tasks),weights:trained[0].digest,commitment,scores};
 return {...receipt,seal:digest(receipt)};
}
export function reveal(tasks,secret,published,expected){
 const commitment=commit(tasks,secret);
 assert.equal(published.seal,expected);
 assert.deepEqual(published,forecast(tasks,commitment));
 const keys=tasks.map(t=>digest([t.note,t.words]));
 const budget=Math.floor(tasks.length/4);
 const found=[0,1,2].map(k=>published.scores.map((s,i)=>[s[k],keys[i],i])
  .sort((a,b)=>b[0]-a[0]||(a[1]<b[1]?-1:a[1]>b[1]?1:0)).slice(0,budget)
  .reduce((s,t)=>s+secret.labels[t[2]],0));
 return {tasks:tasks.length,budget,found};
}
if(import.meta.main){
 const [action,path,a,b,seal]=process.argv.slice(2);
 const json=f=>JSON.parse(read(f));
 const tasks=json(path);
 assert(['commit','predict','reveal'].includes(action));
 console.log(action==='commit'?commit(tasks,json(a)):JSON.stringify(action==='predict'?forecast(tasks,a):reveal(tasks,json(a),json(b),seal)));
}
