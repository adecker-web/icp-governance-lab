import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {checkPeriod} from '../outlook64/audit.mjs';
import {verify} from '../outlook64/api.mjs';
import {initial,append,parseLedger,due,end} from '../outlook64/ledger.mjs';
import {update} from '../outlook64/publish.mjs';
import {issue,flat,DAY,WEEK,unit,exitScenario,valid} from '../outlook64/kernel.mjs';
import {scores,scenarios,ledgerCSV} from '../outlook64/export.mjs';
import {advisory} from '../outlook64/run.mjs';
import context from '../outlook64/context.json' with {type:'json'};
import coverage from '../outlook64/coverage.json' with {type:'json'};
import spec from '../outlook64/model.json' with {type:'json'};
import opening from '../outlook64/opening.json' with {type:'json'};
import replay from '../outlook64/replay.json' with {type:'json'};

const base=await initial(),rows=await parseLedger(base),start=spec.dates[0][0];
const first=rows[0],point=first.result.forecast[0];
assert.deepEqual(point,[278678,45541,4972,47583,12269,167660,155391]);
assert.deepEqual(point,first.result.forecast[2]);
assert.deepEqual(replay.summary.events,[2,1]);
assert.deepEqual(replay.summary.coverage,[null,null,5,6,11,12,12]);
assert.equal(ledgerCSV(rows),read('outlook64/opening.csv','utf8'));
assert.equal(scores(rows).n,0);
assert.ok(scores(rows).errors.flat().every(v=>v===null));
assert.equal(advisory(rows,first.issued-1).active,false);
assert.equal(advisory(rows,first.issued).status,'Upcoming');
assert.equal(advisory(rows,start).status,'In progress');
assert.equal(advisory(rows,start+WEEK).targets,undefined);
for(const input of [[],null,[...spec.opening,1],spec.opening.with(2,0),spec.opening.with(1,2),spec.opening.with(2,Infinity),
 spec.opening.with(6,-1),spec.opening.with(11,5001),spec.opening.with(0,.5)])assert.ok(!valid(input));
for(const i of [-1,.5,13])assert.throws(()=>issue(i,spec.opening));
const altered=structuredClone(base);
altered.records[0].result.forecast[0][1]++;
await assert.rejects(parseLedger(altered),/opening changed/);
await assert.rejects(parseLedger(base,{records:[...base.records,first]}),/entries changed/);
for(const bad of [{id:'aaaaa-aa'},{wire:opening.wire+'\n'},{module:opening.proof},{proof:opening.module}])
 await assert.rejects(verify({...opening,...bad}));
await assert.rejects(verify(opening,{first:false,wire:'another model'}),/changed opening/);
assert.deepEqual(checkPeriod({...context,coverage},start-10*DAY,true),spec.opening);

