import assert from 'node:assert/strict';
import {fit,predict,protect,evidence} from '../dissent110/model.mjs';
import {train,infer} from '../dissent110/train.mjs';
import data from '../dissent110/input.json' with {type:'json'};
import fixed from '../dissent110/lock.json' with {type:'json'};
import records from '../dissent110/records.json' with {type:'json'};
import earlier from '../recall109/records.json' with {type:'json'};
import original from '../recall109/challenge.json' with {type:'json'};
const model=fixed.model,base=data.train.map(v=>v.code),lessons=data.archive;
assert.deepEqual(train(),fixed);
assert.equal(model.length,101);
const copy=rows=>fit(base,rows);
assert.throws(()=>copy([...lessons.slice(1),lessons[1]]));
for(const col of [0,1,5,13,14,15]){
 assert.throws(()=>copy(lessons.with(0,lessons[0].with(col,9999999999))));
}
const side=p=>p>=5000;
for(const f of [...data.fresh,...data.replay]){
 const expected=records.filter(v=>v.id===f.id);
 for(let k=1;k<=expected.length;k++){
  assert.deepEqual(infer(fixed,{...f,checks:f.checks.slice(0,k)}),expected.slice(0,k));
 }
}
for(const r of records){
 const {x,answer:a,id,j}=r;
 const old=earlier.find(v=>v.id===id&&v.j===j);
 assert.deepEqual(old.x,x.slice(0,13));assert.equal(old.answer[2],a[19]);
 assert.equal(a[3],old.answer[3]);assert.equal(a[1],old.answer[1]);
 assert.deepEqual(predict(model,x),a);
 const locked=original.decisions.find(v=>v.id===id&&v.j===j);
 if(!locked){assert.equal(a[4],5);assert.equal(a[2],a[3])}
 else{
  assert.equal(a[4],Number(locked.dissent)+2*Number(locked.history));
  const seen=evidence(model,x).near.filter(v=>side(v[4])!==!!v[7]).map(v=>v[0]);
  assert.deepEqual(seen,locked.seen);
 }
 // Flip all unavailable labels and withhold every row of this subject.
 const hidden=v=>v[13]===id||v[14]+86400>=x[14];
 assert.deepEqual(predict(copy(lessons.filter(v=>!hidden(v))),x),a);
 assert.deepEqual(predict(copy(lessons.map(v=>hidden(v)?v.with(15,1-v[15]):v)),x),a);
 assert.deepEqual(predict(copy(lessons.toReversed()),x),a);
 for(let k=0;k<x.length;k++){
  for(const invalid of [-1,NaN,null,'0',0.5,Infinity])assert.deepEqual(predict(model,x.with(k,invalid)),[0]);
 }
 for(const k of [5,6]){
  const absent=predict(model,x.with(k,0));
  assert.equal(absent[4],locked?4:5);
  assert.equal(absent[2],x[3]);
 }
}
const first=lessons[0],end=first[14]+86400;
const one=copy([first]);
const query=first.slice(0,15).with(13,443322);
for(let t of [-1,0,1])assert.equal(evidence(one,query.with(14,end+t)).near.length,Number(t===1));
assert.equal(evidence(one,first.slice(0,15).with(14,end+1)).earlier.length,0);
let trials=0;
for(const p of [0,1,2499,2500,4999,5000,5001,7499,7500,9999,10000]){
 for(const cap of [p,10000])for(const floor of [0,p])for(const d of [0,1,2499,2500,9000])
 for(const h of [0,1,2499,2500,9000])for(let n=0;n<=23;n++)for(let k=0;k<=n;k++){
  const [q,raw,veto]=protect(p,cap,floor,d,h,n,k);
  assert.ok(q>=floor&&q<=cap&&Math.abs(q-p)<=2500);
  assert.ok(side(p)?q<=p:q>=p);
  assert.equal(Boolean(veto),q!==raw);
  if(side(q)!==side(p)){
   assert.ok(k>=2&&k*2>n);
   assert.equal(side(protect(p,cap,floor,0,h,n,k)[0]),side(q));
  }
  trials++;
 }
}
assert.equal(protect(6000,8000,0,5000,2000,3,2)[0],3500);
assert.equal(protect(6000,8000,0,5000,0,3,2)[0],5000);
assert.equal(protect(4000,8000,0,0,1000,3,2)[0],5000);
assert.equal(protect(4000,8000,0,0,1000,4,2)[0],4999);
console.log('Verified chronological independence, matching, missing data and',trials,'guard cases.');
