// Reconstruct all variants. Only the frozen acquisition model is used for triage.
import assert from 'node:assert/strict';
import {mkdirSync,existsSync,readFileSync as read,writeFileSync as write} from 'node:fs';
import {decode,matrix,lookup} from './learn.mjs';
import {table,assess,trainRuns,cost,analyze} from './measure.mjs';
const src='active55/',out='build/55/';
const get=k=>JSON.parse(read(src+k+'.json'));
const seed=read(src+'SEED','utf8').trim();
assert.equal(seed,'c4a6c0eebcb9b9af2dc92f6d8af1d53d69eeed00');
const bank=get('pool'),inputs=get('pool-votes').calls,pool=matrix(inputs);
const runs=trainRuns(pool,bank,seed);
const {model,records}=runs.active,keys=table(bank);
assert.deepEqual(pool.phrases,keys.map(x=>x.s));
assert.deepEqual({seed,records},get('training'));
const certified=decode(Buffer.from(get('receipt').checkpoint,'base64'));
assert.deepEqual(model,certified);
runs.active.model=certified;
const picked=records.map(r=>keys[r.i]);
const training={cost:cost(records,keys),initialMistakes:records.filter(r=>r.m!==r.result).length,
 selected:assess(picked,r=>lookup(certified,pool,r.s,inputs[r.s]).m),
 randomCosts:runs.controls.map(r=>r.model.costs.reduce((a,b)=>a+b)),fullCost:runs.full.model.costs.reduce((a,b)=>a+b)};
const votes=get('held-votes').calls;
const sets=['related','distant'];
assert.deepEqual(Object.keys(votes).sort(),sets.flatMap(s=>table(get(s)).map(x=>x.s)).sort());
const results={seed,training};
for(const [k,split] of sets.entries()){
 const r=results[split]=analyze(pool,runs,get(split),votes,seed,k);
 assert.deepEqual(runs.active.model,model);
 console.log(split,'targets',r.targets,'random mean',r.means,'range',r.randomRange,'wins',r.wins,'ties',r.ties);
 console.table([r.paired,...r.curve,r.full,r.evidence.mixed,r.evidence.guarded]);
 console.log('Evidence',r.evidence.cost,'errors found',r.evidence.errors,'random',r.evidence.randomErrors,r.evidence.randomQueries);
}
console.log('Training',training.cost,training.initialMistakes,training.selected);
mkdirSync(out,{recursive:true});
const body=JSON.stringify(results)+'\n';
if(existsSync(src+'summary.json'))assert.equal(read(src+'summary.json','utf8'),body);
write(out+'summary.json',body);
