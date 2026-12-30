import {strict as assert} from 'node:assert';
import {collect,evaluate} from '../sgm2/score.mjs';
import {connect} from '../sgm2/api.mjs';
import {original,transfer} from '../sgm2/benchmark.mjs';
const api=await connect();
assert.match(await api.identity(),/Model v2/);
const d=await collect(),r=await evaluate(d);
assert.deepEqual(r.startup.map(x=>x.call),['Proceed','Hold','Defer']);
assert.ok(r.scans>0&&r.issues.length===0);
for(const x of [original[0],original[1],original[3],...transfer.filter(t=>t.b.raw!==t.b.call).slice(0,2)]){
 assert.deepEqual(await api.assess(x.input,x.b.output),[x.b.call]);
}
assert.deepEqual(await api.assess(original[0].input,[0,0,0]),[]);
console.log('Verified v2, three startup cases and safeguards.',r.scans,'source scans',r.rows.length,'replays');
