import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {save,hash} from './io.mjs';
const read=f=>readFileSync('build/108/'+f);
async function head(name){
 const bytes=read(name+'.wasm');
 const {instance}=await WebAssembly.instantiate(bytes,{});
 const {memory,input,choose}=instance.exports;
 assert.equal(choose(3),-1);
 const dst=new Float32Array(memory.buffer,input(),582);
 return {bytes:bytes.length,run(f,x){dst.set(x);return choose(f)}};
}
const original=await head('original'),compact=await head('compact');
const raw=read('states.bin');
const states=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
assert.equal(states.length,173*3*584);
let changed=0,margins=0,stress=0,ties=0,gaps=0,review=0,stressReview=0,residual=0;
for(let i=0;i<519;i++){
 const feature=states.slice(584*i,584*i+582),f=i%3;
 assert.ok(feature.every(Number.isFinite));
 const first=original.run(f,feature),second=compact.run(f,feature);
 assert.equal(first,states[i*584+582]*256+states[i*584+583]);
 review+=Number((second&255)===0);
 changed+=Number((first>>8)!==(second>>8));
 margins+=Number((first&255)!==(second&255));
 // Synthetic diagnostic only. Move the winning logit to its first
 // representable loss of first place, then replay both heads on both sides.
 const key=576+(first>>8),win=first>>8;
 let lo=Math.fround(feature[key]-2048),hi=feature[key];
 feature[key]=lo;
 assert.notEqual(original.run(f,feature)>>8,win);
 for(let j=0;j<60;j++){
  const mid=Math.fround((lo+hi)/2);
  if(mid===lo||mid===hi)break;
  feature[key]=mid;
  if((original.run(f,feature)>>8)===win)hi=mid;else lo=mid;
 }
 for(const point of [lo,hi]){
  feature[key]=point;
  const a=original.run(f,feature),b=compact.run(f,feature);
  assert.equal((a>>8)===win,point===hi);
  stressReview+=Number((b&255)===0);
  residual+=Number((a>>8)!==(b>>8)&&(b&255)!==0);
  ties+=Number((a>>8)!==(b>>8));gaps+=Number((a&255)!==(b&255));stress++;
 }
}
assert.equal(changed+margins,0);
const result={states:hash(raw),examples:173,fields:519,changed,margins,
 originalBytes:original.bytes,compactBytes:compact.bytes,stress,stressDecisions:ties,stressGaps:gaps,review,stressReview,residual};
console.log(result);save('adapter',result);
