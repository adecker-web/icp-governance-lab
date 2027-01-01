import assert from 'node:assert/strict';
import {notes,retrieve,relatives,earlier,training,packet,linked} from '../evidence101/memory.mjs';
import {disputed,predict,fit,valid} from '../evidence101/model.mjs';
import {decide} from '../evidence101/records.mjs';
import {end,marks} from '../survival98/model.mjs';
import fixed from '../evidence101/lock.json' with {type:'json'};
import records from '../evidence101/records.json' with {type:'json'};
import report from '../evidence101/report.json' with {type:'json'};
import archive from '../survival98/input.json' with {type:'json'};
import history from '../survival98/training.json' with {type:'json'};
import prior from '../bounded100/report.json' with {type:'json'};
const inputs=[...archive.fresh,...archive.replay],w=fixed.trained.robust.w;
assert.deepEqual(training(),fixed.data);
assert.deepEqual(fit(fixed.data.lessons),fixed.trained.robust);
assert.ok(fixed.trained.robust.worst<fixed.trained.nominal.worst);
assert.equal(fixed.data.n,129);assert.equal(fixed.data.lessons.length,12);
assert.throws(()=>fit([]));assert.throws(()=>fit([[2,1,5000,0,4999,5000,1,1,1,1]]));
for(const mark of marks){
 const ns=BigInt(mark)*1000000000n;
 assert.equal(earlier(null,mark),false);
 assert.equal(earlier(String(ns),mark),false);
 assert.equal(earlier(String(ns+1n),mark),false);
 if(mark)assert.ok(earlier(String(ns-1n),mark));
}
for(const r of records){
 const a=inputs.find(v=>v.id===r.id),j=r.j;
 const ctx=retrieve(notes,a,j);
 assert.deepEqual(ctx,r.evidence.context);
 assert.deepEqual(ctx,retrieve(notes,a,j,history.toReversed()));
 for(const [,t,id,h] of ctx.memory){
  assert.ok(h<a.t&&t<h&&!linked(notes.get(id),notes.get(a.id)));
 }
 assert.deepEqual(predict(w,r.x),r.answers[0]);
 if(!disputed(r.x))assert.equal(r.x[1],r.answers[0][1]);
 assert.equal(r.answers[0][2],r.x[2]);
}
const f=inputs.find(a=>a.id===144740),rel=relatives(notes,f);
assert.ok(rel.peers.some(v=>v[0]==='parent')&&rel.peers.some(v=>v[0]==='child'));
const late=new Map(notes),id=f.peers[0];
late.set(id,{...notes.get(id),filed:f.t});assert.throws(()=>relatives(late,f));
late.delete(id);assert.throws(()=>relatives(late,f));
assert.throws(()=>relatives(notes,{...f,peers:[]}));
assert.throws(()=>relatives(notes,{...f,peers:[id,id]}));
assert.throws(()=>packet(notes,f,0,1,[5000,0],[4999,5000,5001,4998]));
const hist=history.find(a=>a.x[1]===f.x[1]&&!linked(notes.get(a.id),notes.get(f.id)));
const tie={...hist,t:f.t-end(hist.x[2])};
assert.equal(retrieve(notes,f,0,[tie]).memory.length,0);
assert.equal(retrieve(notes,f,0,[{...tie,t:tie.t-1}]).memory.length,1);
assert.equal(retrieve(notes,f,0,[{...tie,t:tie.t-1}]).vote,0);
const a=prior.rows.find(v=>v.id===f.id),v=a.rows[2],r=records.find(o=>o.id===f.id&&o.j===2);
const test=(obj,item)=>decide(fixed,notes,f,obj,item,r.evidence.trace,r.evidence.upstream);
assert.deepEqual(test(a,v),r);
assert.throws(()=>test({...a,peer:null},v));
assert.throws(()=>test(a,{...v,value:[1,0]}));
assert.throws(()=>test({...a,t:a.t+1},v));
assert.equal(report.rows.length,23);assert.equal(report.all.checks,94);
assert.deepEqual(report.failed,['fresh by vs equal']);
assert.ok(!report.promote&&!report.voting&&report.status==='reject');
const pts=[0,1,4509,4510,4999,5000,5001,5490,5500,9999,10000];
let count=0;
for(const p of pts)for(const q of pts.filter(v=>v<=p))for(const lo of [0,4999,5000])for(const hi of [5000,10000]){
 for(let code=0;code<54;code++){
  const x=[2,p,q,lo,hi,code%3,Math.floor(code/3)%3,Math.floor(code/9)%3,code%2];
  const [ok,y,next]=predict(w,x);
  if(!valid(x)){assert.equal(ok,0);continue}
  assert.ok(ok&&next===q&&q<=y&&y<=10000&&Math.abs(y-p)<=490&&y>=Math.min(lo,p)&&y<=Math.max(hi,p));
  if(lo===5000)assert.equal(y,p);
  count++;
 }
}
console.log('Checked memory chronology, family separation, delayed inputs and',count,'valid boundary cases.');
