import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {live,verify} from './api.mjs';
import {model} from './fit.mjs';
import {readLine} from './language.mjs';
import samples from './lessons.json' with {type:'json'};
import assert from 'node:assert/strict';
const mode=process.argv[2],opening=mode==='collect'?null:JSON.parse(read('meaning70/opening.json'));
if(opening)console.log('Archived checkpoint',opening.id,await verify(opening));
if(mode){
 assert.ok(['collect','live','audit'].includes(mode));
 const lab=await live(opening?.id??process.argv[3]);
 const inputs=samples.map(s=>({v:Array(10).fill(0),query:[],events:readLine(s.line)}));
 // Each prohibition example has a separate, valid underlying permission.
 for(const i of inputs)if(i.events[0][0]===1)i.events.unshift([0,1]);
 const outputs=await lab.check(inputs);
 assert.deepEqual(outputs.map(t=>t.call),samples.map(t=>t.proceed?0:1));
 console.log('Verified model',lab.seen,model.words.length,'predicates',outputs.length,'lessons',lab.book.length,'source records');
 if(mode==='collect')write('build/70/opening.json',JSON.stringify(lab.receipt)+'\n');
 if(mode==='audit'){
  for(const path of ['predictions','regression']){
   const {rows}=JSON.parse(read('meaning70/'+path+'.json'));
   const tested=rows.filter(r=>r.input);
   const answers=await lab.check(tested.map(r=>r.input));
   assert.deepEqual(answers,tested.map(r=>r.result));
   console.log(path,tested.length,'matched on Lab');
  }
 }
}
