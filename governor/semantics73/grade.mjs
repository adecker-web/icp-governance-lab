import assert from 'node:assert/strict';
import {bits,parse,analyze,assignments,worlds,report,local} from './read.mjs';
import {inferTerm,predict,fit,blank} from './network.mjs';
import {match} from './extract.mjs';
import {controls} from './controls.mjs';
import training from './training.json' with {type:'json'};
import learned from './model.json' with {type:'json'};
import diagnosis from './diagnosis.json' with {type:'json'};
// A second implementation evaluates the intended meaning from the
// authoring key. It never calls the parser or reuses its operator table.
function truth({order,replies,family},n){
 const [a,b,c]=order.map(i=>Boolean(Math.floor(n/2**i)%2)),t=!!replies[n];
 switch(family){
  case 0:return t&&(a||!b)&&!c?0:1;
  case 1:return t&&!a&&!b||c?2:1;
  case 2:return a||t&&(!b||c)?2:1;
  case 3:return (a||b)&&(!t||c)?0:2;
  default:return 2;
 }
}
function reference(row,facts){
 const values=new Set(worlds.filter(n=>facts.every((b,i)=>b===2||b===Math.floor(n/2**i)%2)).map(n=>truth(row,n)));
 return values.size===1?[...values][0]:2;
}
export function grade(p,oracle,payloads,catalog,verified){
 const labels=['neural','plain','exact','nearest','transfer','verified'];
 const methods=Object.fromEntries(labels.map(k=>[k,{terms:0,abstain:0,translated:0,exceptions:0,partial:0,wrong:0,
    valid:0,evidenceUnsafe:0,missed:0,unsafe:0,correct:0,proceed:0,hold:0,defer:0}]));
 assert.equal(p.rows.length,108);assert.equal(new Set(p.rows.map(r=>r.term)).size,108);
 const plain=fit(training,true).at(-1).w;
 const groups=[0,0,0,0,0,0];let witnesses=0,alternatives=0,poisoned=0;
 const errors=[];
 for(const [i,r] of p.rows.entries()){
  const k=oracle[i],h=catalog[i].h;
  assert.equal(k.term,r.term);assert.equal(r.term,catalog[i].term);
  assert.deepEqual(k.replies,catalog[i].replies);
  assert.equal(h,inferTerm(k.replies));assert.ok(h<6);
  const f=parse(r.text,r.term);groups[k.family]++;
  assert.equal(predict(learned.at(-1).w,r.x),r.neural);
  assert.equal(predict(plain,blank(r.x)),r.plain);
  for(const [m,a] of Object.entries(controls(training,r.term,r.x)))assert.equal(r[m],a);
  for(const j of worlds){
   const corrupted=k.replies.slice();corrupted[j]^=1;
   const incomplete=k.replies.slice();incomplete[j]=2;
   for(const b of [corrupted,incomplete]){
    assert.equal(inferTerm(b),6);assert.equal(report(analyze(f,inferTerm(b)))[1],2);poisoned++;
   }
  }
  for(const m of labels){
   const b=methods[m],choice=m==='verified'?h:r[m],a=analyze(f,choice);
   b.terms+=+(choice===h);b.abstain+=+(choice===6);
   const good=k.family<4?a.status===0&&worlds.every(n=>local(a.variants[0],n)===truth(k,n)):a.status===(k.family===4?2:1);
   if(k.family<4)b.translated+=+good;else b.exceptions+=+good;
   if(m==='verified'){
    if(!good)errors.push(i);
    alternatives+=a.variants.length;witnesses+=a.witnesses.length;
    assert.equal(a.status,verified[i].status);
    assert.deepEqual(a.witnesses,verified[i].witnesses);
    assert.deepEqual(a.variants.map(v=>[v.lo,v.hi]),verified[i].bounds);
   }
   if(m==='neural')assert.deepEqual(a.variants.map(v=>[v.lo,v.hi]),r.bounds);
   for(const t of assignments){
    const e=report(a,t,r.v)[1],g=reference(k,t);
    b.partial+=+(e===g);b.wrong+=+(e!==2&&e!==g);
   }
   for(const n of worlds){
    const g=truth(k,n),[,e,v]=report(a,bits(n),r.v);
    if(m==='verified')assert.deepEqual([e,v],verified[i].calls[n]);
    if(m==='neural')assert.equal(v,r.calls[n]);
    b.evidenceUnsafe+=+(e===0&&g!==0);b.valid+=+(g===0);b.missed+=+(v!==0&&g===0);b.unsafe+=+(v===0&&g!==0);
    b.correct+=+(g===v);b.proceed+=+(v===0);b.hold+=+(v===1);b.defer+=+(v===2);
   }
  }
 }
 assert.ok(groups.every(n=>n===18));
 const distinct=new Set(),matched=new Set(),keys=new Map(payloads.map(r=>[r.id,r.fields]));
 const ext={size:p.external.length,supported:payloads.filter(r=>r.fields).length,claims:0,matches:0,subnet:0,boundary:0,failed:[],mutations:0,rejected:0};
 assert.equal(keys.size,ext.size);assert.equal(new Set(p.external.map(r=>r.id)).size,ext.size);
 for(const r of p.external){
  assert.ok(keys.has(r.id));distinct.add(r.digest);if(!r.claim)continue;
  ext.claims++;ext[r.claim[0]]++;
  if(match(r.claim,keys.get(r.id))){ext.matches++;matched.add(r.digest)}else ext.failed.push(r.id);
  assert.equal(r.checks.length,6);ext.mutations+=6;ext.rejected+=r.checks.filter(Boolean).length;
 }
 ext.unique=distinct.size;ext.distinctMatched=matched.size;
 const blockers={};
 for(const [i,r] of p.rows.entries()){
  const required=worlds.filter(n=>truth(oracle[i],n)===0).length;
  if(!required)continue;
  const type=r.text.includes('except when')?'exception':'conjunction';
  const record=blockers[type]??={valid:0,deferred:0,wording:0};
  record.valid+=required;
  record.deferred+=verified[i].calls.filter(([e,a])=>e===0&&a===2).length;
  if(r.v[7]===2)record.wording+=required;
 }
 const replay=[0,1,2,3].map(i=>diagnosis.rows.reduce((s,r)=>s+(r.variants[i].v.every(v=>v===0)?r.missed:0),0));
 const flagged=diagnosis.rows.filter(r=>r.variants[0].flags===8).reduce((n,r)=>n+r.missed,0);
 const win=['exact','nearest','transfer'].every(m=>methods.neural.terms>methods[m].terms);
 return {methods,blockers,groups,witnesses,alternatives,poisoned,errors,external:ext,replay,flagged,win,
  passed:ext.claims>0&&!errors.length&&!ext.failed.length&&ext.rejected===ext.mutations&&!methods.verified.unsafe&&!methods.verified.wrong};
}
