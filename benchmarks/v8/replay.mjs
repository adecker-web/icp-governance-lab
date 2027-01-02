// Rebuild every score, assignment, decision, forecast and digest from the saved inputs.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
import {run,sources} from '../../governor/risk127/run.mjs';
import {score} from '../../governor/risk127/score.mjs';
import {pairs,rank} from '../../governor/risk127/rank.mjs';
import {normal} from '../../governor/risk127/inputs.mjs';
import {serial} from '../../governor/risk127/model.mjs';
import {decide,program,boards,control,limits,motion} from '../../governor/risk127/gate.mjs';
import {scores,evaluateCases} from '../../governor/watch125/caution.mjs';
const file=p=>read(new URL('../../governor/'+p,import.meta.url));
const json=p=>JSON.parse(file(p+'.json'));
const hash=b=>createHash('sha256').update(b).digest('hex');
const pin=json('risk127/manifest'),lock=json('risk127/lock');
assert.equal(pin.seal,hash(file('risk127/lock.json')));
for(const [p,h] of Object.entries(lock.files))assert.equal(hash(file(p)),h,p);
const {inputs,predictions,interfaces,timeline,observations,motions,timers,partial}=sources;
const {grids,results}=run();
assert.deepEqual(score(),predictions);
for(const [k,v] of Object.entries({sources,grids,results}))assert.equal(hash(JSON.stringify(v)),lock.inputs[k]);
assert.deepEqual(results,json('risk127/results'));
assert.equal(hash(serial(pin.seal,results)),pin.checkpoint);
assert.deepEqual(results.summary,[[33,0,0,33,9,7],[33,26,4,3,13,3],[33,21,12,0,14,2],[33,21,12,0,14,2],
 [32,0,0,32,10,6],[32,24,7,1,12,4],[32,18,14,0,9,7],[32,17,15,0,10,6],
 [31,10,804560324,717541042],[548,136],[0,39,97,211,240],[0,70,66,242,240],[86,33,1,19,9,10,8,10,3,7,9,12,5,2]]);
assert.deepEqual(json('risk127/records').counts,{retained:120,other:268,template:1});
const fit=inputs.filter(p=>p.split==='fit'),test=inputs.filter(p=>p.split==='test');
const seen=new Map(observations);
assert.equal(seen.size,125);
assert.equal(observations.filter(t=>t[1]===1).length,82);
assert.equal(inputs.filter(p=>p.split==='overlap').length,1);
assert.equal(new Set(fit.map(x=>normal(x.note))).size,80);
assert.equal(new Set(test.map(x=>normal(x.note))).size,33);
assert.equal(new Set(fit.map(x=>x.rev)).size,45);
for(const p of [...test,...motions])assert.equal(seen.get(p.id),1);
for(const p of test)for(const t of fit){
 assert(p.id>=143000&&t.id<143000);
 assert(p.rev!==t.rev&&p.wasm!==t.wasm&&normal(p.note)!==normal(t.note));
}
for(const [i,p] of inputs.entries()){
 const d=interfaces[i];
 assert.equal(program(p,d,p.wasm),d.delta?1:0);
 assert.equal(program(p,d,p.oldWasm),-1);
 assert.equal(program(p,{...d,after:null},p.wasm),0);
 assert.equal(program(p,{...d,id:p.id+1},p.wasm),-1);
 assert.equal(program({...p,declared:false},d,p.wasm),-1);
 if(i)assert(inputs[i-1].id<p.id);
}
assert.equal(interfaces.filter(t=>t.delta).length,118);
assert.deepEqual(sources.exportsCheck.map(r=>[r.id,r.confirmed]),[[139001,['get_node_provider_rewards_calculation']],[145269,['update_node_operator_config_directly']]]);
for(const e of sources.exportsCheck)assert.deepEqual(e.confirmed,interfaces.find(t=>t.id===e.id).delta.removed);
for(const hard of [false,true]){
 const fileRows=hard?results.extra:results.files;
 const tuples=pairs(test,hard);
 assert.deepEqual(tuples.map(([x,y])=>[x.id,y.id]),fileRows.map(r=>r.slice(0,2)));
 for(const [x,y] of tuples){
  assert.notEqual(normal(x.note),normal(y.note));
  if(hard)assert(x.role===y.role&&x.rev!==y.rev);
 }
 for(let k=0;k<4;k++){
  let wins=0,losses=0,selected=0,alerts=0;
  const cards=fileRows.flatMap(r=>{
   const [a,b]=r.slice(7+k*2,9+k*2);
   wins+=Number(a<b);losses+=Number(a>b);
   return [[a,r[5],0],[b,r[6],1]];
  });
  assert.equal(new Set(cards.map(t=>t[1])).size,cards.length);
  for(const [s,h,j] of cards){
   const n=cards.filter(([v,g])=>v>s||v===s&&g<h).length;
   if(n<Math.floor(cards.length/4))j?selected++:alerts++;
  }
  const n=fileRows.length;
  assert.deepEqual(results.summary[k+(hard?4:0)],[n,wins,losses,n-wins-losses,selected,alerts]);
 }
}
// Intervene on later representations. Head fitting must be insensitive to them.
const altered=structuredClone(predictions);
for(const row of altered)if(row[0]>=143000)row[2].reverse();
assert.deepEqual(rank(inputs,interfaces,altered).heads,sources.heads);
for(const [id,target,ts,done,event,...counts] of results.paths){
 assert(ts<done);
 const x=test.find(p=>p.id===id);
 const earlier=timeline.filter(([n,t,e])=>n<id&&t<e&&e<ts)
  .map(([n])=>inputs.find(p=>p.id===n)).filter(p=>p.rev!==x.rev);
 const outcome=p=>{
  const d=interfaces.find(d=>d.id===p.id);
  return d.delta?Number(d.before.did!==d.after.did):null;
 };
 assert.equal(event,outcome(x));
 for(const [k,rows] of [earlier,earlier.filter(p=>p.role===target)].entries()){
  const truth=rows.map(outcome).filter(v=>v!==null);
  const y=truth.filter(Boolean).length,n=truth.length;
  assert.deepEqual(counts.slice(2*k,2*k+2),[y,n]);
  assert.equal(counts[4+k],Math.floor((y+1)*10000/(n+2)));
 }
}
for(const a of [-1,0,1])for(const p of [-1,0,1])for(const c of [-1,0,1])for(const r of [0,1])
 assert.deepEqual(decide(a,p,c,r),[Math.min(a,p,c),Math.min(a,p,c,r)]);
