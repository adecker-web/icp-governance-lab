import assert from 'node:assert/strict';
import {notes} from '../evidence101/memory.mjs';
import {fit,predict} from '../joint104/model.mjs';
import {snapshot,continuity,lesson,build} from '../joint104/source.mjs';
import fleet from '../joint104/fleet.json' with {type:'json'};
import prior from '../direction103/input.json' with {type:'json'};
import data from '../joint104/input.json' with {type:'json'};
import fixed from '../joint104/lock.json' with {type:'json'};
import records from '../joint104/records.json' with {type:'json'};
assert.deepEqual(build(),data);
assert.deepEqual(fit(data.train.map(r=>r.code)),fixed.model);
const call=x=>predict(fixed.model,x);
for(const r of records)assert.deepEqual(call(r.x),r.answer);
for(const x of [[],[1,2],[0,1,2,5000,5001,0,0],[0,1,1,9000,7000,28,20],[2,1,1,300,0,1,0],
 [0,0,1,300,0,2,1],[0,1,1,10000,0,-1,2],[0,1,1,10000,0,1.5,2]])assert.deepEqual(call(x),[0]);
for(const row of [[0,0,2,1,1,1,1,1],[0,0,0,0,1,3,3,3],[2,1,3,3,3,3,3,3]])assert.throws(()=>fit([row]));
const timeline=self=>lesson({id:1,x:[0,0,2,1],t:1,self}).code.slice(2);
assert.deepEqual(timeline(null),[0,0,0,0,0,0]);
assert.deepEqual(timeline('86400000000000'),[1,2,2,2,3,3]);
assert.deepEqual(timeline('86399999999999'),[2,2,2,3,3,3]);
assert.deepEqual(timeline('0'),[2,3,3,3,3,3]);
const seeds=Array.from({length:47},(_,i)=>({key:String(i),state:{revision:'a'}}));
const updates=['999999999','1000000000','1000000001'].map((ns,i)=>({key:String(i),ns,state:{revision:'b'}}));
assert.equal(snapshot(seeds,updates,1).filter(v=>v[1]==='b').length,1);
assert.throws(()=>snapshot(seeds.slice(1),updates,1));
const f=prior.replay.find(a=>a.id===144946);
const evidence=continuity(f,notes,fleet[f.id]);
assert.equal(evidence.active.length,38);
const priorId=evidence.matches[0][0];
for(const patch of [{filed:f.t},{filed:notes.get(f.id).filed-86400},{base:''},{text:'GuestOS other changes. Core. enable feature'}]){
 const idx=new Map(notes);idx.set(priorId,{...notes.get(priorId),...patch});
 assert.equal(continuity(f,idx,fleet[f.id]).active.length,0);
}
let count=0;
for(const p of [0,1,4000,4999,5000,5001,9999,10000])for(const q of [0,Math.floor(p/2),p])
 for(let j=0;j<6;j++)for(let b=0;b<=47;b++){
  let last=[10000,10000];
  for(let a=0;a+b<=47;a++){
   const [ok,d,t,later,none,P,Q,only,soon]=call([0,1,j,p,q,a,b]);
   assert.ok(ok&&0<=t&&t<=d&&d<=10000&&t+later+none===10000&&t<=Q&&d<=P&&d<=last[0]&&t<=last[1]);
   if(!a)assert.deepEqual([d,t,only,soon],[P,Q,p,q]);
   last=[d,t];count++;
  }
 }
console.log(count,'joint probability and monotonicity cases passed');
