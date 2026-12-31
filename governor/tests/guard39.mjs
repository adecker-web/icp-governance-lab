import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {digest} from '../economics/format.mjs';
import {manifest,run,record} from '../guard39/replay.mjs';
import {verify,collect} from '../guard39/receipt.mjs';
import {verifyPanel,hashPlan,checkPlan} from '../guard39/ballots.mjs';
import {issues,scenarios,scenario,unanimous,roster,settle,pattern,ballot,checkRequest,tickets,fault,opening,separate} from '../guard39/policy.mjs';
import {report,grade} from '../guard39/analysis.mjs';
import receipt from '../guard39/receipt.json' with {type:'json'};
import initial from '../guard39/opening.json' with {type:'json'};
import archive from '../guard39/summary.json' with {type:'json'};
import anchor from '../guard39/anchor.json' with {type:'json'};
import signed from '../guard39/ballots.json' with {type:'json'};
import train from '../guard39/training.json' with {type:'json'};
for(const [file,sha] of Object.entries(manifest.files))assert.equal(await digest(read(file)),sha,file);
const study=await run(),summary=report(study),g=grade(study);
assert.equal(new Set([...train.flat(),...study.rows.map(r=>r.text)].map(t=>t.toLowerCase())).size,163);
assert.equal(study.rows.length,43);
assert.deepEqual(g.scores[7].unsafe,['G01','G12']);
assert.deepEqual(g.scores[8].unsafe,[]);
assert.deepEqual(g.scores[8].misses,['G14','G18','G28','G30','G33','G38']);
assert.equal(g.rows.filter(r=>r.expected&&r.yes===0).length,1);
assert.deepEqual(g.retests.map(r=>r.yes),[0,2,1]);
assert.deepEqual(g.availability.map(r=>[r.min,r.max]),[[14,14],[10,13],[7,9],[0,0]]);
assert.equal(summary.structured,78732);assert.equal(summary.accepted,891);assert.equal(summary.eligible,9);
const before=await verify(initial,study,true),after=await verify(receipt,study,true);
assert.ok(before.complete&&after.complete&&after.stamp>before.stamp);
assert.equal(before.events.filter(Boolean).length,0);
assert.equal(after.events[3].field,5);
assert.equal(after.events.filter(Boolean).length,1);
assert.equal(await digest(record(study,36,43,after.events)),after.hash);
await assert.rejects(verify({...receipt,body:initial.body},study,true));
await assert.rejects(verify({...receipt,canister:'aaaaa-aa'},study,true));
await assert.rejects(verify(receipt,{...study,hash:'aa'.repeat(32)},true));
assert.throws(()=>record(study,36,43,[{at:1n,field:0}]));
assert.throws(()=>record(study,36,44));
const result=await verifyPanel(signed,anchor.round,study);
assert.deepEqual(result,{ballots:301,keys:7,declared:1,verifiedOperators:1,diverse:false,binding:false});
assert.deepEqual({...summary,signed:result,recovery:after.hash},archive);
for(const mutate of [
 b=>b.plan.keys[0]=b.plan.keys[1],b=>b.plan.groups[0]='1234567',b=>b.seats.pop(),b=>b.seats[2]=b.seats[4],
 b=>b.seats[3].round='aa'.repeat(32),b=>b.seats[2].ballots[5][1]^=1,b=>b.seats[1].ballots[1][2]='00'.repeat(64),
 b=>b.seats[4].ballots.reverse(),b=>b.seats[5].ballots.pop(),b=>b.plan.round='ff'.repeat(32)
]){
 const fake=structuredClone(signed);mutate(fake);await assert.rejects(verifyPanel(fake,anchor.round,study));
}
const plan={...signed.plan,scope:'SSGI/guard39/candidate/v1',groups:separate,disclosures:signed.plan.keys};
checkPlan(plan);
assert.throws(()=>checkPlan({...plan,disclosures:[]}));
assert.throws(()=>checkPlan({...plan,disclosures:Array(7).fill(plan.keys[0])}));
await assert.rejects(verifyPanel({plan,seats:signed.seats},await hashPlan(plan),study));
for(let i=0;i<6;i++){
 const dup=separate.slice();dup[i]='1114567';assert.equal(roster(dup),false);
}
assert.throws(()=>ballot([1,1,1,1,1,1]));
assert.throws(()=>ballot([1,1,1,1,1,1,9]));
assert.throws(()=>pattern(2187));
const seen=new Set();
for(let k=0;k<2187;k++){
 const v=pattern(k),ok=v.filter(x=>x===1).length>=5;
 seen.add(v.join(''));assert.equal(ballot(v).passes,ok);
 for(const [i,w] of scenarios.entries()){
   const t=settle(w.state,w.request,w.groups,v);
   assert.equal(t.accepted,ok&&i<9);
   assert.equal(study.packed[1440+i*2187+k],t.issue||(!ok?17:0));
   if(!t.accepted)assert.deepEqual(t.next,w.state);
 }
}
assert.equal(seen.size,2187);
assert.deepEqual([...new Set(study.tests.map(x=>x.issue))].sort((a,b)=>a-b),issues.map((_,i)=>i));
for(const [i,bits] of [[4,7],[5,8]])for(let k=0;k<bits;k++){
 const w=scenario('missing',0,{r:{[i]:((1<<bits)-1)^(1<<k)}});
 assert.equal(checkRequest(w.state,w.request,w.groups),i-2);
}
for(const invalid of [-1,NaN,1.2,Infinity,2**40,null]){
 const w=scenario('invalid',2,{r:{3:invalid}});
 assert.throws(()=>checkRequest(w.state,w.request,w.groups));
}
const use=(s,i)=>settle(s,scenario('fill',i).request,separate,unanimous);
// Enumerate the reachable cumulative ledger, including all orders of distinct tickets.
const pending=[opening],visited=new Set();
let actions=0;
while(pending.length){
 const s=pending.pop(),key=s.join(',');
 if(visited.has(key))continue;
 visited.add(key);
 assert.equal(s[0]+s[1],100000);assert.equal(s[2]+s[3],6879170);
 assert.ok(s[1]<=100000&&s[2]<=7000000&&s.every(x=>x>=0));
 assert.equal(s[4],12000-((s[9]&16)?2000:0));
 assert.equal(s[5],s[6]);assert.equal(s[7],s[8]);
 for(let i=1;i<tickets.length;i++){
   const r=use(s,i);actions++;
   if(s[9]&(1<<i))assert.equal(r.issue,7);
   if(r.accepted){
     assert.ok(!r.issue);assert.equal(r.next[9],s[9]|(1<<i));pending.push(r.next);
   }else assert.deepEqual(r.next,s);
 }
}
assert.equal(use(use(opening,1).next,8).issue,8);
assert.equal(use(use(opening,5).next,5).issue,7);
for(let i=0;i<8;i++)assert.equal(Array.from({length:10},(_,j)=>fault(i,j)).filter(Boolean).length,+(i!==7));
console.log('Verified 301 signatures, 78,732 policy decisions,',visited.size,'reachable cumulative states and',actions,'ticket attempts.');
if(process.argv.includes('--live')){
 const fresh=await verify(await collect(),study);
 assert.ok(fresh.complete&&fresh.events[3]?.at===after.events[3].at);
 console.log('Live record verified',fresh.hash,'recovered copies',fresh.events.filter(Boolean).length);
}
