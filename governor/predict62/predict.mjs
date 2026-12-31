import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {loadPredictor} from './inference.mjs';
const get=p=>JSON.parse(read(p+'.json'));
const out='build/62/',src='predict62/';
const hash=b=>createHash('sha256').update(b).digest('hex');
function save(name,data){
 const raw=JSON.stringify(data)+'\n';
 if(exists(src+name))assert.equal(read(src+name,'utf8'),raw);
 write(out+name,raw);
 console.log(name,hash(raw));
}
const prior=Buffer.from(get('compose61/receipt').checkpoint,'base64');
const model=Buffer.from(get(src+'receipt').checkpoint,'base64'),manifest=get(src+'manifest');
assert.equal(hash(model),manifest.model);
assert.equal(hash(prior),manifest.base);
const {predict}=loadPredictor(prior,model);
const raw=read(out+'fresh.bin'),cases=get(out+'margins');
assert.equal(raw.length,5084*256);assert.equal(cases.length,256);
const arms={previous:{},direct:{},winner:{},native:{}},sample={},probes={};
const selected=new Set();
for(const [i,[s,t,margins]] of cases.entries()){
 const b=raw.subarray(i*5084,(i+1)*5084);
 assert.equal(b.readInt32LE(),t);
 const z=predict(b);
 assert.deepEqual(z.scores,margins);
 for(const key in arms)arms[key][s]=z[key];
 probes[s]=z.probe;
 const group=Number(i>=128)+'-'+t;
 if(!selected.has(group)||s==='give the trustee explicit written authority to demand'||
    (z.native!==z.previous&&!selected.has(group+'-change'))){
  selected.add(group);
  if(z.native!==z.previous)selected.add(group+'-change');
  sample[s]=b.toString('base64');
 }
}
assert.equal(Object.keys(probes).length,256);
save('predictions.json',{model:manifest.model,features:hash(raw),arms,probes});
save('sample.json',sample);