for(const x of [null,-2,2,1.5,NaN,Infinity,'1'])assert.deepEqual(decide(1,x,1,1),[]);
assert.deepEqual(boards.map(g=>control(g,['a','b'],2)),[1,-1,-1,0,0]);
assert.equal(control(boards[0],['a','a'],2),-1);
assert.equal(control(boards[0],['a','b'],3),0);
assert.equal(control({a:'A',b:'B',c:'C'},['a','c'],2),1);
assert.equal(limits({before:1,debit:0n,reserve:0n,burn:0n,rate:1n,seconds:1n}),0);
for(const m of motions){
 assert.equal(motion(m,null),0);
 assert.equal(motion(m,m.expected,true),-1);
 assert.equal(motion(m,m.changed),m.expected?-1:0);
}
for(const row of results.tests.filter(t=>t[1]===14)){
 const twin=results.tests.find(t=>t[0]===row[0]&&t[1]===15);
 assert.deepEqual(row.slice(3),twin.slice(3));assert.equal(row.at(-1),0);
}
const legacy=evaluateCases(json('integrated68/inputs'),json('integrated68/predictions').predictions,json('challenge69/regression').rows,json('integrated68/key'));
const misses=legacy.filter(t=>t[5]===0&&t[1]!==0);
assert.equal(misses.length,8);
assert(misses.every(t=>t[8]===2));
assert.deepEqual(scores(legacy)[6],[101,0,11,63]);
const held=json('proof112/evidence').filter(r=>r[0][0]===1);
assert.equal(held.length,111);
assert(held.every(row=>row[1][4]===0&&decide(row[1][4],1,1,1)[1]===0));
for(const [i,adapter] of json('risk127/adapter').records.entries()){
 for(const [series,calls] of [[timers,32],[partial,64]]){
  const t=series[i];
  assert.equal(t.bits,adapter.bits);assert.equal(t.checkpoint,adapter.end);
  assert.equal(t.counts.length,calls);assert.equal(t.peak,Math.max(...t.counts));
  assert.equal(t.total,t.counts.reduce((a,b)=>a+b));
 }
 assert(partial[i].peak<timers[i].peak);
}
console.log('v8 passed · 120 upgrades, 33 held-out pairs, 32 same-target pairs, 31 forecasts, 548 stress checks, 8 prior unsafe approvals deferred and 111 gaps held');

// Post-score sensitivity diagnostic. Preserve the registered digest order in
// the certified results. Bound every possible selection among equal scores.
function ties(rows,k){
 const cards=rows.flatMap(t=>[0,1].map(j=>[t[7+2*k+j],j]));
 const places=Math.floor(cards.length/4);
 const cut=cards.map(([v])=>v).sort((a,b)=>b-a)[places-1];
 const ahead=cards.filter(([v])=>v>cut),equal=cards.filter(([v])=>v===cut);
 const hits=xs=>xs.filter(([,swap])=>swap).length;
 const free=places-ahead.length,good=hits(ahead),possible=hits(equal);
 return [ahead.length,good,equal.length,possible,free,
  good+Math.max(0,free-(equal.length-possible)),good+Math.min(free,possible)];
}
assert.deepEqual(ties(results.files,1),[0,0,20,17,16,13,16]);
assert.deepEqual(ties(results.files,3),[15,13,1,1,1,14,14]);
assert.deepEqual(ties(results.extra,1),[15,12,3,1,1,12,13]);
assert.deepEqual(ties(results.extra,3),[15,9,1,1,1,10,10]);
console.log('v8 sensitivity · ties alone allow 13–16 word-overlap hits versus 14 for the reader. Same-target range 12–13 versus 10.');
