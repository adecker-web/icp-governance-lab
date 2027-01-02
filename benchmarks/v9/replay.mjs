// Verify snapshots, generated challenges and budgets without network access.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
import {run,sources} from '../../governor/impact128/run.mjs';
import {score} from '../../governor/impact128/score.mjs';
import {decide,effect,placement,serial} from '../../governor/impact128/model.mjs';
import {normal} from '../../governor/risk127/inputs.mjs';
const file=p=>read(new URL('../../governor/'+p,import.meta.url));
const json=p=>JSON.parse(file(p+'.json'));
const hash=b=>createHash('sha256').update(b).digest('hex');
const pin=json('impact128/manifest'),lock=json('impact128/lock');
assert.equal(pin.seal,hash(file('impact128/lock.json')));
for(const [p,h] of Object.entries(lock.files))assert.equal(hash(file(p)),h,p);
const {inputs,pred,pay,releases,upstream,sns,pins}=sources;
const {grids,results}=run();
assert.deepEqual(score(),pred);
for(const [k,v] of Object.entries({sources,grids,results}))assert.equal(hash(JSON.stringify(v)),lock.inputs[k]);
assert.deepEqual(results,json('impact128/results'));
assert.equal(hash(serial(pin.seal,results)),pin.checkpoint);
const old=json('risk127/records').cases;
const contract=json('risk127/interfaces');
for(const p of releases){
 const prev=old.find(r=>r.id===p.id),iface=contract.find(r=>r.id===p.id);
 assert.equal(p.rev,prev.rev);assert.equal(p.oldRev,prev.oldRev);
 assert.equal(p.wasm,prev.wasm);assert.equal(p.previous,prev.oldWasm);
 assert.equal(p.did,iface.before.did);assert.equal(p.did,iface.after.did);
 assert(p.direct&&p.previous!==p.wasm);
 assert([p.rev,p.oldRev].every(v=>pins.some(x=>x.rev===v)));
}
assert.equal(releases.length,6);
assert.equal(releases.find(p=>p.id===143578).executed,sns.cutoff);
assert.equal(releases.find(p=>p.id===143512).executed,pay.correction);
assert.equal(Object.keys(upstream.actual.tests).length,20);
assert(Object.values(upstream.actual.tests).every(v=>v===1));
assert.deepEqual(Object.keys(upstream.control.tests).filter(k=>!upstream.control.tests[k]).sort(),[
 'reward_reduction_cohorts_are_pinned','second_round_follows_the_two_consecutive_misses_rule','test_get_available_sns_subnet_rotates_across_subnets']);
assert.equal(upstream.control.tests.reward_reduction_round_membership_is_as_intended,1);
assert.equal(inputs.length,92);
assert.equal(new Set(inputs.map(p=>p.rev)).size,46);
assert.equal(new Set(inputs.map(p=>p.id)).size,92);
assert.equal(new Set(inputs.map(p=>p.note)).size,90);
for(const p of inputs){
 assert(p.id>=134001&&p.id<=139000&&normal(p.note)&&p.split==='test');
 assert(!old.some(q=>q.rev===p.rev||q.wasm===p.wasm||normal(q.note)===normal(p.note)));
}
for(const [s,rows] of [results.files,results.extra].entries()){
 const groups=new Map();
 for(const [i,t] of rows.entries()){
  const p=inputs[i],pool=[...inputs.slice(i+1),...inputs.slice(0,i)].filter(y=>normal(y.note)!==normal(p.note));
  const q=(!s&&pool.find(y=>y.rev===p.rev&&y.role!==p.role))||pool.find(y=>y.role===p.role&&y.rev!==p.rev)||pool[0];
  assert.equal(p.id,t[0]);assert.equal(q.id,t[1]);
  if(s)assert.equal(q.role,p.role);
  groups.set(p.rev,(groups.get(p.rev)??0)+Math.sign(t[10]-t[9])-Math.sign(t[8]-t[7]));
 }
 const deltas=[...groups.values()].map(Math.sign);
 assert.deepEqual([1,-1,0].map(v=>deltas.filter(x=>x===v).length),grids.context.slice(8+3*s,11+3*s));
 for(const k of [0,1]){
  const j=7+k*2,all=rows.flatMap(t=>[0,1].map(label=>({label,key:t[5+label],score:t[j+label]})));
  assert.equal(new Set(all.map(t=>t.key)).size,184);
  const hits=mode=>[...all].sort((a,b)=>b.score-a.score||(mode?mode*(a.label-b.label):a.key-b.key))
    .slice(0,46).reduce((sum,t)=>sum+t.label,0);
  const summary=results.summary[2*s+k],diff=rows.map(r=>Math.sign(r[j+1]-r[j]));
  assert.deepEqual(summary,[92,...[1,-1,0].map(v=>diff.filter(x=>x===v).length),hits(0),46-hits(0),hits(1),hits(-1)]);
  assert(hits(1)<=hits(0)&&hits(0)<=hits(-1));
 }
}
assert.deepEqual(results.summary[6],[0,8,184,82829125083,82829566455]);
assert.deepEqual(results.summary[7],[10,5,2,3,21,0]);
assert.equal(sns.configured.length,1);
assert.deepEqual(sns.rows.map(p=>[p.id,p.at,p.status]),json('impact128/launches'));
assert(sns.rows.every(p=>p.direct&&(p.status===2?!p.at&&!p.locations:p.locations.length===5&&p.locations.every(t=>t[1]===sns.configured[0]))));
assert.deepEqual(placement(5,0),[-1,-1,0]);
for(let n=1;n<=7;n++)for(let j=0;j<90;j++)assert.deepEqual(placement(j,n),[0,j%n,Number(j%n!==0)]);
for(let t=0;t<=1024;t++){
 const rule=(sign,x)=>effect([1,sign,1,x,x,x,x%2,100000000,10000]).slice(-2);
 assert.deepEqual(rule(1,Math.floor(t/2)).map(v=>v+Math.floor(t/2)),[t-t%2,t-t%2+1]);
 assert.deepEqual(rule(-1,t).map(v=>v+t),[Math.floor(t/2),Math.floor(t/2)]);
}
for(const [key,bad] of [[1,0],[4,1],[6,99],[8,1]]){
 const t=pay.tests[0].slice();t[key]=bad;assert.throws(()=>effect(t));
}
for(const a of [-1,0,1])for(const b of [-1,0,1])for(const c of [-1,0,1])for(const r of [0,1])
 assert.deepEqual(decide(a,b,c,r),[Math.min(a,b,c),Math.min(a,b,c,r)]);
console.log('Phase 128 replay matched. Six releases, 20 upstream controls, 92 pairs per test, 184 provider-days, ten SNS proposals.');
