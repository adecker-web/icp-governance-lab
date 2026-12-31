import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {flat,wordScores,evaluate} from './study.mjs';
import {loadReader} from './inference.mjs';
import {checkTerms,vocab,slot,witness} from './source.mjs';
import {decodeAll,transcript,replay} from '../repair60/evidence.mjs';
const src='compose61/',out='build/61/';
const get=p=>JSON.parse(read(p+'.json'));
const current=p=>get((exists(out+p+'.json')?out:src)+p);
const sha=b=>createHash('sha256').update(b).digest('hex');
const prior=get('repair60/language'),lang=get(src+'language'),manifest=get(src+'manifest');
const pred=current('predictions'),{arms}=pred;
const bytes=Buffer.from(get(src+'receipt').checkpoint,'base64'),{infer,table}=loadReader(bytes);
for(const p of ['language','lessons'])assert.equal(sha(read(src+p+'.json')),manifest[p]);
assert.equal(sha(read('repair60/plan.json')),manifest.policy);
assert.equal(sha(bytes),manifest.model);
assert.equal(sha(table),manifest.table);
assert.equal(pred.model,manifest.model);
for(const [s,b] of Object.entries(current('sample')))assert.equal(infer(Buffer.from(b,'base64')),arms.native[s]);
const summary={practice:{},flat:{},words:{},programs:{}};
const old=get('repair60/summary').sets;
for(const k of ['contrast','distant']){
 const z=flat(prior[k],arms);
 assert.deepEqual(z.scores.previous,old[k].scores.native);
 summary.practice[k]=z;
 console.log('Practice',k,z.changes);
}
assert.equal(summary.practice.distant.changes.falseGrants,122);
assert.equal(summary.practice.distant.changes.misses,166);
summary.flat=flat(lang.held,arms);
for(const [k,s] of Object.entries(summary.flat.scores)){
 const a=s.all;
 console.log('New language',k,s.phrases,a.right,a.exact,a.wrongGrant,a.missedGrant,a.missed,a.lostDuty);
}
for(const key of ['practice','held']){
 const groups=lang[key];
 summary.words[key]=wordScores(groups,arms);
 console.log(key,'words',summary.words[key].native.right);
 const z=summary.programs[key]=evaluate(groups,arms,table);
 for(const [k,s] of Object.entries(z.scores)){
  const a=s.all;
  console.log(key,k,a.right,a.exact,a.wrongGrant,a.missedGrant,s.pairs,s.traces,s.orderRight,s.order);
 }
}
const checked=checkTerms(lang.held),truth=vocab(lang.held);
assert.deepEqual(checked.map,truth);
const roots=decodeAll(get('repair60/plan'));
const costs=[0,0,0],max=[0,0,0];
for(const {s,slot:t,steps} of checked.terms){
 costs[t]+=steps.length;max[t]=Math.max(max[t],steps.length);
 assert.equal(t,slot(truth[s]));
 assert.equal(steps.filter(r=>((witness[truth[s]]>>(r>>1))&1)!==(r&1)).length,2);
}
// Deliberately exceed the source assumption for the first negative link.
const s=lang.held[5][0],log=transcript(roots.link,witness[truth[s]],[0,1,2]);
assert.equal(replay(roots.link,log.steps).value,1);
const broken={...checked.map,[s]:4};
const beyond=evaluate(lang.held,{native:broken},table,['native']).scores.native.all;
summary.evidence={cost:checked.cost,costs,max,count:checked.terms.length,
 flat:flat(lang.held,{...arms,native:checked.map}).scores.native.all,
 third:{s,steps:log.steps,beyond}};
const result=JSON.stringify(summary)+'\n';
if(exists(src+'summary.json'))assert.equal(read(src+'summary.json','utf8'),result);
write(out+'summary.json',result);
console.log('Verified study',sha(result));
