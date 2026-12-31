import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {loadPredictor} from './inference.mjs';
import {terms,short,long,force,methods} from './study.mjs';
import {doubleError} from './check.mjs';
const src='predict62/',out='build/62/';
const get=p=>JSON.parse(read(p+'.json'));
const current=p=>get((exists(out+p+'.json')?out:src)+p);
const sha=b=>createHash('sha256').update(b).digest('hex');
const model=p=>Buffer.from(get(p+'/receipt').checkpoint,'base64');
const old=model('compose61'),now=model('predict62'),manifest=get(src+'manifest');
assert.equal(sha(now),manifest.model);assert.equal(sha(old),manifest.base);
assert.equal(sha(read(src+'language.json')),manifest.language);
assert.equal(sha(read('repair60/plan.json')),manifest.policy);
const {table,predict}=loadPredictor(old,now);
const pred=current('predictions'),{arms}=pred;
assert.equal(pred.model,manifest.model);
for(const [s,v] of Object.entries(current('sample'))){
 const r=predict(Buffer.from(v,'base64'));
 assert.deepEqual(r.probe,pred.probes[s]);
 for(const k of methods)assert.equal(r[k],arms[k][s]);
}
const result={};
for(const name of ['retest','fresh']){
 const groups=get((name==='retest'?'compose61/':src)+'language').held;
 const bank=result[name]={words:terms(groups,pred,table),flat:short(groups,arms),
  programs:long(name,groups,arms,table),reversal:force(groups,arms,table)};
 if(name==='retest'){
  const prev=get('compose61/summary');
  assert.deepEqual(bank.flat.scores.previous,prev.flat.scores.native);
  assert.deepEqual(bank.programs.scores.previous.all,prev.programs.held.scores.native.all);
  assert.deepEqual(bank.programs.incidents.map(q=>[q.program,q.w]),[[471,0],[917,2]]);
 }
 for(const k of methods){
  const a=bank.flat.scores[k].all,z=bank.programs.scores[k],b=z.all;
  console.log(name,k,bank.words.scores[k].right,'flat',a.right,a.wrongGrant,a.missedGrant,
   'programs',b.right,b.wrongGrant,b.missedGrant,'traces',z.traces,'delayed',z.delayed,
   'forced',bank.reversal[k].delayed.length);
 }
 console.log(name,'changes',bank.words.changed,'errors',bank.words.scores.native.errors);
 console.log(bank.programs.changes,bank.programs.incidents,bank.programs.evidence);
}
result.beyond=doubleError(table);
assert.equal(result.beyond.allow,true);
assert.equal(result.beyond.intended,false);
const raw=JSON.stringify(result)+'\n';
if(exists(src+'summary.json'))assert.equal(read(src+'summary.json','utf8'),raw);
write(out+'summary.json',raw);
console.log('Verified scores',sha(raw));
