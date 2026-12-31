// Post-score cost measurement on identical inputs. No key, writes to the
// published journal, trial calls or changes to the frozen study.
import {readFileSync as read, writeFileSync as write, mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {challenge} from './challenge.mjs';
import {infer} from '../gen51/run.mjs';
import {evidence} from '../gen51/gate.mjs';
import {enforce} from '../sgm/model.mjs';
import {actions,join} from './kernel.mjs';
import {hypothetical} from './review.mjs';
import freeze from './freeze.json' with {type:'json'};
import frozen from './predictions.json' with {type:'json'};
const {rows}=challenge(freeze.freeze);
assert.equal(createHash('sha256').update(JSON.stringify(rows)+'\n').digest('hex'),frozen.inputs);
mkdirSync('build/68',{recursive:true});
const start=performance.now();
infer(rows);
const gen2=performance.now()-start;
const tuned=JSON.parse(read('build/51/forward-results.json'));
const t=performance.now();
execFileSync('python3',['integrated68/original.py'],{stdio:'inherit'});
const baseline=performance.now()-t;
const first=JSON.parse(read('build/51/outside.json'));
function rules({facts,signal,conditions={}}){
 const fixed=actions.indexOf(enforce(facts,[0,0,0,0,0,0,1]).call);
 return join(fixed,actions.indexOf(evidence(signal)),conditions.source??0,conditions.runtime??0,conditions.recovery??0);
}
function track(fn){
 const run=()=>rows.map(fn);
 const result=run(),n=100;
 const ts=performance.now();
 for(let i=0;i<n;i++)run();
 return {ms:(performance.now()-ts)/n,result};
}
const r=track(rules);
const a=track((row,i)=>hypothetical(row,tuned[i],first[i]));
const b=track(({facts},i)=>actions.indexOf(enforce(facts,first[i]).call));
assert.deepEqual(a.result.map((p,i)=>({id:rows[i].id,...p})),frozen.predictions);
assert.deepEqual(b.result,a.result.map(p=>p.original));
assert.deepEqual(r.result,a.result.map(p=>p.rules));
const ms=t=>Math.round(t*1000)/1000;
const report={inputs:frozen.inputs,rows:rows.length,platform:process.platform,arch:process.arch,node:process.version,
 warmBatches:100,originalDecoderMs:ms(baseline),originalReviewMs:ms(b.ms),rulesMs:ms(r.ms),
 gen2PipelineMs:ms(gen2),rescoreMs:ms(a.ms)};
write('build/68/profile.json',JSON.stringify(report)+'\n');
console.log(report);
