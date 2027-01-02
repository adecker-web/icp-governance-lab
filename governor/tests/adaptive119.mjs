import assert from 'node:assert/strict';
import {choose,eligible,run,train,inputs,errors,reportFor,candidates} from '../adaptive119/model.mjs';
import {outcomes} from '../adaptive119/score.mjs';
import {readyAt} from '../prediction118/outcomes.mjs';
import {horizons} from '../prediction118/model.mjs';
import previous from '../prediction118/results.json' with {type:'json'};
import book from '../adaptive119/results.json' with {type:'json'};
import history from '../behavior117/history.json' with {type:'json'};
import providers from '../prediction118/providers.json' with {type:'json'};
const rows=inputs(history,providers);
assert.deepEqual(train(rows).results,book);
const overview=reportFor(book);
assert.deepEqual(overview.tests,[81,91,80,209]);assert.deepEqual(overview.paired[4],[8,1,9]);
assert.equal(overview.both,4);assert.equal(overview.different,14);
const match=(a,b,state=0)=>({levels:[a,b,b,b,b],state,actual:0});
const boundary=Array(4).fill(match(100,95));
assert.equal(choose(boundary,0).winner,1);
assert.equal(choose(boundary.slice(1),0).winner,0);
assert.equal(choose([...boundary.slice(1),match(100,96)],0).winner,0);
assert.equal(choose([match(100,0),...Array(3).fill(match(100,100))],0).winner,0);
assert.equal(choose(Array(4).fill(match(0,0)),0).winner,0);
assert.throws(()=>choose([],4));assert.throws(()=>choose([match(10,-1)],0));
assert.throws(()=>choose(Array(13).fill(match(1,2)),0));
assert.throws(()=>errors(book.forecasts[0],-1));
const x=Array.from({length:354},(_,i)=>10000+i);
assert.equal(candidates(x,353,7).condition,1);
assert.equal(candidates([...x].reverse(),353,7).condition,2);
assert.equal(candidates(x.map(()=>45),353,14).condition,0);
assert.equal(candidates(x.map((_,i)=>i%2),353,28).condition,3);
const tape=Array.from({length:50},(_,i)=>({i:i+100}));
for(const h of horizons){
 const e=eligible(tape,x,151,h);
 assert.equal(e.pool[0].i,149-h);
 assert(e.done.every(p=>p.i+h+2<=151));
 for(const [j,r] of e.pool.entries())if(j)assert(r.i+h<=e.pool[j-1].i);
}
let replays=0,checks=0;
for(let idx=0;idx<18;idx++){
 const f=book.forecasts[idx],[k,h]=f,series=rows.map(r=>r[k]);
 assert.equal(f[13],previous.forecasts[idx][5]);
 const {history:past}=run(series,k,h);
 for(const t of past){
  const limited=series.slice(0,t.i+1),v=candidates(limited,t.i,h);
  assert.deepEqual(v.levels,t.levels);
  const {pool}=eligible(past.slice(0,(t.i-87)/7),limited,t.i,h);
  const result=choose(pool,v.condition);
  for(const [z,flag] of result.allowed.entries())if(z&&flag){
   for(let j=0;j<pool.length;j++){
    const filtered=pool.filter((_,n)=>n!==j),loss=choose(filtered,v.condition).loss;
    assert(loss[z]<loss[0]);checks++;
   }
  }
 }
 for(const row of book.tests.filter(r=>r[0]===k&&r[1]===h)){
  const t=row[2],p=run(series.slice(0,t+1),k,h,t);
  assert.deepEqual(p.forecast.slice(4,16),row.slice(4));
  assert(p.evidence.every(r=>r[1]+2<=t));replays++;
 }
}
const changed=train(rows.map((r,i)=>i<=269?r:r.map(v=>v+111111))).results;
for(const [j,t] of book.tests.entries())if(t[2]<=269)assert.deepEqual(changed.tests[j].slice(4),t.slice(4));
for(const h of horizons){
 const until=readyAt(h),client={meta:{seen:until-1},errors:async(i,y)=>errors(book.forecasts[i],y)};
 let reads=0;
 const get=values=>async()=>{reads++;return values};
 const result=()=>outcomes(h,client,get(rows.at(-1).slice(0,4)),get(rows.at(-1).slice(4)));
 assert.equal((await result()).state,'pending');assert.equal(reads,0);
 client.meta.seen=until;
 const full=await result();
 assert.equal(full.state,'complete');assert.equal(full.rows.length,6);assert(full.rows.every(r=>r[3]===0));
 const partial=await outcomes(h,client,async()=>{throw Error()},get([64,399670624]));
 assert.equal(partial.state,'partial');assert.equal(partial.rows.length,2);
 client.errors=async()=>[];await assert.rejects(result);
}
console.log(replays,'truncated historical comparisons,',checks,'omission checks, timing, ties and outcome checks passed');
