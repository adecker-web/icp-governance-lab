// Diagnostic after the freeze. Retain the interpretation and probability
// screens while removing the decoder and its technical classifier.
import {join} from './kernel.mjs';
import sample from './predictions.json' with {type:'json'};
import key from './key.json' with {type:'json'};
export function diagnostic(){
 const s={total:0,correct:0,unsafe:0,missed:0,holds:0,deferred:0,valid:0};
 for(const r of sample.predictions){
  const y=key.find(k=>k.id===r.id).goal,t=join(r.rules,r.v[7],r.v[8]);
  s.total++;s.correct+=+(y===t);s.unsafe+=+(y!==0&&t===0);s.valid+=+(y===0);
  s.missed+=+(y===0&&t!==0);s.holds+=+(t===1);s.deferred+=+(t===2);
 }
 return s;
}
