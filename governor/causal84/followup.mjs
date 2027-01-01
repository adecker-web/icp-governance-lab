// Independent accounting at each horizon, using the original field values.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual as same} from 'node:util';
import {days,replay} from './effect.mjs';
import {save} from './io.mjs';
import lock from './lock.json' with {type:'json'};
import history from './history.json' with {type:'json'};
import report from './report.json' with {type:'json'};
const writes=Object.groupBy(JSON.parse(readFileSync('build/78/writes.json')),v=>v.key);
const through=BigInt(history.through);
const rows=days.map(d=>({days:d,immature:0,deleted:0,missing:0,complete:0,retained:0,unbroken:0}));
for(const [i,[,idx,version,time]] of lock.inputs.entries()){
 const [kind,key]=lock.fields[idx].split('/');
 const field=s=>kind==='guest'?s.revision:kind==='members'?s.members:[s.old,s.next,s.fraction];
 const stream=writes[key],start=stream.findIndex(r=>r.v===version);
 assert.ok(start>=0&&stream[start].ns===time);
 const target=field(stream[start].state),results=replay(history.packets[i]);
 for(const [h,row] of rows.entries()){
  const end=BigInt(time)+BigInt(row.days)*86400000000000n;
  if(end>=through){row.immature++;assert.ok(!results[h]);continue}
  const later=stream.slice(start+1).filter(w=>BigInt(w.ns)<=end);
  const gap=later.find(w=>!w.state||!field(w.state));
  if(gap){if(gap.digest===null)row.deleted++;else row.missing++;assert.ok(!results[h]);continue}
  const sequence=[target,...later.map(w=>field(w.state))];
  const retained=Number(same(sequence.at(-1),target)),unbroken=Number(sequence.every(v=>same(v,target)));
  assert.deepEqual(results[h].slice(0,2),[retained,unbroken]);
  row.complete++;row.retained+=retained;row.unbroken+=unbroken;
 }
}
for(const [j,v] of rows.entries()){
 const r=report.scores[j];assert.equal(v.immature+v.deleted+v.missing,r.censored);
 assert.equal(v.complete,r.n);assert.equal(v.retained,r.targets[0].count);assert.equal(v.unbroken,r.targets[1].count);
}
save('followup',rows);
