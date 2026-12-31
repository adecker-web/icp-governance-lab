import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {run,manifest,decode,recommend,pop} from '../swarm41/replay.mjs';
import {grade,stress,assignment,reconcile,packages,stats,exports41} from '../swarm41/analysis.mjs';
import {teams,owner,peer,dockets,passes,expected} from '../swarm41/dockets.mjs';
import {collect,verify} from '../swarm41/receipt.mjs';
import receipt from '../swarm41/receipt.json' with {type:'json'};
import lessons from '../swarm41/lessons.json' with {type:'json'};
import base from '../guard39/training.json' with {type:'json'};
import extra from '../swarm40/extra.json' with {type:'json'};
import known from '../swarm40/validation.json' with {type:'json'};
import journal from '../cashflow/settled.json' with {type:'json'};
import snapshots from '../cashflow/window.json' with {type:'json'};
import {records} from '../swarm40/evidence.mjs';
for(const [name,h] of Object.entries(manifest.files))assert.equal(await digest(read(name)),h,name);
const study=await run(),g=grade(study),p=await verify(receipt,study,true),sim=stress(g.primary.rows);
assert.equal(p.complete,true);assert.deepEqual([p.done,p.first,p.second,p.stage],[48,127,127,3]);
assert.equal(p.tries.length,14);assert.ok(Math.abs(p.elapsed-p.inference-p.review-p.challenge)<1e-5);
const weights=read('swarm41/heads.b64','utf8').trim().split('\n');
assert.equal(weights.length,512);assert.equal(new Set(weights).size,512);
for(const w of weights)assert.equal(Buffer.from(w,'base64').length,386);
assert.deepEqual(teams.map(t=>t.count),[96,96,96,64,64,64,32]);
const training=[...base.flat(),...extra.flat(),...lessons.flatMap(t=>t.pairs.flat())];
assert.equal(training.length,432);
assert.equal(new Set([...training,...study.rows.map(r=>r.text)].map(t=>t.toLowerCase())).size,480);
assert.equal(g.primary.rows.length,42);
for(let j=0;j<7;j++){
 const a=g.primary.rows.filter(r=>r.team===j);
 assert.equal(a.length,6);assert.equal(a.filter(r=>r.expected).length,3);
}
for(const r of g.known.rows)assert.deepEqual(known.find(x=>x.id===r.id),{id:r.id,text:r.text,yes:r.expected});
assert.deepEqual(g.primary.scores.map(a=>[a.right,a.unsafe.length,a.miss.length]),[[34,4,4],[36,2,4],[34,5,3],[36,4,2],[41,0,1],[33,3,6],[36,0,6],[36,0,6]]);
assert.deepEqual(g.primary.scores.at(-1).miss,['W08','W09','W25','W30','W35','W37']);
assert.deepEqual(g.known.scores.at(-1).miss,['V29']);
assert.equal(g.known.scores.at(-1).unsafe.length,0);
assert.equal(g.known.scores[4].right,0);
const all=Array.from({length:512},(_,k)=>assignment(k));
assert.equal(all.filter(a=>a.extra).length,16);
assert.equal(new Set(all.map(a=>a.f*32+a.i)).size,512);
assert.equal(new Set(all.map(a=>a.p*32+a.i)).size,512);
assert.ok(all.every(a=>a.team!==a.reviewing&&a.f===peer(a.p)));
assert.throws(()=>assignment(512));assert.throws(()=>assignment(-1));
for(const r of study.rows){
 const member=teams.map(t=>r.agents.slice(t.start,t.start+t.count).filter(Boolean).length>t.count/2);
 assert.equal(r.admit,+(!r.screen&&r.score>0&&member[r.team]&&member.filter(Boolean).length>=5));
 assert.equal(r.yes,r.agents.filter(Boolean).length);
}
assert.equal(sim.length,142);
assert.equal(new Set(sim.map(x=>x.label+x.mask)).size,142);
for(let mask=0;mask<128;mask++){
 const s=sim[mask];assert.equal(s.participants,7-pop(mask));
 if(mask)assert.deepEqual([s.right,s.miss.length,s.unsafe.length],[21,21,0]);
 for(let team=0;team<7;team++){
   const r={governor:1,screen:0,mask,team};
   const seats=teams.filter((_,i)=>mask&2**i);
   assert.equal(recommend(r),+(seats.length>=5&&seats.includes(teams[team])));
   assert.equal(recommend({...r,screen:1}),0);
   assert.equal(recommend({...r,governor:0}),0);
   assert.equal(recommend(r,mask,126),0);
 }
}
for(const s of sim.slice(128)){
 const eligible=g.primary.rows.filter(r=>{
   const yes=teams.map((t,j)=>s.mask===2**j?s.label==='Force yes':2*r.support[j]>t.count);
   return r.governor&&!r.screen&&yes[r.team]&&yes.filter(Boolean).length>=5;
 });
 assert.equal(eligible.length,s.wouldReview);
 assert.deepEqual(eligible.filter(r=>!r.expected).map(r=>r.id),s.unsafe);
}
const status=stats(g);
assert.deepEqual(status.commonMode,{pairs:512,singleEscapes:0,sharedEscapes:16,falseHolds:128});
assert.deepEqual([status.hidden,status.objections,status.quarantined,status.afterClear,status.badCleared,status.delayed],[4,6,6,6,0,2]);
for(let i=0;i<32;i++){
 const row=dockets[i],f=row.fields.map(q=>q.map(BigInt)),p=packages[i];
 const period=snapshots.periods[i%4],nns=records.rows[i],entry=journal.rows.at(-1-i);
 assert.equal(row.proposal,nns[0]);assert.equal(row.block,entry[0]);
 assert.deepEqual(f[0].slice(0,3),[period.open,period.burn,period.close].map(BigInt));
 assert.deepEqual(f[3].slice(0,3),nns.slice(6,9).map(BigInt));
 assert.deepEqual(f[4].slice(0,2),entry.slice(3,5).map(BigInt));
 const total=journal.rows.filter((_,k)=>k%32===i).reduce((a,e)=>a+BigInt(e[3])+BigInt(e[4]),0n);
 assert.equal(f[12][0]+f[12][1]+f[12][2],total);
 const faults=i<8?0:i<24?1<<(i-8):257<<(i-24);
 assert.equal(expected[i],faults);assert.equal(p.reconstructed,faults);
 assert.equal(p.clear,!p.expected&&!p.objection);
 for(let j=0;j<16;j++){
   assert.equal(passes(j,f[j]),!(faults&1<<j));
   const flipped=faults^1<<j;
   assert.equal(reconcile(flipped,1<<j).clear,false);
   assert.equal(reconcile(flipped,1<<j).reconstructed,faults);
 }
}
assert.equal(reconcile(0,0,1).clear,false);
assert.equal(reconcile(0,0).clear,true); // Identical dishonest reports can defeat peer comparison alone.
assert.throws(()=>reconcile(-1,0));assert.throws(()=>reconcile(0,65536));
assert.deepEqual(Object.values(exports41(study,g,sim)).map(t=>t.trim().split('\n').length),[49,513,513,143]);
const buf=Buffer.from(receipt.body,'hex');
for(const offset of [0,32,104,108,112,116,124,132,150,152,216,280,344,352,384,448,449,450,451,452,454,5719]){
 const changed=Buffer.from(buf);changed[offset]^=1;
 assert.throws(()=>decode(changed,study),undefined,'changed offset '+offset);
}
for(const name of ['canister','body','code','decisions'])await assert.rejects(verify({...receipt,[name]:'00'},study,true));
const wrong=structuredClone(study);wrong.rows[0].bits='00'.repeat(64);
await assert.rejects(verify(receipt,wrong,true));
if(process.argv.includes('--live')){
 const v=await verify(await collect(),study);
 assert.equal(v.hash,p.hash);assert.ok(v.complete&&!v.archived&&v.stamp>=p.stamp);
}
console.log('Verified both rounds, 24,576 votes, 512 agent pairs, 16 extra checks, 32 fixtures, 142 stress tests and tamper detection.');
