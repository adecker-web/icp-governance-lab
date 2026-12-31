// Feed the same certified rollout inputs to Gen 2, without live labels or prior advice.
// Replays run after capture. They can never count as prospective NNS decisions.
import {collect,evaluate} from '../sgm/score.mjs';
import {infer} from './run.mjs';
import {writeFileSync as write,appendFileSync as append} from 'node:fs';
import assert from 'node:assert/strict';
const dir='build/51/';
const study=await evaluate(await collect());
const eligible=study.rows.filter(r=>r.eligible&&r.input&&r.cert&&!r.example);
const inputs=eligible.map(r=>({facts:r.input}));
const results=[];
for(let i=0;i<inputs.length;i+=128)results.push(...infer(inputs.slice(i,i+128)));
assert.equal(results.length,eligible.length);
const rows=eligible.map((r,i)=>{
 const candidate=results[i];
 return {id:r.id,receipt:r.cert,original:r.call,candidate:candidate.technical,
    withRequiredEvidence:candidate.call,missingAttachment:true};
});
const report={asOf:study.cut,observed:study.rows.length,matched:rows.length,
 issues:study.issues,excludedSamples:study.samples.length,rows};
write(dir+'shadow.json',JSON.stringify(report)+'\n');
console.log('Read-only shadow comparison',JSON.stringify(report));
if(process.env.GITHUB_STEP_SUMMARY){
 const body=['## Phase 51 advisory comparison','',new Date(report.asOf*1000).toISOString()+
  ' · '+report.matched+' paired records · '+report.excludedSamples+' startup examples excluded.',
  '', 'Replayed after capture. The final recommendation defers or holds without independently verified attachments.','',
  '| NNS ID | Original | Gen 2 technical | With evidence requirement |','|---|---|---|---|',
  ...rows.map(r=>'| '+[Number(r.id),r.original,r.candidate,r.withRequiredEvidence].join(' | ')+' |'),
  '',report.issues.length+' coverage notices. See the run log.',''];
 append(process.env.GITHUB_STEP_SUMMARY,body.join('\n'));
}
