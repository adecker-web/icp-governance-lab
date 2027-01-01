import assert from 'node:assert/strict';
import {signals,build,frame} from '../event106/source.mjs';
import {predict,fit} from '../event106/model.mjs';
import {train,infer} from '../event106/train.mjs';
import {notes} from '../evidence101/memory.mjs';
import origins from '../survival98/input.json' with {type:'json'};
import paths from '../transfer105/paths.json' with {type:'json'};
import ledger from '../transfer105/records.json' with {type:'json'};
import data from '../event106/input.json' with {type:'json'};
import fixed from '../event106/lock.json' with {type:'json'};
import keys from '../stall89/keys.json' with {type:'json'};
import records from '../event106/records.json' with {type:'json'};
import {ns} from '../stall89/data.mjs';
assert.deepEqual(train(),fixed);assert.deepEqual(build(),data);
assert.deepEqual(fixed.model,[[1,8,1,2]]);
assert.deepEqual(fit([[0,0,1],[1,1,0]]),[[1,0,0,48]]);
assert.deepEqual(fit([[3,2,1],[1,4,0]]),[[3,1,2,3]]);
for(const v of [[],[[2,48,0]],[[0,1,0]],[[0,0,2]],[[1,1.5,0]]])assert.throws(()=>fit(v));
for(const v of [null,[],[0,0,-1],[1.1,0,0],[1,0,1],[2,1,48],[10001,1,0]])assert.deepEqual(predict(fixed.model,v),[0]);
for(let p=0;p<=10000;p++){
 let prev=p;
 for(let b=0;b<=47;b++){
  const [ok,v,flag,trigger,f,naive]=predict(fixed.model,[p,2,b]);
  assert.equal(ok,1);assert.equal(flag,1);assert.equal(trigger,Number(b>=2));
  assert.ok(v>=0&&v<=prev&&naive<=v);assert.equal(v>=5000,(10000-p)*f<=p);
  assert.equal(predict(fixed.model,[p,1,b])[1],v);
  if(b<2)assert.equal(v,p);
  if(b>=5)assert.equal(v,prev);
  prev=v;
 }
}
const e={subject:[10,'a'],children:[[11,'b'],[12,'c']]},t=1;
const add=(i,stamp,k,revision)=>[String(stamp),i,keys[k],revision];
const a=add(1,ns(t),0,'b'),b=add(2,ns(t),1,'c'),repeat=add(3,ns(t)+1n,0,'c');
const at=rows=>signals(e,t,rows).out;
assert.deepEqual(at([repeat,b,b,a]),at([a,b]));
assert.equal(at([a,b])[1].at,t+1);
for(const n of [ns(t),ns(t+1)-1n,ns(t+1)])assert.equal(at([a,b,add(4,n,2,'a')]).length,0);
assert.equal(at([a,b,add(4,ns(t+1)+1n,2,'a')]).length,2);
assert.equal(at([add(1,ns(t)-1n,3,'b'),add(2,ns(t+43200)-1n,2,'b'),add(3,ns(t),2,'d')]).length,0);
for(const f of [...data.fresh,...data.replay]){
 const r=[...origins.fresh,...origins.replay].find(r=>r.id===f.id);
 const stream=paths.find(v=>v.id===r.id)?.stream??[],rows=records.filter(v=>v.id===r.id);
 for(const c of f.checks){
  const view=frame(notes,r,stream.filter(([s])=>BigInt(s)<ns(c.asOf)),ledger,c.asOf);
  assert.deepEqual(infer(fixed,view),rows.slice(0,c.j+1));
 }
}
console.log('Verified all 480,048 probability/breadth pairs, tie handling, distinct subnets and',records.length,'as-of prefixes.');
