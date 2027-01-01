import assert from 'node:assert/strict';
import {predict,query,fit,split} from '../timing107/model.mjs';
import {build} from '../timing107/source.mjs';
import {train,infer} from '../timing107/train.mjs';
import data from '../timing107/input.json' with {type:'json'};
import lock from '../timing107/lock.json' with {type:'json'};
import records from '../timing107/records.json' with {type:'json'};
import events from '../event106/records.json' with {type:'json'};
assert.deepEqual(build(),data);assert.deepEqual(train(),lock);
const m=lock.model;
assert.deepEqual(m[0],[2,370,81,1698,132]);assert.equal(m.length,43);
assert.deepEqual(split([1,100,0]),[0,1,1,2]);
assert.deepEqual(split([...Array(10).fill(9),...Array(10).fill(25)]),[15,9,25,20]);
assert.deepEqual(split([...Array(10).fill(1),...Array(10).fill(4),...Array(10).fill(16)]),[2,1,4,30]);
assert.deepEqual(fit([[0,0,0,0]])[0],[48,0,1,1,0]);
for(const v of [[],[[3,-1,0,0]],[[2,1,0,4]],[[3,1,1,48]],[[1,2,1,1,43200]]])assert.throws(()=>fit(v));
const h=1666800;
for(const x of [null,[],[5000,0,0,h,0],[5000,0,0,h,1,1],[7,0,1,h,0,0],[7,0,1,h,2,3,1],
 [0,1,3,h,1,h+1],[10001,0,1,h,0,5],[1,0,43200,h,0,43200],[1.2,0,0,h,0,1]])assert.deepEqual(predict(m,x),[0]);
let cases=0;
for(const f of [...data.fresh,...data.replay]){
 const rows=records.filter(v=>v.id===f.id);
 assert.deepEqual(infer(lock,f),rows);
 for(const [i,r] of rows.entries()){
  const {x,answer}=r;
  assert.deepEqual(infer(lock,{...f,checks:f.checks.slice(0,i+1)}),rows.slice(0,i+1));
  const old=events.find(v=>v.key===f.checks[i].previous);
  assert.equal(answer[5],old.answer[1]);
  assert.ok(answer[1]>=old.answer[1]&&answer[1]<=x[0]);
  assert.equal(predict(m,query(x,x[2],x[2]))[2],0);
  assert.equal(predict(m,query(x,x[2],x[3]))[2],answer[1]);
  let last=0;
  const knots=m.slice(1).flatMap(a=>[-3601,-3600,-3599,3599,3600,3601].map(b=>a[1]+b));
  for(const t of [...new Set(knots.concat(Array.from({length:1441},(_,j)=>j*60+x[2])))].sort((a,b)=>a-b)){
   if(t<x[2]||t>x[3])continue;
   const result=predict(m,query(x,x[2],t));
   assert.ok(result[2]>=last&&result[2]<=answer[1]);last=result[2];cases++;
  }
 }
}
for(let n=2;n<=47;n++)for(const d of [0,370,371]){
 const q=predict(m,[7257,0,43199,h,n,h,...Array(n-1).fill(d)]);
 assert.equal(q[3],d<=370?1:n);assert.equal(q[2],q[1]);
}
console.log('Verified',cases,'timing points, immutable prefixes, both sides of the grouping boundary and 50 Lab records.');
