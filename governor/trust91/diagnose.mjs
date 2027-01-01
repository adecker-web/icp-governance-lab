// Descriptive follow-up only. The rule and acceptance criteria stay frozen.
import assert from 'node:assert/strict';
import {save} from './io.mjs';
import {choose} from './model.mjs';
import features from '../experts90/input.json' with {type:'json'};
import outcomes from '../experts90/independent.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import locked from './lock.json' with {type:'json'};
import scores from './report.json' with {type:'json'};

const all={};
for(const [group,g] of Object.entries(scores.groups)){
 const cases=Array.from({length:10},(_,index)=>({index,n:0,positive:0,over90:0,overUnguarded:0}));
 for(const r of features[group]){
  const p=locked.rows.find(x=>x.id===r.id).days;
  const truth=outcomes.labels.find(x=>x.id===r.id).y;
  for(const [d,,s] of r.days){
   const f=p[d],k=choose(model,s,f.slice(2,6))[0][2],cell=cases[k];
   const error=j=>(f[j]-truth[d]*10000)**2;
   cell.n++;cell.positive+=truth[d];
   cell.over90+=error(6)-error(9);cell.overUnguarded+=error(8)-error(9);
  }
 }
 const advantage=k=>g.daily.results[k].loss-g.daily.results.guarded.loss;
 assert.deepEqual(cases.map(t=>t.n),g.counts);
 assert.equal(cases.reduce((n,t)=>n+t.over90,0),advantage('phase90'));
 assert.equal(cases.reduce((n,t)=>n+t.overUnguarded,0),advantage('unguarded'));
 const reversal={};
 for(const [method,idx] of [['phase90',6],['age',3],['unguarded',8]]){
  const net=advantage(method);
  reversal[method]=g.paired.filter(x=>Math.sign(net-x.loss[idx]+x.loss[9])!==Math.sign(net)).map(x=>x.id);
 }
 const cell=cases[3],other=(advantage('phase90')-cell.over90)/((g.daily.n-cell.n)*1e8);
 all[group]={cases,reversal,over90ExcludingLateHighDisagreement:other};
 console.log(group,cell,'remaining advantage',other,'single omissions changing rank',reversal);
}
save('diagnostics',all);
