import assert from 'node:assert/strict';
import {inputs,average,blend,run,train,errors,reportFor} from '../ensemble120/model.mjs';
import {outcomes} from '../ensemble120/score.mjs';
import {readyAt} from '../prediction118/outcomes.mjs';
import {horizons} from '../prediction118/model.mjs';
import {replay} from '../ensemble120/api.mjs';
import book from '../ensemble120/results.json' with {type:'json'};
import prior from '../adaptive119/results.json' with {type:'json'};
import original from '../prediction118/results.json' with {type:'json'};
import holders from '../behavior117/history.json' with {type:'json'};
import providers from '../prediction118/providers.json' with {type:'json'};
const rows=inputs(holders,providers);
assert.equal((await replay()).split('\n').length,578);
assert.deepEqual(train(rows).results,book);
assert.deepEqual(reportFor(book).paired,[[10,0,8],[9,0,9],[10,1,7],[8,0,10],[11,0,7],[15,0,3],[11,3,4]]);
const v=[0,10,20,30,40],a=[0,7,0,2,0,...v],b=[0,7,0,1,5,5,5,5,5,5];
assert.equal(average([0,0,0,0,1],[1,1,1,1,4]),1);
assert.deepEqual(blend(v,[]).points,[16,16,16,16,16]);
assert.deepEqual(blend(v,[a]).points,[32,28,24,20,16]);
assert.deepEqual(blend(v,[b]).points,[20,20,20,20,20]);
assert.deepEqual(blend(v,Array(12).fill(a)).points,[208,160,112,64,16]);
assert.throws(()=>blend(v,Array(13).fill(a)));
assert.throws(()=>blend(v,[[0,7,0,0,0,...v]]));
assert.throws(()=>average([1,1,2,3,4],[1,1,0,1,1]));
assert.throws(()=>average([Number.MAX_SAFE_INTEGER,1,2,3,4],v.map(()=>1)));
assert.throws(()=>errors(book.forecasts[0],-1));
assert.throws(()=>errors(book.forecasts[0],2**53));
let n=0,removed=0;
for(const [q,f] of book.forecasts.entries()){
 const [k,h]=f,series=rows.map(r=>r[k]);
 assert.equal(f[11],original.forecasts[q][5]);
 assert.equal(f[12],prior.forecasts[q][6]);
 const test=book.tests.filter(r=>r[0]===k&&r[1]===h);
 for(const r of [...test,f]){
  const i=r===f?353:r[2],p=run(series.slice(0,i+1),k,h,i);
  assert.deepEqual(p.forecast.slice(4),r.slice(4));
  const levels=p.details.map(d=>d[1]);
  assert(p.evidence.every((e,j)=>e[1]+2<=i&&e[1]-e[0]===h&&(!j||e[1]<=p.evidence[j-1][0])));
  for(let z=-1;z<p.evidence.length;z++){
   const {points,total,value}=blend(levels,p.evidence.filter((_,j)=>z!==j));
   assert.equal(points.reduce((a,b)=>a+b),total);
   assert(points.every(a=>a>=16&&a*5<total*2));
   assert(value>=Math.min(...levels)&&value<=Math.max(...levels));
   if(z>=0)removed++;
  }
  if(r!==f)n++;
 }
}
const other=train(rows.map((r,i)=>i<=269?r:r.map(v=>v+111111))).results;
for(const [j,t] of book.tests.entries())if(t[2]<=269)assert.deepEqual(other.tests[j].slice(4),t.slice(4));
for(const h of horizons){
 const until=readyAt(h),client={meta:{seen:until-1},errors:async(i,y)=>errors(book.forecasts[i],y)};
 let reads=0;
 const get=values=>async()=>{reads++;return values};
 const result=()=>outcomes(h,client,get(rows.at(-1).slice(0,4)),get(rows.at(-1).slice(4)));
 assert.equal((await result()).state,'pending');assert.equal(reads,0);
 client.meta.seen=until;
 const full=await result();
 assert.equal(reads,2);assert.equal(full.state,'complete');assert.equal(full.rows.length,6);
 for(const [i,y,...r] of full.rows){
  assert.equal(r[5],0);
  assert.equal(r[1],Math.abs(y-original.forecasts[i][5]));
  assert.equal(r[2],Math.abs(y-prior.forecasts[i][6]));
  assert.equal(r.length,11);
 }
 const bad=async()=>{throw Error('source unavailable')};
 const partial=await outcomes(h,client,bad,get([64,399670624]));
 assert.equal(partial.state,'partial');assert.equal(partial.rows.length,2);
 assert.equal((await outcomes(h,client,bad,bad)).state,'unavailable');
 client.errors=async()=>[];await assert.rejects(result);
}
console.log(n,'truncated histories,',removed,'single omissions, weights, scoring and timing passed');
