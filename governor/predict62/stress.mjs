import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import {loadPredictor} from './inference.mjs';
import {terms,short,long,force,methods} from './study.mjs';
const src='predict62/',out='build/62/',get=p=>JSON.parse(read(p+'.json'));
const sha=b=>createHash('sha256').update(b).digest('hex');
function save(name,obj){
 const raw=JSON.stringify(obj)+'\n';
 if(exists(src+name+'.json'))assert.equal(read(src+name+'.json','utf8'),raw);
 write(out+name+'.json',raw);
 console.log(name,sha(raw));
}
const groups=get(src+'stress'),manifest=get(src+'manifest');
const model=p=>Buffer.from(get(p+'/receipt').checkpoint,'base64');
const original=model('compose61'),checkpoint=model('predict62');
assert.equal(sha(checkpoint),manifest.model);
assert.equal(sha(original),manifest.base);
const {predict,table}=loadPredictor(original,checkpoint);
let pred;
if(process.argv[2]==='extract'){
 const raw=read(out+'stress.bin');
 const cases=get(out+'stress-margins');
 assert.equal(cases.length,128);assert.equal(raw.length,128*5084);
 pred={model:manifest.model,features:sha(raw),arms:{previous:{},direct:{},native:{},winner:{}},probes:{}};
 for(const [i,[s,t,a]] of cases.entries()){
  const b=raw.subarray(5084*i,5084*(i+1));
  const z=predict(b);
  assert.equal(b.readInt32LE(),t);
  assert.deepEqual(z.scores,a);
  for(const k of methods)pred.arms[k][s]=z[k];
  pred.probes[s]=z.probe;
 }
 save('stress-predictions',pred);
}else pred=get(src+'stress-predictions');
assert.equal(pred.model,manifest.model);
assert.equal(Object.keys(pred.probes).length,128);
const {arms}=pred;
const result={words:terms(groups,pred,table),flat:short(groups,arms),
 programs:long('stress',groups,arms,table),reversal:force(groups,arms,table)};
for(const k of methods){
 const a=result.flat.scores[k].all,z=result.programs.scores[k],b=z.all;
 console.log(k,result.words.scores[k].right,'flat',a.right,a.wrongGrant,a.missedGrant,
  'programs',b.right,b.wrongGrant,b.missedGrant,'traces',z.traces,'delayed',z.delayed,'forced',result.reversal[k].delayed.length);
}
console.log('Changes',result.words.changed);
console.log(result.flat.changes,result.programs.changes,result.programs.evidence);
save('stress-summary',result);
