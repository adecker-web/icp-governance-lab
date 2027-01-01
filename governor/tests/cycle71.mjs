import {existsSync,readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {verify} from '../cycle71/api.mjs';
import {rules,states,universe,table,verifyTrace,survivors} from '../cycle71/rules.mjs';
import {settings,predict} from '../cycle71/experiment.mjs';
import {grade} from '../cycle71/grade.mjs';
import {optimal,run} from '../cycle71/search.mjs';
import {train,unpack,reward} from '../cycle71/train.mjs';
import {evaluate} from '../integrated68/kernel.mjs';
import data from '../cycle71/features.json' with {type:'json'};
import weights from '../cycle71/weights.json' with {type:'json'};
import proof from '../cycle71/bound.json' with {type:'json'};
import lineage from '../cycle71/lineage.json' with {type:'json'};
import opening from '../cycle71/opening.json' with {type:'json'};
import {sha} from '../cycle71/encoder.mjs';
console.log('Certificate',await verify(opening));
await assert.rejects(verify({...opening,proof:opening.code}));
assert.equal(lineage.proof,sha(read('cycle71/Discovered.lean')));
assert.deepEqual(train(data,true).checkpoints,weights.forced);
assert.deepEqual(train(data,false).checkpoints,weights.control);
assert.notDeepEqual(weights.control,weights.forced);
assert.equal(new Set(data.samples.map(s=>s.text)).size,120);
assert.throws(()=>unpack('0000000000'));
for(const h of rules)for(const t of states){
 assert.equal(reward(table[h],h,t),22);
 for(const j of rules)if(j!==h)assert.ok(reward(table[h],j,t)<22);
}
for(const trace of [[[0,1]],[[1,0],[1,0]],[[6,1]],[[2,3]],[[1,-1]]])assert.throws(()=>survivors(0,trace));
const v=Array(10).fill(0),z=rules.map(()=>0);
let histories=0;
for(const t of states){
 // Check every partial combination of available replies.
 for(let i=0;i<3**5;i++){
  const trace=states.filter(q=>q!==t).flatMap((q,k)=>{
   const b=Math.floor(i/3**k)%3;
   return b===2?[]:[[q,b]];
  });
  const retained=rules.filter(h=>trace.every(([q,b])=>table[h][q]===b));
  const r=verifyTrace({t,trace,v});
  assert.equal(r.m,retained.reduce((m,h)=>m+2**h,0));
  const possible=new Set(retained.map(h=>table[h][t]));
  assert.equal(r.call,possible.size===1?1-table[retained[0]][t]:2);
  histories++;
 }
 for(const q of states)if(q!==t)assert.equal(verifyTrace({t,v,trace:[[q,2]]}).call,2);
 let count=0;
 for(const h of rules){
  const check=q=>{assert.notEqual(t,q);return table[h][q]};
  const exhaustive=run(t,check,lineage.winner.program,z,v,5);
  if(exhaustive.call!==2){assert.equal(exhaustive.call,1-table[h][t]);count++}
 }
 assert.equal(count,proof.limit);
 // Independent enumeration over list-valued subproblems and conditional probes.
 function best(list,k){
  if(list.every(i=>table[i][t]===table[list[0]][t]))return list.length*(10000+100*table[list[0]][t]);
  if(!k)return 0;
  return Math.max(0,...states.filter(q=>q!==t).map(q=>{
   const yes=list.filter(i=>table[i][q]),no=list.filter(i=>!table[i][q]);
   if(!yes.length||!no.length)return 0;
   return best(yes,k-1)+best(no,k-1)-list.length;
  }));
 }
 assert.equal(best(rules,3),optimal(t,universe,3).score);
}
const row={id:'smoke',x:data.features[0],v,z:settings('full',data.features[0]).z};
const pred=predict(row,(_,t,n)=>{let remaining=n;return q=>{
 assert.ok(remaining-->0&&q!==t);return table[0][q];
}});
assert.equal(grade([pred],[{id:'smoke',h:0,goals:table[0].map(n=>1-n)}]).total,6);
const pass=run(0,q=>table[0][q],'order',z,v,5);
assert.equal(pass.call,0);
for(let i=0;i<3**10;i++){
 const v=Array.from({length:10},(_,k)=>Math.floor(i/3**k)%3);
 assert.equal(verifyTrace({t:0,v,trace:pass.trace}).call,evaluate(v)[1]);
}
console.log(histories,'partial records, 59,049 prior decisions, all question budgets and no-target checks passed.');
if(existsSync('cycle71/results.json')){
 const load=k=>JSON.parse(read('cycle71/'+k+'.json'));
 const {predictions,key,...scores}=load('results');
 assert.equal(predictions,sha(read('cycle71/predictions.json')));
 assert.equal(key,sha(read('cycle71/key.json')));
 const p=load('predictions');
 assert.equal(p.inputs,sha(read('cycle71/inputs.json')));
 assert.equal(p.source,sha(read('cycle71/source.json')));
 assert.deepEqual(scores,grade(p.rows,load('key')));
 const bad=structuredClone(p.rows);bad[0].runs.full[0]='.00';
 assert.throws(()=>grade(bad,load('key')));
}
