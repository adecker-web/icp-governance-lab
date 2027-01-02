import assert from 'node:assert/strict';
import {simulate,analyze,holderStats,compare,sustained,sweep,presets} from '../behavior117/model.mjs';
import lock from '../behavior117/lock.json' with {type:'json'};
import history from '../behavior117/history.json' with {type:'json'};
import panel from '../behavior117/panel.json' with {type:'json'};
import results from '../behavior117/results.json' with {type:'json'};
const {paths}=lock;
assert.deepEqual(analyze(paths,panel,history),results);
assert.deepEqual(results.runs.map(r=>sustained(r.curve)),[2,7,12]);
for(const v of [[],[0],[8,0,0,0,0,0],[0,0,0,0,0,10001],[0,1.3,0,0,0,0],[0,0,0,0,0,-1],[0,0,0,20001,0,0]]){
 assert.throws(()=>simulate(paths,v));assert.throws(()=>sweep(paths,v));
}
for(const edit of [g=>g.pop(),g=>g[0][0][1]++,g=>g[2][3][8]++,g=>g[1][1][3]++,g=>g[0][5][4]++,g=>g[0][1][6]=0]){
 const g=structuredClone(panel.stats);edit(g);assert.throws(()=>compare(g));
}
for(const edit of [h=>h.rows.pop(),h=>h.missing.pop(),h=>h.rows[44][3]+=5,h=>h.rows[2][0]=h.rows[1][0],h=>h.missing[0][0]=h.rows[7][0]]){
 const h=structuredClone(history);edit(h);assert.throws(()=>holderStats(h));
}
let pairs=0;
for(let i=0;i<8;i++)for(const [,a,b,c,d] of presets){
 const start=[i,a,b,c,d,0];
 const rows=simulate(paths,start),liquid=simulate(paths,[i,a,b,c,d,10000]);
 for(let j=0;j<20;j++){
  const r=rows[j],bound=r[6];
  assert.deepEqual(r.slice(0,7),liquid[j].slice(0,7));
  assert.equal(liquid[j][7],paths[i][j][5]);
  if(bound>=0)assert.equal(simulate(paths,[i,bound,b,c,d,0])[j][5],1);
  if(bound<10000)assert.notEqual(simulate(paths,[i,bound+1,b,c,d,0])[j][5],1);
  for(let k=1;k<=4;k++){
   const next=[...start];next[k]++;
   assert(simulate(paths,next)[j][4]<=r[4]);
  }
  pairs++;
 }
}
const test=Array.from({length:8},()=>Array(20).fill([100,99,2,1,1,0]));
assert.deepEqual(simulate(test,[0,5000,0,0,0,0])[0].slice(4,7),[0,0,4999]);
assert.equal(simulate(test,[0,4999,0,0,0,0])[0][5],1);
assert.equal(simulate(test,[0,5001,0,0,0,0])[0][5],-1);
assert.equal(sustained([[0,0,0,0,0,1],[0,0,0,0,0,0]]),0);
console.log('Checked',pairs,'policy-year boundaries, offers, ties, monotonicity, gaps and invalid inputs');

// A gap, a reported zero, and a late entry must have different effects.
const {panel:buildPanel}=await import('../behavior117/panel.mjs');
const {utc,iso}=await import('../effects116/daily.mjs');
const day=i=>iso(utc('2026-07-15')+i*86400),days=new Map();
const groups=[{keys:['early'],from:day(0),until:day(30)},{keys:['early','later'],from:day(15),until:day(45)}];
for(let j=-56;j<150;j++){
 const values=[['early',10,j>=0&&j<45?5:10],['later',4,j>=15&&j<45?2:4]];
 if(j!==5)values.push(['gap',20,20]);
 if(j!==-30)values.push(['late-entry',40,40]);
 values.push(['zero',j===0?0:10,0]);
 days.set(day(j),values);
}
const trial=buildPanel(days,groups);
assert.equal(trial.omitted,1);
assert.deepEqual(trial.stats.map(g=>g[5][0]),[1,3,2]);
assert.deepEqual(trial.stats[0][5].slice(6),[1500,1500,45,0]);
assert.deepEqual(trial.stats[1][5].slice(2,6),[448,1,1,1]);
assert.equal(trial.stats[1][5][9],560);
const report=compare(trial.stats);
assert.deepEqual(report[2][5].slice(0,5),[2,0,1,298,1]);
assert.equal(report[2][5][6],Math.round(10000 * 4490 / 4500));
assert.equal(report[1][2][9],0);
assert.equal(report[1][5][9],30);
days.delete(day(14));assert.throws(()=>buildPanel(days,groups));
console.log('Synthetic provider cohort, overlapping reductions, later entry and missing-day checks passed');
