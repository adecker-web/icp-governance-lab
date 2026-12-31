import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {live,verify} from './api.mjs';
import {readControls} from './control.mjs';
import {weights} from './kernel.mjs';
import controls from './controllers.json' with {type:'json'};
import samples from './features.json' with {type:'json'};
import assert from 'node:assert/strict';
const mode=process.argv[2],opening=mode==='collect'?null:JSON.parse(read('challenge69/opening.json'));
const state=await readControls(controls);
assert.equal(state.peak,7);
console.log('Archived administrative control',state.keys,'key(s) for',state.peak,'departments');
if(opening)console.log('Verified opening',opening.id,await verify(opening));
if(mode){
 assert.ok(['collect','live','audit'].includes(mode));
 const lab=await live(opening?.id??process.argv[3]);
 const inputs=samples.pairs.map(([,features],i)=>({v:Array(10).fill(0),mode:3,line:'Review the decision.',features,rows:[]}));
 const checked=await lab.check(inputs);
 console.log('Lab readout',lab.seen,weights.length,'coefficients',checked.length,'training margins independently checked');
 if(mode==='collect')write('build/69/opening.json',JSON.stringify(lab.receipt)+'\n');
 if(mode==='audit'){
  for(const path of ['predictions','regression']){
   const {rows}=JSON.parse(read('challenge69/'+path+'.json'));
   const answers=await lab.check(rows.map(r=>r.input));
   assert.deepEqual(answers,rows.map(r=>r.result));console.log(path,answers.length,'Lab outputs match');
  }
 }
}
