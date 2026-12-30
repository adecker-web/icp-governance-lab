import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {countWins,cohortReport,runCohort} from '../growth/cohorts.mjs';
import expected from '../growth/cohorts.json' with {type:'json'};
import {plans,target} from '../growth/replay.mjs';
assert.equal(countWins(8,0),0);
assert.equal(countWins(8,1),8);
assert.equal(countWins(7,.5,()=>.9),7);
assert.equal(countWins(7,.5,()=>.4),3);
assert.throws(()=>countWins(-1,.4));
assert.throws(()=>cohortReport(0));
const sample=runCohort(plans[287],target,0);
assert.deepEqual(sample,runCohort(plans[287],target,0));
assert.ok(sample.atCut%2===0&&sample.minAfter%2===0&&sample.minAfter<=sample.yearOne);
const result=cohortReport();
assert.deepEqual(result,expected);
for(const v of result.variants){
 assert.ok(v.throughProof>=v.throughYearOne&&v.throughYearOne>=v.throughYear20&&v.throughYear20>=v.allTests);
 for(const k of ['atCut','lowAfter','costUsd','yearOneNet','year20Supply','formerPpm']){
  const [a,b,c]=v[k];assert.ok(a<=b&&b<=c);
 }
}
mkdirSync('build/27',{recursive:true});
writeFileSync('build/27/cohorts.json',JSON.stringify(result,null,2)+'\n');
console.log('Reproduced all 3,000 exploratory whole-organization trials for 288 months each.');
