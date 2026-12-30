import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {connect,verify,statement} from '../rapid/api.mjs';
import {test,opinion,transition,project,packet,summarize} from '../rapid/core.mjs';
import {audit} from '../rapid/archive.mjs';
import {inspect,checkSource,commit} from '../rapid/source.mjs';
const a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40);
const fixture=bp=>({old:a,next:b,bp});
assert.equal(transition(fixture(10000),fixture(0)),'Compatible');
assert.equal(transition(fixture(0),{old:b,next:c,bp:1}),'Start mismatch');
assert.equal(transition(fixture(1),{old:b,next:c,bp:0}),'Split changed');
assert.equal(transition(fixture(1),{old:a,next:a,bp:0}),'Identical releases');
assert.equal(transition(fixture(10001),fixture(0)),'Unknown');
assert.ok(!packet(fixture(10000),fixture(1)).includes('Compatible'));
const x={filed:10,seen:20,issued:25,deadline:150,decided:90,initial:1,signal:'Split changed',prior:{read:21,version:1},
  score:{at:40,stance:1,check:5,risk:0,margin:65}};
assert.equal(test(x,true,50,200),'Verified');
assert.equal(test(x,true,50,75),'Pending');
assert.equal(test(x,true,50,50),'No proof');
assert.equal(test(x,true,90,200),'Late proof');
assert.equal(test({...x,deadline:50},true,50,200),'Late proof');
assert.equal(test({...x,decided:40},true,50,200),'Late');
assert.equal(test({...x,initial:4},false,35,200),'Unscored');
assert.equal(test({...x,example:true},true,50,200),'Replay');
assert.equal(opinion(x),'Conflict');
assert.equal(opinion({...x,signal:'Concurrent'}),'Abstain');
assert.equal(opinion({...x,score:{...x.score,margin:19}}),'Abstain');
const econ={supply:100000000000n,reward:{rounds_since_last_distribution:[2n],distributed_e8s_equivalent:200000000n,total_available_e8s_equivalent:400000000n}};
assert.equal(project(econ,50).change,182.5);
assert.equal(project(econ,50,true).change,365);
assert.equal(project(econ,101),null);
const row={rule:'Compatible',model:'Conflict',ruleTiming:'Verified',modelTiming:'Verified',outcome:'Executed'};
const t=summarize([row,{...row,example:true},{...row,outcome:'Rejected'},{...row,modelTiming:'Late proof',outcome:'Failed'}]);
assert.equal(t.model.falseAlarms,1);assert.equal(t.model.resolved,1);assert.equal(t.rule.missed,1);assert.equal(t.disagreements,1);
const opening=JSON.parse(read('rapid/reports/opening.json','utf8'));
await audit(opening);assert.equal(opening.records.length,3);
const archived=opening.records[0],proof={...archived,early:Buffer.from(archived.early,'base64'),slow:Buffer.from(archived.slow,'base64')};
assert.ok(await verify(proof,false));
await assert.rejects(verify({...proof,signal:'Changed'},false));
await assert.rejects(verify({...proof,score:{...proof.score,stance:0}},true));
assert.equal(statement(proof,false),statement({...proof,score:{},decided:33},false));
assert.ok(!inspect('unrelated').match);
if(process.argv.includes('--live')){
 const api=await connect(),h=await api.snapshot(0n);
 assert.equal(Number(h.opened),opening.opened);
 assert.ok(h.scans>0n&&h.registry.read&&h.econ[0]?.supply);
 assert.ok((await checkSource(commit)).match);
 for(const r of opening.records){
    const pair=p=>({...p,bp:BigInt(p.bp)});
    assert.equal(await api.simulate(pair(r.prior.pair),pair(r.requested)),r.signal);
    const live=h.items.find(x=>String(x.id)===r.id);
    if(live){assert.equal(await verify(live,true),r.observations.modelProof);assert.equal(await verify(live,false),r.observations.ruleProof)}
 }
}
console.log('Phase 7 transition, cutoffs, issue times, economic scenarios, tampering and six historical proofs passed');
