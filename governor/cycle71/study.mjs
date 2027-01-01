import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {get,store,sha,encode} from './encoder.mjs';
import {live} from './api.mjs';
import {witness} from './evidence.mjs';
import {predict,unpackTrace} from './experiment.mjs';
import data from './features.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
const [,,mode,path,extra]=process.argv;
if(mode==='generate'){
 const {draw}=await import('./draw.mjs');
 const {inputs,source,key}=draw(path);
 const prior=new Set(data.samples.map(r=>r.text));
 assert.ok(!inputs.some(x=>prior.has(x.text)));
 store('inputs',inputs);store('source',source);store('key',key);
}else if(mode==='predict'){
 const inputs=get(path);
 assert.ok(inputs.length===96&&new Set(inputs.map(x=>x.id)).size===96);
 for(const r of inputs)assert.ok(Object.keys(r).sort().join()==='id,text'&&/^s[0-9]+$/.test(r.id));
 const encoded=encode(inputs.map(r=>r.text),data.projection);
 const lab=await live(opening.id);
 const ranking=await lab.rank(encoded.features);
 const ask=witness(extra);
 const rows=inputs.map(({id},i)=>predict({id,x:encoded.features[i],v:encoded.checks[i],z:ranking[i]},ask));
 const batch=rows.flatMap(row=>row.runs.full.map((code,t)=>({v:row.v,t,...unpackTrace(code)})));
 for(let j=0;j<batch.length;j+=96){
  const tests=batch.slice(j,j+96),answers=await lab.check(tests);
  tests.forEach((r,i)=>assert.deepEqual([answers[i].evidence,answers[i].call],[r.evidence,r.call]));
 }
 store('predictions',{inputs:sha(read(path)),source:sha(read(extra)),votes:encoded.votes,vectors:encoded.vectors,lab:opening.id,rows});
}else if(mode==='grade'){
 const {grade}=await import('./grade.mjs');
 const data=get(path),key=get(extra);
 const scores=grade(data.rows,key);
 store('results',{predictions:sha(read(path)),key:sha(read(extra)),...scores});
 console.table(scores.final);
 console.log('First choices',scores.first,'of',scores.texts,'passed',scores.passed);
}else throw Error('Use generate, predict or grade.');
