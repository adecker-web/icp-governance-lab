import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {interpretations,panel,decide,serialize,weights} from '../challenge69/kernel.mjs';
import {readControls} from '../challenge69/control.mjs';
import {verify} from '../challenge69/api.mjs';
import {generate} from '../challenge69/generate.mjs';
import {dossier,prepare} from '../challenge69/inputs.mjs';
import {grade} from '../challenge69/score.mjs';
import {lessons} from '../challenge69/learn.mjs';
import {packet} from '../sgm/model.mjs';
const get=f=>JSON.parse(read('challenge69/'+f+'.json'));
const sha=x=>createHash('sha256').update(x).digest('hex');
const bytes=x=>JSON.stringify(x)+'\n';
const s=get('features'),manifest=get('manifest'),opening=get('opening'),p=get('predictions'),f=get('freeze');
assert.equal(sha(bytes(s)),manifest.samples);
assert.equal(sha(serialize(weights)),manifest.checkpoint);
const train=lessons();
assert.equal(sha(bytes(train.map(r=>({...packet(r.facts),y:r.y})))),s.lessons);
await verify(opening);
await assert.rejects(()=>verify({...opening,proof:opening.code}));
const state=get('controllers');
assert.equal((await readControls(state)).peak,7);
await assert.rejects(()=>readControls({...state,risk:state.protocol}));
const {inputs,key}=generate(f.freeze);
assert.equal(bytes(inputs),read('challenge69/inputs.json','utf8'));
assert.equal(bytes(key),read('challenge69/key.json','utf8'));
assert.equal(p.inputs,sha(bytes(inputs)));
assert.equal(p.lab,opening.id);
const known=new Set(train.map(r=>r.facts.line));
assert.equal(known.size,96);
for(const [i,r] of p.rows.entries()){
 const q=inputs[i];assert.equal(r.id,q.id);assert.ok(!known.has(q.facts.line));
 assert.deepEqual(prepare(q,r.input.v,r.input.features),r.input);
 if(q.proof)for(const change of [{text:'different'},{id:'bad'},{published:q.filed},{expires:q.filed}])
  assert.equal(dossier({...q,proof:{...q.proof,...change}}).rows.length,0);
}
for(const [name,scores,k] of [['predictions','results',key],['regression','prior',JSON.parse(read('integrated68/key.json'))]]){
 const data=get(name);
 const summary={predictions:sha(bytes(data)),key:sha(bytes(k)),...grade(data,k)};
 assert.deepEqual(summary,get(scores));
 for(const {input,result} of data.rows){
  assert.deepEqual(decide(input),result);
  assert.ok(result.call!==0||result.earlier===0);
  assert.ok(result.earlier!==1||result.call===1);
 }
 assert.throws(()=>grade(data,k.slice(1)));
 assert.throws(()=>grade(data,[k[0],...k.slice(0,-1)]));
}
const old=get('regression'),priors=JSON.parse(read('integrated68/predictions.json'));
assert.equal(old.inputs,priors.inputs);
assert.deepEqual(old.rows.map(r=>[r.id,r.input.v]),priors.predictions.map(r=>[r.id,r.v]));
const claims=JSON.parse(read('integrated68/key.json'));
const hidden=claims.filter(r=>r.kind==='Undisclosed control');
assert.equal(hidden.length,4);
for(const r of hidden){
 const t=old.rows.find(k=>k.id===r.id);
 const twins=old.rows.filter(a=>JSON.stringify(a.input)===JSON.stringify(t.input));
 assert.equal(twins.length,2);assert.deepEqual(twins[0].result,twins[1].result);
 assert.notEqual(t.result.call,0);
}
const example=p.rows[0].input;
for(let i=0;i<3**10;i++){
 const v=i.toString(3).padStart(10,'0').split('').map(Number);
 const result=decide({...example,mode:1,rows:[[1,3,1]],v});
 assert.equal(result.call,result.earlier);
 assert.equal(result.call===0,v.every(x=>x===0));
}
assert.throws(()=>interpretations([[2,4,1]]));
assert.throws(()=>panel([[1,1,1,1,1]]));
assert.equal(interpretations([[1,2,1],[2,0,1]]).call,2);
assert.equal(interpretations([[1,2,1],[2,1,2]]).call,0);
assert.equal(interpretations([[1,2,1],[2,2,1]]).call,1);
console.log('Verified the classifier, 244 calls, control certificates, missing records, four hidden pairs and 59,049 no-release cases.');
