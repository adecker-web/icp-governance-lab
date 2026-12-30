import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {audit,unpack,closes} from '../quorum/archive.mjs';
import {history} from '../quorum/history.mjs';
import {history as stages} from '../simulation/history.mjs';
import {decide,assess,explanations,features,warning,roles} from '../quorum/model.mjs';
import {summarize,csv} from '../quorum/metrics.mjs';
import {verify,digest,seal} from '../quorum/api.mjs';
import {match} from '../quorum/score.mjs';
const s=JSON.parse(read('quorum/reports/opening.json','utf8'));
const open=await audit(s);
assert.equal(open.journal.length,1);assert.equal(open.rows.length,0);
const {h,items:[start]}=unpack(s).obs;
for(const change of [{at:34},{sourceAt:10},{instructions:2},{input:{...start.input,guard:true}},
  {plan:{...start.plan,call:'Proceed'}},{parent:[255]},{kind:1},{seed:[1]},{seals:[[1]]}])
 await assert.rejects(verify({...start,...change}));
const m=summarize(history);
assert.deepEqual([m.n,m.scored,m.releases,m.incidents,m.events,m.changed,m.sensitive,m.split,m.wait,m.instructions],
  [58,58,13,1,2,1,5,7,null,null]);
assert.deepEqual(m.results.map(x=>[x.proceed,x.misses,x.holds]),[[56,0,0],[56,0,0],[55,0,1],[55,0,1]]);
assert.equal(csv(history).trim().split('\n').length,59);
assert.deepEqual(history.filter(x=>x.plan.call!==x.calls[2]).map(x=>x.id),['144263']);
for(const x of history){
 for(let k=0;k<8;k++){
   const p=decide(x.input,k);
   assert.equal(p.call,x.alternatives[k]);
   assert.ok(p.strict!=='Proceed'&&!p.independent&&p.families===4&&p.members.length===7&&!p.members.includes(k));
   assert.equal(new Set(p.members).size,7);
   assert.equal(p.approvals,p.votes.filter(Boolean).length);
   assert.equal(p.support,new Set(p.members.filter((_,j)=>p.votes[j]).map(m=>roles[m][1])).size);
   const altered=explanations(x.input,k).change;
   assert.ok(altered.length);
 }
}
for(let mask=0;mask<256;mask++){
 const bits=Array.from({length:8},(_,i)=>mask>>i&1);
 assert.ok(roles.every((_,k)=>[0,1].includes(warning(k,bits))));
}
assert.throws(()=>decide(history[0].input,8));
assert.throws(()=>features({...history[0].input,risks:[5]}));
const seats=Array.from({length:7},(_,j)=>({model:j+1,family:1+(j>>1),owner:1+(j>>1),host:1+(j>>1),operator:j+1,yes:true}));
for(let mask=0;mask<128;mask++){
 const roster=seats.map((s,j)=>({...s,yes:!!(mask>>j&1)})),expected=roster.filter(x=>x.yes).length>=5?'Proceed':'Hold';
 assert.equal(assess(roster,0,true).strict,expected);
 assert.equal(assess(roster,0,false).strict,'Defer');
 for(const bad of [1,2])assert.equal(assess(roster,bad,true).strict,'Hold');
}
for(const k of ['host','owner','operator','model','family']){
 const concentrated=seats.map((s,j)=>j<3?{...s,[k]:1}:s);
 assert.equal(assess(concentrated,0,true).strict,'Defer');
}
assert.throws(()=>assess(seats.slice(1),0,true));
// A controlled fixture exercises the full time window without any external calls.
const t=Number(h.opened)+300,source=stages[0],{input,plan,omit}=history[0];
const base={id:501,seq:1,old:source.old,next:source.version,filed:t,deadline:t+500,
 election:499,registry:11,receipt:[9]};
const sim={...base,at:t+8,input:source.input},veto={...base,at:t+20,sourceIndex:1,sourceAt:t+8,
 start:input.start,target:input.target,input:{control:input.control,guard:input.guard}};
const commit={...start,...base,kind:1,at:t+30,linked:Number(start.at)+15,parent:await digest(start),sourceAt:t+20,
 sourceIndex:1,input,instructions:540};
const seed=Uint8Array.from({length:32},(_,i)=>i===0?omit:i);
commit.seals=await seal(commit,seed,plan);
const reveal={...commit,kind:2,seq:2,at:t+90,linked:t+36,parent:await digest(commit),decision:t+80,commit:1,seed,plan};
const row={...history[0],id:'501',filed:t,decision:t+80,executed:t+82,at:t+24,ready:true,example:false,eligible:true};
const stage={...source,id:'501',filed:t,election:499,times:Array(12).fill(t+12),until:0};
const run=({items=[start,commit,reveal],r={},q={},v={},cut=t+800000}={})=>match(
 {h:{...h,count:items.length,clock:cut,lastScan:cut},items},
 {rows:[{...row,...r}],issues:[],journal:[{},{id:'501',cert:t+24}]},
 {veto:{items:[{},{...veto,...v}]},sim:{items:[{},sim]},stages:{rows:[{...stage,...q}]}},cut,x=>Number(x.at)+3);
const good=(await run()).summary;
assert.deepEqual([good.n,good.scored,good.wait,good.instructions],[1,1,47,540]);
const pending=await run({cut:t+93});
assert.deepEqual([pending.summary.n,pending.summary.waiting,pending.rows[0].plan],[0,1,null]);
assert.equal((await run({items:[start]})).summary.n,0);
assert.equal((await run({q:{until:t+33}})).summary.n,0);
assert.equal((await run({r:{eligible:false}})).summary.n,0);
const blocked=await run({r:{calls:['Rejected','Proceed','Proceed','Veto'],executed:0,ready:false}});
assert.deepEqual([blocked.summary.vetoes,blocked.summary.scored,blocked.rows[0].y],[1,0,null]);
for(const patch of [{seed:[...seed].reverse()},{seals:[...reveal.seals].reverse()},{plan:{...plan,call:'Hold'}},
 {old:'a'},{registry:12},{decision:t+92},{commit:9},{input:{...input,target:42}},{parent:[]},{linked:t+32}])
 await assert.rejects(run({items:[start,commit,{...reveal,...patch}]}));
for(const patch of [{at:t+500},{seed},{plan},{sourceIndex:0},{seals:Array(7).fill(seed)}])
 await assert.rejects(run({items:[start,{...commit,...patch}]}));
await assert.rejects(run({v:{election:498}}));
await assert.rejects(run({r:{decision:t+75}}));
await assert.rejects(run({items:[start,commit,{...commit,seq:2,at:t+40,linked:t+34,parent:await digest(commit)}]}));
await assert.rejects(run({items:[start,commit,reveal,{...reveal,seq:3,at:t+100,linked:t+95,parent:await digest(reveal)}]}));
assert.equal(closes.length,14);
for(const cut of closes)assert.equal((await run({cut})).summary.n,1);
console.log('Verified certified opening, 464 panels, 128 voting combinations, 14 cutoffs, safety gates and commit/reveal integrity.');
