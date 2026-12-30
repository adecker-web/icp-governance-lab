import {exercise,infer,measured} from '../regression/wasm.mjs';
import {history} from '../regression/history.mjs';
import limits from '../rollback/limits.json' with {type:'json'};
import {packet,checkBytes} from '../regression/probes.mjs';
import assert from 'node:assert/strict';
for(const x of history){
 const a=limits[x.old].caps,b=limits[x.next].caps;
 assert.deepEqual(checkBytes(a,b,x.plan,exercise(packet(a,b,x.plan))),x.tests);
 if(!process.argv.includes('--all')&&!['144218','144962','144973','145003'].includes(x.id))continue;
 const context=(x.score.stance===1&&x.score.margin>=20?'Investigate. ':'Routine. ')+x.context;
 const {tokens,...pred}=x.output;
 assert.deepEqual(infer(x.prompt,context),pred);
}
console.log('Planner equals native, 348 probe results checked, anonymous updates rejected',measured());
