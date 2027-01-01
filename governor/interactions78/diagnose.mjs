// Follow-up only. Do not expand the registered execution window or replace missing endpoints.
import {isDeepStrictEqual as same} from 'node:util';
import assert from 'node:assert/strict';
import {save,load} from './io.mjs';
import {history} from './history.mjs';
import {span,ns} from '../transitions77/history.mjs';
import {index,before} from './grade.mjs';
import {cases,digest} from './predict.mjs';
import {analyze,explore} from './schedule.mjs';
import {pack} from './packets.mjs';
import {live} from './api.mjs';
import opening from './opening.json' with {type:'json'};
const stream=history(),p=load('predictions'),events=load('events'),fields=load('observations'),report=load('results');
const gaps=[],removed=[];
for(const [i,[id,exec,failed,h,near]] of events.entries()){
 const r=index.get(id),q=p.rows[i],b=before.get(id);
 if(q.exclude)continue;
 const history=stream.stream(r);
 if(h===-1){
  const row=history.findLast(w=>BigInt(w.ns)<=ns(r.filed+span));
  assert.equal(row.state,null);
  removed.push({id,deleted:row.v,ns:row.ns});
 }
 if(exec&&near.length===0){
  const delta=w=>Number(BigInt(w.ns)/1000000000n)-exec;
  const similar=history.filter(w=>BigInt(w.ns)>=ns(r.filed)&&w.state?.revision===r.args.replica_version_id)
   .sort((a,b)=>Math.abs(delta(a))-Math.abs(delta(b)));
  gaps.push({id,alreadySet:digest(b.value)===q.isolated,nearestSeconds:similar.length?delta(similar[0]):null,
   nearestVersion:similar[0]?.v??null,reached:h>=0&&digest(fields[h].value)===q.isolated});
 }
}
const groups=[],all=cases(),lab=await live(opening.id);
for(const q of all.filter(r=>r.pending.length)){
 const ids=[...q.pending,q.id],r=index.get(q.id),rows=ids.map(n=>index.get(n)),b=before.get(q.id);
 const {bundle,decode}=pack(b.value,rows),[paths]=await lab.explore([bundle]);
 assert.deepEqual(paths,explore(bundle));
 const summary=analyze(bundle,paths);
 const info={id:r.id,ids,labels:rows.map(x=>x.title),bundle,summary,beforeVersion:b.v,training:q.id<=141000};
 if(!info.training){
  const prior=events.find(e=>e[0]===ids[0]),target=events.find(e=>e[0]===r.id),a=fields[prior[4][0]],z=fields[target[4][0]];
  assert.equal(prior[4].length,1);assert.equal(target[4].length,1);
  assert.ok(prior[1]>r.filed&&prior[1]<target[1]);
  const actual=decode(summary.ordered),alone=decode(summary.alone);
  assert.deepEqual(z.value,actual);assert.ok(!same(z.value,alone));
  assert.deepEqual(decode(paths.find(v=>v[0]===1&&v[1]===1).slice(2)),a.value);
  const times=[prior[1],target[1]].map(t=>t-r.filed);
  const order=[...new Set([...b.value,...rows.flatMap(x=>[...x.args.node_ids_add,...x.args.node_ids_remove])])].sort();
  Object.assign(info,{times,versions:[b.v,a.v,z.v],aliases:order.map(n=>n.split('-')[0]),direct:ids.map(id=>load('direct').records.find(q=>q[0]===id)[1]),
    isolatedOnly:alone.filter(n=>!actual.includes(n)),observedOnly:actual.filter(n=>!alone.includes(n)),deadline:fields[target[3]].v});
  assert.ok(new Set(info.aliases).size===order.length);
  assert.deepEqual(fields[target[3]].value,a.value);
 }
 groups.push(info);
}
assert.equal(gaps.length,report.execution.noFieldChange);assert.equal(removed.length,report.missingAtHorizon);
save('diagnosis',{groups,gaps,removed});
