import assert from 'node:assert/strict';
import {grade,counts} from './score.mjs';
import {infer,labels} from './reader.mjs';
import {revise,names,combineSecond} from './revision.mjs';
import {gradeSecond} from './grading.mjs';
import {oldStudy} from './repairs.mjs';
import first from '../../benchmarks/v3/exam-titles.json' with {type:'json'};
import key from '../../benchmarks/v3/exam-key.json' with {type:'json'};
import prior from '../../benchmarks/v3/predictions.json' with {type:'json'};
const rows=infer(first);
assert.deepEqual(rows,prior.predictions);
const scored=grade(rows,key);
assert.deepEqual(counts(scored).slice(0,4).map(r=>r.slice(3)),[[737,1,91],[713,9,107],[713,9,107],[750,10,69]]);
const newer=gradeSecond(revise(first),key);
const wrong=scored.filter(r=>r[13]&&r[13]!==r[14]);
assert.deepEqual(wrong.map(r=>labels[r[13]]),['RegisterKnownNeuron',...Array(9).fill('ReviseElectedGuestosVersions')]);
for(const miss of wrong){
 const row=newer.find(v=>v[0]===miss[0]);
 if(row[0]===137001)assert.equal(row[13],0);
 else assert.equal(names[row[13]],'ReviseElectedHostosVersions');
}
assert.deepEqual(combineSecond(1,0,2,0),[1,0]);
assert.deepEqual(combineSecond(1,0,0,1),[1,0]);
assert.deepEqual(oldStudy().totals,[367,385,0,420,0,9]);
console.log('First precommitted results reproduced. Ten failures checked. Old wording repairs scored separately.');
