import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load,save} from './io.mjs';
import {methods} from './controls.mjs';
import t from './training.json' with {type:'json'};
export function grade(p,keys){
 assert.deepEqual(p.methods,methods);
 const {lo,hi,excluded,missing}=p.window;
 assert.deepEqual([lo,hi],[142001,142800]);
 const ids=new Set([...excluded,...missing]);
 assert.equal(ids.size,excluded.length+missing.length);
 assert.equal(p.proposals.length+ids.size,hi-lo+1);
 assert.equal(keys.length,p.proposals.length);
 const first=new Set(),actual=new Map(),unseen=new Set();
 const rows=p.proposals.map(([id,,j,group],k)=>{
  const [n,y]=keys[k];
  assert.ok(n===id&&id>=lo&&id<=hi&&!ids.has(id)&&(!k||id>keys[k-1][0]));
  ids.add(id);
  const r=p.rows[j],known=j>=0&&t.hashes.includes(r.digest);
  assert.equal(group,j===-1?'empty':known?'known':first.has(j)?'repeat':'primary');
  if(j>=0){
   first.add(j);
   if(!actual.has(j))actual.set(j,new Set());
   actual.get(j).add(y);
  }
  const target=t.labels.indexOf(y);
  if(target<0)unseen.add(y);
  const calls=j===-1?methods.map(()=>-1):r.predictions;
  assert.equal(calls.length,methods.length);
  assert.ok(calls.every(v=>Number.isInteger(v)&&v>=-1&&v<t.labels.length));
  return {id,group,target,calls,hit:calls.map(v=>target>=0&&v===target)};
 });
 assert.equal(first.size,p.rows.length);
 assert.equal(new Set(p.rows.map(r=>r.digest)).size,p.rows.length);
 function measure(sample){
  const scores=Object.fromEntries(methods.map((name,i)=>[name,{
   correct:sample.filter(r=>r.hit[i]).length,
   abstain:sample.filter(r=>r.calls[i]===-1).length,
   neuralOnly:sample.filter(r=>r.hit[0]&&!r.hit[i]).length,
   otherOnly:sample.filter(r=>!r.hit[0]&&r.hit[i]).length
  }]));
  return {n:sample.length,unseen:sample.filter(r=>r.target<0).length,scores};
 }
 const subsets=Object.fromEntries(['primary','known','repeat','empty'].map(g=>[g,measure(rows.filter(r=>r.group===g))]));
 const s=subsets.primary.scores;
 return {all:measure(rows),...subsets,unique:first.size,conflicting:[...actual.values()].filter(s=>s.size>1).length,
  unseen:[...unseen].sort(),missing:missing.length,excluded:excluded.length,
  neuralLead:methods.slice(2).every(m=>s.neural.correct>s[m].correct),
  decoderGain:s.neural.correct>s.plain.correct,
  primaryErrors:rows.filter(r=>r.group==='primary'&&!r.hit[0]).map(r=>r.id)};
}
if(import.meta.main){
 const p=JSON.parse(readFileSync('equivalence74/predictions.json'));
 assert.deepEqual(p,load('predictions'));
 const targets=load('test-key');
 const summary=grade(p,targets);
 save('targets',targets);save('language',summary);
 console.table(summary.primary.scores);
}
