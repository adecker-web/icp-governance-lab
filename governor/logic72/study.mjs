import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {save,represent} from './features.mjs';
import {settings} from '../cycle71/experiment.mjs';
import {live} from './api.mjs';
import {inspect,translate,all,bits} from './grammar.mjs';
import {extract} from './titles.mjs';
import opening from './opening.json' with {type:'json'};
import data from './training.json' with {type:'json'};
const [,,task,seed]=process.argv;
const load=name=>JSON.parse(read('build/72/'+name+'.json'));
if(task==='generate'){
 const {draw}=await import('./draw.mjs');
 for(const [k,v] of Object.entries(draw(seed)))save(k,v);
}else if(task==='predict'){
 const rows=load('inputs'),terms=load('terms'),external=load('titles');
 assert.ok(rows.length===96&&terms.length===12);
 assert.ok(rows.every(r=>Object.keys(r).sort().join()==='id,text'));
 assert.ok(terms.every(x=>!data.rows.some(r=>r.term===x)));
 const state=represent([...rows.map(r=>r.text),...terms.map(t=>'Proceed exactly when '+t+'.')]);
 const lab=await live(opening.id),features=state.features.slice(rows.length);
 const guesses=await lab.classify(features);
 const records=rows.map(({id,text},i)=>{
  const v=state.checks[i],x=state.features[i],z=settings('full',x).z,prior=z.indexOf(Math.max(...z));
  const full=translate(text);
  const calls=all.map(n=>{const q=inspect(full,bits(n),v);return [q.evidence,q.final]});
  return {id,text,v,prior,full,calls};
 });
 const batch=records.flatMap(r=>r.full.variants.flatMap(a=>all.map(n=>({rules:a.rules,v:r.v,facts:bits(n)}))));
 for(let j=0;j<batch.length;j+=64)await lab.recheck(batch.slice(j,j+64));
 const claims=external.map(({id,title,digest})=>{
  assert.equal(createHash('sha256').update(title).digest('hex'),digest);
  return {id,digest,claim:extract(title)};
 });
 save('predictions',{lab:opening.id,vectors:state.vectors,votes:state.votes,features,guesses,records,external:claims});
 console.log('Cross-checked',batch.length,'rule variants and complete assignments on the Lab');
}else if(task==='grade'){
 const {grade}=await import('./grade.mjs');
 const p=load('predictions'),result=grade(p,load('key'),load('payloads'));
 save('results',result);
 console.table(result.methods);
 console.log({prior:result.prior,independentVocabulary:result.vocabulary,internal:result.internal,external:result.external});
}else throw Error('Choose generate, predict or grade');
