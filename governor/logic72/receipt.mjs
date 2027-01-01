import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {live,verify} from './api.mjs';
import training from './training.json' with {type:'json'};
import {allFacts,parse,neutral} from './grammar.mjs';
import assert from 'node:assert/strict';
const mode=process.argv[2],opening=mode==='collect'?null:JSON.parse(read('logic72/opening.json'));
if(opening)console.log('Verified certificate',opening.id,await verify(opening));
if(mode){
 assert.ok(['collect','live','audit'].includes(mode));
 const lab=await live(opening?.id??process.argv[3]);
 const choices=await lab.classify(training.features);
 console.log('Matched all four checkpoints, glossary and',choices.length,'classifications at',lab.seen);
 const examples=['Proceed only if A.','Proceed if A. Do not proceed if B.','Proceed exactly when at least two of (A, B, C).',
  'Proceed exactly when (not A or B) and C.','Do not proceed unless B.'];
 for(const text of examples){
  const rules=parse(text)[0];
  await lab.recheck(allFacts.map(facts=>({rules,facts,v:neutral})));
 }
 if(mode==='collect')write('build/72/opening.json',JSON.stringify(lab.receipt)+'\n');
 if(mode==='audit'){
  const p=JSON.parse(read('logic72/predictions.json'));
  assert.deepEqual(await lab.classify(p.features),p.guesses);
  const batch=p.records.flatMap(r=>r.full.variants.flatMap(q=>allFacts.map(facts=>({rules:q.rules,v:r.v,facts}))));
  for(let i=0;i<batch.length;i+=64)await lab.recheck(batch.slice(i,i+64));
  console.log('Matched',batch.length,'parsed policies and partial assignments on the Lab.');
 }
}
