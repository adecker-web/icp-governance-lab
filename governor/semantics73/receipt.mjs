import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {live,verify} from './api.mjs';
import training from './training.json' with {type:'json'};
import {assignments,parse,neutral,unknown} from './read.mjs';
import assert from 'node:assert/strict';
const mode=process.argv[2],old=mode==='collect'?null:JSON.parse(read('semantics73/opening.json'));
if(old)console.log('Verified saved certificate',old.id,await verify(old));
if(mode){
 assert.ok(['collect','live','audit'].includes(mode));
 const lab=await live(old?.id??process.argv[3]);
 const choices=await lab.classify(training.x);
 assert.deepEqual(choices,await lab.identify(training.rows.map(r=>r.replies)));
 console.log('All ten checkpoints matched. Verified',choices.length,'training terms on the Lab at',lab.seen);
 const samples=['Proceed only if A except when B.','Proceed exactly when A or B and C.',
 'Proceed if A. Do not proceed if A.','Proceed exactly when not (A except when (C and B)).'];
 for(const text of samples){
  const forms=parse(text);assert.ok(forms.length);
  await lab.recheck(assignments.map(facts=>({forms,facts,v:neutral,observations:[]})));
 }
 const bad=[[],[0,1],[0,0,0,0,0,0,0,0],[0,1,0,1,0,1,0,2]];
 assert.deepEqual(await lab.identify(bad),[6,6,6,6]);
 if(mode==='collect')write('build/73/opening.json',JSON.stringify(lab.receipt)+'\n');
 if(mode==='audit'){
  const p=JSON.parse(read('semantics73/predictions.json')),c=JSON.parse(read('semantics73/catalog.json'));
  assert.deepEqual(await lab.classify(p.rows.map(r=>r.x)),p.rows.map(r=>r.neural));
  assert.deepEqual(await lab.identify(c.map(r=>r.replies)),c.map(r=>r.h));
  const all=p.rows.flatMap((r,i)=>assignments.map(facts=>({forms:parse(r.text,r.term),observations:c[i].replies,facts,v:r.v})));
  for(let j=0;j<all.length;j+=48)await lab.recheck(all.slice(j,j+48));
  console.log('Live Lab matched',all.length,'policy and evidence combinations.');
 }
}
