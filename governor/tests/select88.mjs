import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hash} from '../select88/io.mjs';
import {cohort,table,verifyIssue} from '../select88/forward.mjs';
import {forecast,serial,fit} from '../select88/model.mjs';
import {first,close,state,groups} from '../select88/panel.mjs';
import {grade,gate} from '../select88/grade.mjs';
import {lock,queries} from '../select88/lock.mjs';
import m from '../select88/model.json' with {type:'json'};
import manifest from '../select88/manifest.json' with {type:'json'};
import a from '../select88/panel.json' with {type:'json'};
import basis from '../select88/basis.json' with {type:'json'};
import decoder from '../select88/decoder.json' with {type:'json'};
import fixed from '../select88/lock.json' with {type:'json'};
import scores from '../select88/independent.json' with {type:'json'};
import retention from '../select88/retention.json' with {type:'json'};
import report from '../select88/report.json' with {type:'json'};
import {probes} from '../select88/controls.mjs';
assert.deepEqual([a.train,a.fresh,a.replay].map(v=>v.map(r=>r.id)),groups);
assert.deepEqual(fit(a.train,Buffer.from(basis.basis,'base64'),basis.residual),m);
assert.deepEqual(m.delta,decoder.weights.map(w=>w.delta));
assert.ok(m.delta[1].every(x=>Math.abs(x)<=128));
assert.equal(hash(serial(manifest.tag,m)),manifest.checkpoint);
assert.deepEqual(lock(),fixed);
assert.deepEqual(grade(scores,retention),report);
assert.ok(Object.values(report.candidates).every(r=>r.decision==='reject'&&!r.promote));
for(const r of [a.train,a.fresh,a.replay].flat()){
 assert.equal(close(r.filed)-first(r.filed),21*86400+25200);
 assert.ok(first(r.filed)>r.filed&&first(r.filed)-r.filed<=86400);
 assert.equal(queries(r).length,21);
 for(const q of queries(r)){
  const [h,initial,remaining,daily]=forecast(m,q);
  assert.equal(h[0],1);
  for(let i=0;i<4;i++){
   assert.ok(remaining[i]<=(q[3]?10000:initial[i]));
   assert.ok(daily[i]<=remaining[i]&&daily[i]<=h[3]);
   if(q[3])assert.equal(daily[i],h[3]);
  }
 }
}
assert.equal(first(18000),104400);
assert.equal(first(17999),18000);
assert.equal(state([200000000000000n],200000),0);
assert.equal(state([113600000000000n],200000),1);
assert.equal(state([113599999999999n],200000),2);
for(const x of [...probes.slice(0,10),[0,0,-1,0,0,0,0],[0,1.1,0,0,0,0,0],null])
 assert.deepEqual(forecast(m,x),[[0]]);
const mutate=structuredClone(scores);mutate.labels[0].daily[0]^=1;
assert.throws(()=>grade(mutate,retention));
assert.ok(gate({},retention,'free').reasons.includes('fresh.coverage'));
const panels=structuredClone(report.panels);
for(const p of Object.values(panels)){
 for(const t of ['daily','adoption','inactive'])p[t].loss.free=0;
}
const retained={free:retention.frozen};
assert.equal(gate(panels,retained,'free').decision,'hold for prospective evidence');
panels.replay.daily.loss.free=panels.replay.daily.loss.frozen;
assert.ok(gate(panels,retained,'free').reasons.includes('replay.daily.frozen'));
delete panels.replay.inactive;
assert.ok(gate(panels,{},'free').reasons.includes('retention'));
assert.ok(gate(panels,retained,'free').reasons.includes('replay.inactive.missing'));
const at=Date.parse(fixed.prospective.from)/1000;
const fake=i=>[145779+i,at+i,'elect','Example','','',{replica_version_to_elect:(i+10).toString(16).padStart(40,'0')}];
const raw=Array.from({length:23},(_,i)=>fake(i));
raw[0][1]=at-1;raw[2][6]=raw[1][6];
const chosen=cohort({lo:145779,rows:raw});
assert.equal(chosen.length,20);assert.equal(chosen[0].id,145780);assert.equal(chosen[1].id,145782);
const doc=chosen[0],values=[123,456,789],pred=table(doc,values);
assert.ok(pred.days.length===21&&pred.days.every(options=>options.length===3));
verifyIssue(doc,values,pred,doc.filed+1,null);
assert.throws(()=>verifyIssue(doc,values,pred,pred.origin,null));
assert.throws(()=>verifyIssue(doc,values,pred,doc.filed+2,BigInt(doc.filed+1)*1000000000n));
assert.throws(()=>verifyIssue(doc,values,{...pred,lock:''},doc.filed+2,null));
assert.equal(hash(readFileSync('select88/lock.json')),report.lock);
console.log('Phase 88 passed. Both updates isolated, 525 daily paths, time bounds, missing evidence and strict gates checked.');
