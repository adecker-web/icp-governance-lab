import assert from 'node:assert/strict';
import {readFileSync as read,existsSync as exists} from 'node:fs';
import {adviser} from '../forecast63/reviewer.mjs';
import {assess} from '../gen51/reviewer.mjs';
import {validate} from '../forecast63/api.mjs';
import {parseLedger,liveScores,bound,csv} from '../forecast63/ledger.mjs';
import {horizons,probability,unit} from '../forecast63/kernel.mjs';
import {simulate,scopeRisk} from '../forecast63/simulation.mjs';
const get=p=>JSON.parse(read(p+'.json'));
const opening=get('forecast63/opening'),z=await validate(opening);
assert.equal(z.rows.length,2);
assert.equal(z.issued-z.rows[0].issued,24);
assert.equal(csv(z.rows),read('forecast63/opening.csv','utf8'));
assert.ok(liveScores(z.rows).flat().every(s=>s.mean===null));
for(const wire of [z.wire+'1\n',z.wire.replace('145778','145777'),z.wire.replace('320062','320060'),
 z.wire.replace('1798501925','1799000000'),z.wire.slice(0,z.wire.lastIndexOf('\n1,')+1),
 z.wire+z.wire.split('\n').slice(1).join('\n')]){
 assert.throws(()=>parseLedger(wire));
}
await assert.rejects(validate({...opening,wire:opening.wire+'\n'}),/certified journal/);
await assert.rejects(validate(opening,{prefix:z.wire+'1'}),/opening prefix/);
await assert.rejects(validate({...opening,module:opening.proof}));
assert.deepEqual(bound([2,3,4,0,1],[1,4,1,4,0]),[1,4,1,3,1]);
for(const r of z.rows){
 assert.equal(r.probs.reduce((a,b)=>a+b),unit);
 for(const h of horizons.keys())assert.ok(probability(r.probs,h)<=probability(z.rows[0].probs,h));
}
for(const bank of Object.values(get('forecast63/worlds'))){
 assert.deepEqual(simulate(bank.cells,z.rows[1].probs),bank.opening);
 for(const delay of [0,6,12,48,168]){
  const {arms,worlds,arrived,evidenceOnly}=simulate(bank.cells,z.rows[1].probs,delay);
  assert.equal(worlds,131072);assert.ok(arrived<=worlds);
  assert.equal(arms[3].wrong,0);assert.equal(evidenceOnly[1],0);
  assert.ok(arms.every(x=>x.valid<=arms[0].valid&&x.wrong<=arms[0].wrong));
  if(!delay)assert.deepEqual(arms[0],arms[1]);
  if(delay>=72)assert.equal(arms[3].valid,0);
 }
}
assert.throws(()=>simulate([],z.rows[0].probs,-1));
assert.ok(scopeRisk('When the witness says it is false that the order applies.'));
assert.ok(scopeRisk('The existing directive shall be repealed.'));
const session=await adviser({archive:true});
const packets=get('build/51/cases'),outputs=get('gen51/outputs');
assert.equal(packets.length,190);
const totals={};
for(const [i,p] of packets.entries()){
 const a=assess(p,outputs[i]),b=session.assess(p,outputs[i]);
 assert.equal(a.call,b.originalCall);assert.ok(b.advisory);
 assert.ok(a.call===b.call||a.call==='Proceed'&&b.call==='Hold');
 totals[b.call]=(totals[b.call]??0)+1;
 assert.equal(b.forecast.questions[1].deadlines[0].p,.10768);
}
for(const call of ['Proceed','Hold','Defer']){
 const b=session.attach({facts:{line:'It is not the case that this is required.'}},{call});
 assert.equal(b.call,call==='Proceed'?'Hold':call);
}
console.log('Advisory check',totals,'. Original holds and deferrals preserved.');
const file='build/63/test.trace';
if(process.argv.includes('--motoko')||exists(file)){
 const [one,two]=read(file,'utf8').trim().split('\n\n').map(s=>s+'\n');
 const a=parseLedger(one),b=parseLedger(two);
 assert.deepEqual(a.counts,[1,1]);assert.deepEqual(b.counts,[0,0]);
 assert.equal(a.gaps.length,1);
 assert.deepEqual(a.rows.slice(0,2).map(r=>r.outcomes.map(x=>x.value)),[[1,1,1,1],[0,1,1,1]]);
 assert.ok(b.rows[0].outcomes.every(x=>x.value===2));
 assert.ok(liveScores(b.rows).flat().every(x=>x.times.every(t=>!t.n)));
 assert.ok(liveScores(a.rows).flat().every(x=>x.mean>=0&&x.mean<=1));
 assert.throws(()=>parseLedger(one.replace('1798772400','1798768899')),/early settlement/);
 assert.throws(()=>parseLedger(one.replace('1798768800,12','1798768801,12')),/invalid evidence/);
 console.log('Native Motoko trace matches the independent JS replay, including gaps and delayed updates.');
}
