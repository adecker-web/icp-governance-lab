import assert from 'node:assert/strict';
import {fit,predict,joint,bounds} from '../paired102/model.mjs';
import {seenAt,edge,inputs,archive,outcome} from '../paired102/source.mjs';
import {mapEvents} from '../paired102/events.mjs';
import data from '../paired102/input.json' with {type:'json'};
import events from '../paired102/events.json' with {type:'json'};
import prior from '../evidence101/records.json' with {type:'json'};
import pool from '../survival98/input.json' with {type:'json'};
import {notes} from '../evidence101/memory.mjs';
import {ns} from '../stall89/data.mjs';
import {end} from '../survival98/model.mjs';
const arrivals=mapEvents(events);
assert.throws(()=>mapEvents(events.slice(1)));
assert.throws(()=>mapEvents(events.toReversed()));
assert.throws(()=>mapEvents([[events[0][0],-1],...events.slice(1)]));
assert.deepEqual(archive(arrivals),data.train);
const r=pool.fresh[0],e=edge(notes,r),key=e.child[1];
const at=t=>new Map([[key,[ns(t)]]]);
assert.equal(seenAt(at(r.t+1),key,r.t,r.t+1),null);
assert.equal(seenAt(at(r.t+1),key,r.t,r.t+1,true),String(ns(r.t+1)));
assert.throws(()=>seenAt(at(r.t-1),key,r.t,r.t));
assert.throws(()=>seenAt(new Map([[key,[ns(r.t+3),ns(r.t+1)]]]),key,r.t,r.t));
assert.throws(()=>edge(new Map([[r.id,notes.get(r.id)]]),r));
assert.throws(()=>inputs([{h:r.t}],notes,r,arrivals,prior));
assert.throws(()=>inputs([],notes,r,arrivals,[]));
const copies=[{h:r.t-1,e},{h:r.t-1,e:{...e,role:2}}];
assert.deepEqual(inputs(copies,notes,r,arrivals,prior)[0].x.slice(6),[1]);
const h=r.t+end(r.x[2]);
for(let mask=0;mask<4;mask++){
 const transition=new Map([[key,[ns(h)+BigInt(!(mask&2))]],[e.parent[1],[ns(h)+BigInt(!(mask&1))]]]);
 assert.equal(outcome(r,e,transition,notes).mask,mask);
}
const m=fit([[1,2,0,6],[1,2,0,6],[1,3,6,6],[1,3,6,6]]);
assert.equal(predict(m,[1,2,0,0,5000,0])[1],6000);
assert.equal(predict(m,[1,3,0,0,5000,4900])[1],4900);
assert.equal(predict(m,[1,2,0,0,9900,0])[1],10000);
assert.equal(predict(m,[1,2,0,0,5000,0,1])[5],1);
assert.equal(predict(m,[1,2,1,0,5000,0])[5],1);
assert.equal(predict(fit([[1,2,0,6],[1,2,6,6],[1,3,0,6],[1,3,6,6]]),[1,2,0,0,5000,0])[5],2);
assert.throws(()=>fit([[2,1,2,2]]));assert.throws(()=>fit([[1,3,7,0]]));
assert.throws(()=>fit(Array(53).fill([1,3,0,0])));
assert.deepEqual(joint([0,0,2,3],1,true).weights,[0,0,5,7]);
assert.deepEqual(joint([0,2,0,3],2,true).weights,[0,5,0,7]);
assert.equal(bounds([0,0,0,0]),null);
let count=0;
for(let n=1;n<=8;n++)for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++)for(let c=0;c<=n-a-b;c++){
 const cells=[a,b,c,n-a-b-c],v=bounds(cells);
 const effects=new Set();
 for(let bits=0;bits<(1<<n);bits++){
  let sum=0,i=0;
  for(const [k,size] of cells.entries())for(let j=0;j<size;j++,i++){
   const y=k%2,missing=(bits>>i)&1;
   sum+=k>=2?y-missing:missing-y;
  }
  effects.add(sum);count++;
 }
 assert.equal(Math.min(...effects),v.lower);assert.equal(Math.max(...effects),v.upper);
 assert.equal(effects.size,n+1);
}
console.log('Verified timing boundaries, exclusions, all four outcomes and',count,'counterfactual completions.');
