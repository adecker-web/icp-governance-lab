import assert from 'node:assert/strict';
import {market} from '../counsel111/market.mjs';
import {burn,learn} from '../counsel111/lessons.mjs';
import {combine,bank,packet as encode,predict} from '../counsel111/model.mjs';
import {review,steer,graph} from '../counsel111/policy.mjs';
import {scenarios,seats,packet} from '../counsel111/game.mjs';
import a from '../counsel111/activations.json' with {type:'json'};
import data from '../dissent110/input.json' with {type:'json'};
import rows from '../counsel111/records.json' with {type:'json'};
import lock from '../counsel111/lock.json' with {type:'json'};
const m=lock.head,training=learn();
assert.deepEqual(m,training.head);
assert.equal(new Set(lock.selected.map(r=>r[0])).size,30);
assert.ok(lock.selected.every(([i])=>i<a.trainPairs));
assert.deepEqual(training.market,lock.market);
for(let t=30;t<burn.length;t++)assert.deepEqual(market(burn.slice(0,t+1)).at(-1),lock.market[t-30]);
let checks=0;
for(const p of [0,2499,4999,5000,5001,7500,10000])for(const q of [0,p,4999,5000,10000]){
 for(const n of [1,10,1272])for(let k=0;k<=n;k++)for(const z of [0,1,4999,5000,10000]){
  const v=Math.max(p-2500,Math.min(p+2500,z));
  const [x]=combine(p,q,v,v,v,k,n);
  assert.ok(Math.abs(x-p)<=2500);
  if((p>=5000)!==(x>=5000))assert.ok((q>=5000)!==(p>=5000)&&10*k>=9*n);
  checks++;
 }
}
for(const r of rows){
 assert.deepEqual(r.answer,predict(lock.model,r.x));
 const x=r.x.slice(0,15);
 const perturbed=data.archive.map(v=>v[13]===r.id||v[14]+86400>=x[14]?v.with(15,1-v[15]):v);
 // Editing the outcome portion of every unavailable lesson cannot change the packet.
 const b=bank0();
 const models=b.models.map(model=>model.map((row,i)=>i<=model[0][0]?row:
    row.with(7,perturbed[i-model[0][0]-1][15])));
 assert.deepEqual(encode({...b,models},x),r.x);
 const changed=b.models[0].map((row,i)=>i<=b.models[0][0]?row:row.with(1,x[14]));
 const clean=[...changed.slice(0,changed[0][0]+1)];
 assert.deepEqual(encode({models:[changed],ids:b.ids},x),encode({models:[clean],ids:b.ids},x));
}
function bank0(){return bank0.value??=bank(data)}
for(const z of [-m.norm,-1,0,1,m.norm,2*m.norm,1e10]){
 assert.equal(steer(m,z,true)[2],0);assert.equal(steer(m,z,false)[2],Number(z>=0));
}
for(const h of [a.hidden[0],a.hidden.at(-1),Array(576).fill(0),Array(576).fill(2048)]){
 for(const [,x,p,reason] of scenarios){
  const r=review(m,x,h,p);
  if(reason){assert.equal(r[1],reason);assert.equal(r[4],0)}
  // Reviewer renaming and reordering preserve all graph signals.
  const perm=[0,1,2,3,4,5].flatMap(i=>x.slice(12+7*i,19+7*i).reverse().map(v=>i<5&&v?v+7:v));
  assert.deepEqual(review(m,[...x.slice(0,12),...perm],h,p),r);
 }
 for(const bad of [[],seats.with(1,-1),seats.with(11,1),seats.with(53,3)])assert.deepEqual(review(m,bad,h,packet),[0]);
}
assert.deepEqual(graph(seats),[4,1,1,5,4,0,1,1]);
console.log(checks,'reversal checks, 50 time exclusions, 259 chronological burn fits, panel and steering checks passed.');
