import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import example from './example.json' with {type:'json'};
import limits from '../rollback/limits.json' with {type:'json'};
import {electionReader} from './election.mjs';
import {verifySources} from './source.mjs';
import {unpackTests} from './kernel.mjs';
const {change,prior,base,target}=example;
assert.equal(base.digest,change.digest);
assert.notEqual(base.revision,change.revision);
assert.notEqual(target.digest,base.digest);
assert.deepEqual(target.caps,change.caps);
assert.equal(target.digest,limits[target.revision].digest);
assert.equal(prior.digest,limits[prior.revision].digest);
assert.equal(base.filed-change.committed,358225);
for(const r of [base,target,change])assert.equal(unpackTests(prior.caps,r.caps).failed,1);
const rows=read('predict/frame.csv','utf8').trim().split('\n').slice(1).map(r=>r.split(','));
for(const b of [base,target]){
 const [,filed,group]=rows.find(r=>Number(r[0])===b.proposal);
 assert.equal(Number(filed),b.filed);assert.equal(group,'2');
}
for(const [id,window] of [[144962,210],[144973,220]]){
 const [,filed,, ,decision,,,old,next]=rows.find(r=>Number(r[0])===id);
 assert.equal(old,prior.revision);assert.equal(next,target.revision);
 assert.equal(decision-filed,window);
}
if(process.argv.includes('--online')){
 console.log('Pinned sources',verifySources([...Object.entries(limits).map(([revision,v])=>({revision,...v})),change,base]));
 const lookup=await electionReader();
 for(const r of [base,target])assert.equal(await lookup(r.proposal,r.filed),r.revision);
}
console.log('November release chain verified. The source commit time is not a warning receipt.');
