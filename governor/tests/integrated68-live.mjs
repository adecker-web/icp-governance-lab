// Read-only cross-check on known records. This test can never publish a call.
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {archive} from '../gen51/fixtures.mjs';
import {review} from '../rehearse67/run.mjs';
import {compare} from '../integrated68/review.mjs';
import {board,current,streams} from '../integrated68/study.mjs';
import {channels} from '../integrated68/runner.mjs';
import {actions} from '../integrated68/kernel.mjs';
import {reasons} from '../integrated68/details.mjs';
const original=read('integrated68/feed.txt');
const fixtures=[archive[0],...archive.filter(r=>r.reversed)];
assert.equal(fixtures.length,3);
const rows=fixtures.map(({id,facts})=>({id,facts}));
const [output,lab,feed,score]=await Promise.all([review(rows),current(),streams(),board()]);
assert.equal(output.active,false);
assert.equal(output.impact.permanentExit.length,4);
assert.ok(output.forecast.questions.length===2);
const models=JSON.parse(read('build/51/forward-results.json'));
const drill=await lab.drill(12,8);
const batch=output.output.map((p,i)=>{
 assert.ok(p.advisory&&!p.rehearsal.advance);
 const impact=p.consequences.impact;
 const channel=channels(p,impact??{forecast:{execute:{riskFlag:false}}},feed,drill);
 assert.equal(channel.runtime,2);
 const item=compare(rows[i],models[i],fixtures[i].call,channel);
 assert.equal(actions[item.v[1]],p.technical);
 assert.notEqual(item.call,0);
 if(i)assert.equal(item.call,1);
 const detail=JSON.stringify({item,channel,model:models[i],feed,drill,horizon:output.forecast.questions,
  outlook:output.outlook,exitScenarios:output.impact.permanentExit,source:p.preflight,impact,rehearsal:p.rehearsal});
 assert.ok(Buffer.byteLength(detail)<100000);
 console.log(rows[i].id,actions[item.call],reasons(item.v));
 return item.v;
});
await lab.check(batch);
assert.deepEqual(read('integrated68/feed.txt'),original);
console.log('No publication. Eligible',score.summary.eligible,'timely',score.summary.timely,'coverage healthy',score.healthy,feed.source,feed.runtime);
