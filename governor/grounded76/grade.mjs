import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clean} from '../equivalence74/features.mjs';
import {load,save,hash} from './io.mjs';
import {methods,controls,groups} from './plan.mjs';
import {ops} from './evidence.mjs';
import {families} from './family.mjs';
import train from './training.json' with {type:'json'};
import {refTable,gate} from './check.mjs';
import {order,score} from '../retrieval75/rank.mjs';
import models from './models.json' with {type:'json'};
const reference=new Set(train.reference),learned=new Set(train.index.map(r=>r[2]));
export function grade(p,key){
 assert.deepEqual(p.methods,methods);
 const {lo,hi,missing,excluded}=p.window;
 assert.deepEqual([lo,hi],[133001,139000]);
 const pending=new Set(Array.from({length:hi-lo+1},(_,i)=>i+lo));
 for(const x of [...missing,...excluded])assert.ok(pending.delete(x));
 assert.equal(pending.size,key.length);
 assert.equal(key.length,p.proposals.length);
 const index=new Map(),components=new Map(),labels=new Map(),distinct=new Set();
 for(const [i,r] of p.rows.entries()){
  assert.ok(!index.has(r.digest));index.set(r.digest,i);
  assert.equal(r.known,reference.has(r.digest));assert.ok(Number.isInteger(r.family)&&r.family>=0&&r.family<reference.size+p.rows.length);
  assert.equal(r.preds.length,methods.length);assert.ok(r.preds.every(a=>Number.isInteger(a)&&a>=-1&&a<ops.length));
  assert.equal(r.shortlist.length,9);assert.equal(new Set(r.shortlist).size,9);
  assert.ok(r.shortlist.every(x=>Number.isInteger(x)&&ops[x]));
  assert.ok(r.shortlist.includes(r.preds[0]));
  const b=Buffer.from(r.features,'base64');assert.equal(b.length,270);assert.ok(b.every(v=>v<=16));
  const x=r.shortlist.map((_,j)=>[...b.subarray(30*j,30*j+30)]),o=order(models.rank.w,x);
  assert.equal(r.preds[1],r.shortlist[o[0]]);
  assert.deepEqual(r.top,[r.preds[0],...o.map(i=>r.shortlist[i]).filter(k=>k!==r.preds[0])].slice(0,3));
  assert.equal(r.gap,score(models.rank.w,x[o[0]])-score(models.rank.w,x[o[1]]));
  assert.equal(r.flags.includes('close'),r.gap<300000);
  assert.equal(r.flags.includes('conflict'),r.preds[0]!==r.preds[1]||r.preds[0]!==r.preds.at(-1));
  const ref=refTable[r.preds[0]]?.[r.position]??'';
  assert.equal(r.flags.includes('missing'),!ref||!r.supported);
  assert.equal(gate(Array(10).fill(0),r.priorAsk,r.preds[0],r.position,ref,!!r.flags.length),r.priorAsk||r.flags.length?2:0);
 }
 const rows=p.proposals.map(([id,h,i,g],k)=>{
  const [n,y]=key[k];assert.ok(id===n&&pending.delete(n)&&(!k||n>key[k-1][0])&&typeof y==='string'&&y.length);
  assert.match(h,/^[a-f0-9]{64}$/);
  const r=p.rows[i],f=r?.family;
  assert.ok(i===-1||r);
  const expected=i===-1?'empty':r.known?'familiar':distinct.has(i)?'repeat':f<reference.size?'related':components.has(f)?'sibling':'primary';
  assert.equal(g,expected);
  if(r){
   distinct.add(i);
   if(!components.has(f))components.set(f,new Set());
   if(!labels.has(i))labels.set(i,new Set());
   components.get(f).add(y);labels.get(i).add(y);
  }
  const t=ops.indexOf(y),hit=methods.map((_,j)=>!!r&&t>=0&&r.preds[j]===t);
  return {id,g,y,hit,novel:!learned.has(y),outside:t<0,top:!!r&&r.top.includes(t),found:!!r&&r.shortlist.includes(t),
    support:!!r?.supported,field:r?.position>0,prior:!r||r.priorAsk,ask:!r||r.priorAsk||!!r.flags.length,
    distinct:['primary','sibling','related'].includes(g)};
 });
 assert.equal(pending.size,0);assert.equal(distinct.size,p.rows.length);
 const count=(a,fn)=>a.filter(fn).length;
 function measure(sample){
  const n=sample.length,of=fn=>count(sample,fn),scores={};
  methods.forEach((m,i)=>{
   const wins=of(r=>r.hit[0]&&!r.hit[i]),losses=of(r=>!r.hit[0]&&r.hit[i]);
   scores[m]={correct:of(r=>r.hit[i]),wins,losses,ties:n-wins-losses};
  });
  return {n,scores,top3:of(r=>r.top),shortlist:of(r=>r.found),unseen:of(r=>r.novel),outside:of(r=>r.outside),
   supported:of(r=>r.support),field:of(r=>r.field),prior:of(r=>r.prior),ask:of(r=>r.ask),requestedErrors:of(r=>r.ask&&!r.hit[0]),
   retainedErrors:of(r=>!r.ask&&!r.hit[0]),unseenNoRequest:of(r=>r.novel&&!r.ask)};
 }
 const result={missing:missing.length,excluded:excluded.length,unique:p.rows.length,components:components.size,
  conflictTitles:count([...labels.values()],s=>s.size>1),
  conflictPrimary:count([...components.entries()],([f,s])=>f>=reference.size&&s.size>1)};
 const tests={all:()=>true,distinct:r=>r.distinct,novelClass:r=>r.g==='primary'&&r.novel,
  unseenFamily:r=>r.g==='primary'||r.g==='sibling'};
 for(const g of groups)result[g]=measure(rows.filter(tests[g]??(r=>r.g===g)));
 const main=result.primary,s=main.scores;
 assert.ok(main.n>0);
 result.lead=['phase75',...controls].every(m=>s.hybrid.correct>s[m].correct);
 result.gains=Object.fromEntries(['noCode','initial','noGen2','fixed','phase75'].map(m=>[m,s.hybrid.correct-s[m].correct]));
 result.errors=rows.filter(r=>r.g==='primary'&&!r.hit[0]).map(r=>r.id);
 return result;
}
export function verifyTitles(p,titles,dev){
 assert.deepEqual(dev.reference.map(hash),train.reference);
 assert.deepEqual(titles.map(([id,s])=>[id,hash(s)]),p.proposals.map(r=>r.slice(0,2)));
 const names=[...new Set(titles.map(([,s])=>clean(s)).filter(Boolean))].sort();
 assert.deepEqual(names.map(hash),p.rows.map(r=>r.digest));
 assert.deepEqual(families(dev.reference.concat(names)).slice(dev.reference.length),p.rows.map(r=>r.family));
 const output=new Map();
 for(const [k,[id,text]] of titles.entries()){
  const [,h,i,g]=p.proposals[k];
  assert.equal(names[i]??'',clean(text));assert.equal(h,hash(text));
  if(g==='primary')output.set(id,text);
 }
 return [...output];
}
if(import.meta.main){
 const p=JSON.parse(readFileSync('grounded76/predictions.json'));
 assert.deepEqual(p,load('predictions'));
 const exposed=verifyTitles(p,load('titles'),load('dev'));
 const key=load('key'),results=grade(p,key);
 save('primary-titles',exposed);save('targets',key);save('results',results);
 console.table(results.primary.scores);console.log('Lead',results.lead,results.gains);
}
