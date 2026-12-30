import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {audit,unpack,closes} from '../simulation/archive.mjs';
import {history as eleven} from '../learning/history.mjs';
import {history} from '../simulation/history.mjs';
import {summarize} from '../simulation/metrics.mjs';
import {startShare,decide,simulate,weights,detection} from '../simulation/model.mjs';
import {verify,digest} from '../simulation/api.mjs';
import {match} from '../simulation/score.mjs';
const s=JSON.parse(read('simulation/reports/opening.json','utf8'));
const open=await audit(s);
assert.equal(open.journal.length,1);
assert.equal(open.rows.length,0);
const {h,items:[start]}=unpack(s).obs;
for(const change of [{at:34},{sourceAt:10},{registry:2},{input:{...start.input,guard:true}},
  {plan:{...start.plan,choice:2}},{parent:[255]},{opened:1},{old:'a'}])
 await assert.rejects(verify({...start,...change}));
const summary=summarize(history);
assert.deepEqual([summary.n,summary.releases,summary.incidents,summary.events,summary.results.length],[58,13,1,2,12]);
assert.deepEqual([summary.results[10].brier,summary.results[11].brier,summary.delta],[0.02926359,0.03073568,0.00147209]);
assert.deepEqual(summary.policies,{n:58,actions:[56,2,0],disagreements:3,sensitive:22});
assert.deepEqual(history.filter(x=>x.simulation.choice).map(x=>x.id),['144962','144973']);
for(const [i,x] of history.entries()){
 assert.deepEqual(x.prob.slice(0,11),eleven[i].prob);
 assert.equal(x.id,eleven[i].id);
 assert.ok(Number(x.origin)<Number(x.id));
 assert.deepEqual(x.simulation,decide(x.input));
 const cases=weights.flatMap(w=>detection.map(d=>simulate(x.input,w,d)));
 assert.deepEqual(x.simulation.trials,cases.map(y=>y.choice));
 for(const y of cases){
   assert.ok(y.allowed[y.choice]);
   assert.equal(y.chance,x.prob[11]);
   for(let g=0;g<3;g++){
     assert.equal(y.mass.slice(g*4,g*4+4).reduce((a,b)=>a+b),1000000);
     assert.equal(y.exposure[g*3+2],0);
     assert.equal(y.delay[g*3],0);
     for(let k=0;k<3;k++)if(y.allowed[k]){
       assert.ok(y.costs[g*3+y.votes[g]]<=y.costs[g*3+k]);
       assert.ok(y.worst[y.choice]<=y.worst[k]);
       assert.ok(y.worst[k]>=y.costs[g*3+k]-y.costs[g*3+y.votes[g]]);
     }
   }
 }
}
const x=history.find(r=>r.id==='144973'),{input,simulation:plan}=x;
assert.deepEqual(plan.initial,[4000,3000,2000]);
assert.deepEqual(plan.paths,[48000,144000,0,0,24000,120000,24000,48000,0,0,336000,336000]);
assert.deepEqual(plan.votes,[0,1,1]);
assert.equal(decide({...input,risks:[8500,9200,9700]}).choice,2);
assert.equal(decide({...input,risks:[10,10,10],target:2001,guard:true}).choice,2);
assert.equal(decide({...input,risks:[10,10,10],guard:true}).chance,400);
for(const patch of [{risks:[1,2]},{risks:[1,2,0]},{start:4000},{target:10001},{guard:1}])
 assert.throws(()=>decide({...input,...patch}));
const t=Number(h.opened)+300;
const pair={old:x.old,next:x.version,bp:x.bp};
assert.throws(()=>startShare(pair,pair));
assert.throws(()=>startShare({...pair,next:'c'.repeat(40)},pair));
const p={...start,id:501,election:500,seq:1,at:t+30,linked:Number(start.at)+10,parent:await digest(start),
 filed:t,deadline:t+70,old:x.old,next:x.version,sourceIndex:1,sourceAt:t+20,readAt:t+4,registry:5,input,plan};
const record={id:p.id,election:p.election,requested:pair,filed:t,deadline:p.deadline,issued:t+10,example:false,receipt:[1],reason:''};
const d={...record,engine:true,early:[2],slow:[3],prior:{pair:{...pair,bp:2000},read:t+4,version:5},combinedReverse:154};
const k={...record,pair,at:t+20,seq:1,kind:1,base:804,prior:804,chance:804};
const raw={learner:{items:[{},k]},ev:{items:[d]},rollback:{items:[{...record,chance:804}]}};
const row={...x,id:'501',filed:t,election:500,prob:x.prob.slice(0,11),times:Array(11).fill(t+23),ready:true,
 decision:t+75,until:0,learnedAt:t+23,incident:'505',y:1,status:'Scored'};
const run=(list=[start,p],inputs=raw,r=row,cut=t+800000)=>match(
 {h:{...h,count:list.length,clock:cut,lastScan:cut},items:list},
 {rows:[r],issues:[],journal:[{},{kind:1,cert:t+23}]},inputs,cut,z=>Number(z.at)+3);
assert.equal((await run()).summary.n,1);
assert.equal((await run([start])).summary.n,0);
assert.equal((await run(undefined,raw,row,t+33)).summary.n,0);
for(const change of [{until:t+33},{decision:t+33},{ready:false,status:'Following'}])
 assert.equal((await run(undefined,raw,{...row,...change})).summary.n,0);
for(const patch of [{sourceIndex:0},{readAt:t},{registry:6},{linked:t+32},{parent:[1]},{at:t+72},
 {input:{...input,guard:true}},{plan:{...plan,choice:2}},{plan:{...plan,worst:[1,2,3]}}])
 await assert.rejects(run([start,{...p,...patch}]));
for(const change of [{example:true},{engine:false},{slow:[]},{combinedReverse:155},{filed:t-1}])
 await assert.rejects(run(undefined,{...raw,ev:{items:[{...d,...change}]}}));
await assert.rejects(run(undefined,{...raw,learner:{items:[{},{...k,kind:2}]}}));
await assert.rejects(run([start,p,{...p,seq:2,linked:t+34,at:t+40,parent:await digest(p)}]));
assert.equal(closes.length,14);
for(const cut of closes)assert.equal((await run(undefined,raw,row,cut)).summary.n,1);
console.log('Verified signed opening, twelve methods, all 522 parameter combinations, exclusion rules, chain and cutoffs.');