// A synthetic source package exercises both event types. No fixture is published.
function fixture(t){
 const days=context.days.map((d,i)=>[t+i*DAY,...d.slice(1)]);
 const versions=['a'.repeat(40),'b'.repeat(40)];
 const events=[
  [2,t-2,t-1,0,3,...versions,7000],
  [3,t,t+1,1,3,...versions,1000],
  [4,t+1,t+2,0,3,...versions,3000]
 ];
 const summary={...context.summary,start:t,values:[1,1,...spec.opening.slice(2,6),0,0,0,2,0,0],failed:[3],rollback:[[2,4]]};
 return {days,events,summary,coverage:{anchor:'index',oldest:t-WEEK-1,first:1,count:5,last:5,latest:t+WEEK}};
}
for(const damage of [
 d=>d.days.pop(),d=>d.days[2][0]++,d=>d.days[6][1]='NaN',d=>d.days[7][4]='1',
 d=>d.days[2][3]='1',d=>d.summary.mintE8s='0',d=>d.summary.values[5]++,d=>d.coverage.latest--,
 d=>d.coverage.first++,d=>d.coverage.oldest++,d=>d.events[1][0]--,d=>d.events[1][3]=0,
 d=>d.events[2][2]=start+WEEK,d=>d.events[2][5]='c'.repeat(40),d=>d.events[2][7]=7000,
 d=>d.summary.failed=[],d=>d.summary.rollback=[]
]){
 const bad=fixture(start);damage(bad);assert.throws(()=>checkPeriod(bad,start));
}
const upcoming=spec.dates[1][0],cut=upcoming-3*DAY;
assert.equal(due(rows,cut-1).length,0);
assert.deepEqual(due(rows,cut),[{kind:'forecast',index:1,from:cut-WEEK}]);
assert.deepEqual(due(rows,upcoming),[{kind:'outcome',index:0,from:start}]);
const period=fixture(cut-WEEK),x=checkPeriod(period,cut-WEEK);
const future={index:1,kind:'forecast',issued:cut,period,result:issue(1,x)};
assert.throws(()=>append(rows,{...future,issued:cut-1},cut-1),/outside issuance/);
assert.throws(()=>append(rows,{...future,issued:upcoming},upcoming),/outside issuance/);
assert.throws(()=>append(rows,{...future,result:first.result},cut),/projection mismatch/);
const actual={index:0,kind:'outcome',period:fixture(start)};
assert.throws(()=>append(rows,actual,upcoming-1),/premature/);
const fail=async()=>{throw Error('no data')};
const delayed=await update(base,cut,fail,fail);
assert.deepEqual(delayed.data,base);
assert.equal(delayed.pending.length,1);
// An old valid certificate cannot authorize the next issue.
const reused=await update(base,cut,async()=>period,async()=>({receipt:opening,projected:future.result,seen:cut}));
assert.deepEqual(reused.data,base);
assert.equal(reused.pending.length,1);
append(rows,future,cut);
assert.throws(()=>append(rows,future,cut),/duplicate/);
append(rows,actual,upcoming);
assert.throws(()=>append(rows,actual,upcoming),/duplicate/);
assert.equal(scores(rows).n,1);
assert.deepEqual(scores(rows).events,[1,1]);
assert.equal(scores(rows).errors[0][1],(1-point[1]/unit)**2);
assert.deepEqual(rows[0].result,first.result);
for(let i=2;i<13;i++){
 const t=spec.dates[i][0]-3*DAY,p=fixture(t-WEEK);
 append(rows,{kind:'forecast',index:i,issued:t,period:p,result:issue(i,p.summary.values)},t);
}
for(const task of due(rows,end))append(rows,{kind:'outcome',index:task.index,period:fixture(task.from)},end);
assert.equal(scores(rows).n,13);
assert.equal(due(rows,end).length,0);
assert.equal(ledgerCSV(rows).trim().split('\n').length,1+13*7);
assert.equal(advisory(rows,end).active,false);
console.log('All 13 windows, missing and late data, independent aggregation, partial scores and immutable records passed.');

assert.equal(scenarios(point).trim().split('\n').length,85);
assert.equal(exitScenario(point).required,9269);
assert.equal(exitScenario(point,0,20000).required,null);
for(const r of [point,...spec.rows.map(r=>r.slice(14)),[0,0,1,1,0,0]]){
 for(const cost of [0,5000,20000])for(const delta of [-10000,-5000,0,5000,10000,50000]){
  const run=b=>exitScenario(r,b,cost,delta);
  const {required}=run(0);
  if(required===null)assert.ok(run(10000).net>0);
  else{
   assert.ok(run(required).net<=0);
   if(required>0)assert.ok(run(required-1).net>0);
  }
 }
}
for(const v of [-1,10001,1.5,Infinity])assert.throws(()=>exitScenario(point,v));
if(process.argv.includes('--motoko')){
 const trace=read('build/64/test.trace','utf8').trim().split('\n');
 assert.equal(trace.length,spec.dates.length);
 for(const i of spec.dates.keys()){
  const result=issue(i,i?spec.rows[i*2].slice(2,14):spec.opening);
  assert.equal(flat(result).length,56);
  assert.equal(trace[i],flat(result).join(','));
 }
 console.log('13 Motoko projections match the independent JS model across 728 integers.');
}
console.log('All 720 staking sensitivity boundary checks passed.');
