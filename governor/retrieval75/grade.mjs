import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {methods} from './rank.mjs';
import {save,load} from './io.mjs';
import t from './training.json' with {type:'json'};
import catalog from './catalog.json' with {type:'json'};
const labels=catalog.operations.map(r=>r.name),history=new Map(t.index.map(([n,h,y])=>[n,y]));
const known=new Set(t.index.map(v=>v[1])),classes=new Set(history.values());
export function grade(p,targets){
 assert.deepEqual(p.methods,methods);
 assert.deepEqual(p.windows.map(r=>[r.lo,r.hi]),[[142801,143600],[143801,145600]]);
 const pending=new Set(),seen=new Set(),groups=new Map();
 let excluded=0,missing=0;
 for(const win of p.windows){
  for(let j=win.lo;j<=win.hi;j++)pending.add(j);
  for(const j of [...win.excluded,...win.missing])assert.ok(j>=win.lo&&j<=win.hi&&pending.delete(j));
  excluded+=win.excluded.length;missing+=win.missing.length;
 }
 assert.equal(pending.size,p.proposals.length);
 assert.equal(targets.length,p.proposals.length);
 assert.equal(new Set(p.rows.map(r=>r.digest)).size,p.rows.length);
 const rows=p.proposals.map(([id,,i,group],k)=>{
  const [n,y]=targets[k];
  assert.ok(id===n&&pending.delete(id)&&(!k||targets[k-1][0]<id)&&typeof y==='string'&&y.length);
  const r=p.rows[i];
  assert.equal(group,i===-1?'empty':known.has(r.digest)?'known':seen.has(i)?'repeat':'primary');
  if(i>=0){
   seen.add(i);
   if(!groups.has(i))groups.set(i,new Set());
   groups.get(i).add(y);
   assert.equal(r.preds.length,methods.length);
   assert.ok(r.preds.every(x=>Number.isInteger(x)&&x>=-1&&x<labels.length));
   assert.equal(r.top.length,3);assert.equal(new Set(r.top).size,3);
   assert.equal(r.preds[0],r.top[0]);
   assert.ok(r.top.every(j=>r.shortlist.includes(j)));
   assert.equal(history.get(r.nearest),labels[r.preds[methods.indexOf('nearest')]]);
   assert.ok(history.has(r.related));
   for(const e of [r.precedent,r.semantic])if(e!==null)assert.equal(history.get(e),labels[r.preds[0]]);
  }
  const target=labels.indexOf(y),preds=r?.preds??methods.map(()=>-1);
  const hit=preds.map(j=>target>=0&&target===j);
  return {id,group,y,preds,hit,unseen:!classes.has(y),outside:target<0,far:i>=0&&r.raw<0.8,
   top:!!r&&r.top.includes(target),found:!!r&&r.shortlist.includes(target),ask:!r||r.flags.length>0};
 });
 assert.equal(pending.size,0);assert.equal(seen.size,p.rows.length);
 function measure(sample){
  const count=fn=>sample.filter(fn).length;
  const scores=Object.fromEntries(methods.map((m,i)=>[m,{correct:count(r=>r.hit[i]),abstain:count(r=>r.preds[i]<0),
   wins:count(r=>r.hit[0]&&!r.hit[i]),losses:count(r=>!r.hit[0]&&r.hit[i])}]));
  return {n:sample.length,scores,top3:count(r=>r.top),shortlist:count(r=>r.found),
   unseen:count(r=>r.unseen),outside:count(r=>r.outside),ask:count(r=>r.ask),
   requestedErrors:count(r=>r.ask&&!r.hit[0]),retainedErrors:count(r=>!r.ask&&!r.hit[0]),
   unseenNoRequest:count(r=>r.unseen&&!r.ask)};
 }
 const primary=rows.filter(r=>r.group==='primary'),s=measure(primary),winner=s.scores.rank.correct;
 assert.ok(primary.length>0);
 return {excluded,missing,unique:seen.size,conflicting:[...groups.values()].filter(g=>g.size>1).length,
   unseenLabels:[...new Set(primary.filter(r=>r.unseen).map(r=>r.y))].sort(),
   all:measure(rows),primary:s,far:measure(primary.filter(r=>r.far)),novelClass:measure(primary.filter(r=>r.unseen)),
   known:measure(rows.filter(r=>r.group==='known')),repeat:measure(rows.filter(r=>r.group==='repeat')),
   empty:measure(rows.filter(r=>r.group==='empty')),
   primaryErrors:primary.filter(r=>!r.hit[0]).map(r=>r.id),
   lead:methods.slice(5).every(m=>winner>s.scores[m].correct),
   gains:Object.fromEntries(['noGen2','uniform','initial'].map(m=>[m,winner-s.scores[m].correct]))};
}
if(import.meta.main){
 const p=JSON.parse(readFileSync('retrieval75/predictions.json'));
 assert.deepEqual(p,load('predictions'));
 const targets=load('later-key');
 const result=grade(p,targets);
 save('targets',targets);save('results',result);console.table(result.primary.scores);
}
