import assert from 'node:assert/strict';
import {audit,shortHorizon,range} from '../bounded100/diagnostic.mjs';
import {day} from '../bounded100/model.mjs';
import report from '../bounded100/report.json' with {type:'json'};
import diagnostic from '../bounded100/diagnostic.json' with {type:'json'};
const {rows}=report;
const result=shortHorizon(rows.toReversed());
assert.deepEqual(result,diagnostic.short);
assert.deepEqual(audit(rows),diagnostic.at12);
assert.equal(diagnostic.live,false);
assert.equal(diagnostic.registered,false);
assert.deepEqual(diagnostic.at12.reversals.map(v=>[v.id,v.deployed]),[[144832,0],[144946,0],[144948,1]]);
assert.deepEqual([result.included,result.n,result.crossed],[21,12,false]);
let last=-Infinity;
for(const b of result.trace){
 const members=rows.filter(r=>r.t===b.h-4*day);
 assert.deepEqual(b.id,members.map(r=>r.id));
 assert.ok(b.h-4*day>last);
 assert.equal(b.gain,members.reduce((s,r)=>s-r.excess[1],0));
 last=b.h;
}
for(const r of rows){
 const [min,max]=range(r);
 assert.deepEqual(range({...r,active:1-r.active,rows:null,excess:null}),[min,max]);
 assert.ok(min<=-r.excess[1]&&-r.excess[1]<=max);
}
const first=rows[0],later=[0,0,4*day,4*day+1].map((s,id)=>({...first,t:first.t+s,id}));
assert.deepEqual(shortHorizon(later).trace.map(v=>v.id),[[0,1],[3]]);
console.log('Verified the separate 12-hour diagnosis and 96-hour design on 12 batches, including simultaneous checks.');
