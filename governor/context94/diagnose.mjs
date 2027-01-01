// Descriptive only. These labels never feed the deployed policy.
import assert from 'node:assert/strict';
import {save} from './io.mjs';
import {why} from './model.mjs';
import data from './input.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import labels from '../adoption93/independent.json' with {type:'json'};
import report from './report.json' with {type:'json'};
const result={};
for(const k of ['fresh','replay']){
 const cases=[];
 for(const {id,d,x} of data[k]){
  if(d<0)continue;
  const {delay,answer}=fixed.rows.find(r=>r.id===id);
  const y=labels.labels.find(r=>r.id===id).active;
  const le=(p)=>(p-10000*y)**2;
  const [, ,prior,raw,chosen]=delay;
  const reasons=why(answer[0][5]);
  cases.push({id,y,prior,raw,chosen,reasons,request:x[8],gain:le(prior)-le(chosen),fallbackCost:le(chosen)-le(raw)});
 }
 const g=report.groups[k],held=cases.filter(r=>r.reasons.length);
 const net=cases.reduce((s,r)=>s+r.gain,0);
 const cost=held.reduce((s,r)=>s+r.fallbackCost,0);
 assert.equal(net,g.delay.results.adoption93.loss-g.delay.results.guarded.loss);
 assert.equal(cost,g.delay.results.guarded.loss-g.delay.results.raw.loss);
 const fixedMiss=held.filter(r=>r.raw<5000&&r.chosen>=5000&&r.y).map(r=>r.id);
 const restoredFalse=held.filter(r=>r.raw<5000&&r.chosen>=5000&&!r.y).map(r=>r.id);
 const reversals=cases.filter(r=>net*(net-r.gain)<0).map(r=>r.id);
 const withRequest=cases.filter(r=>r.request>0).length;
 console.log(k,{fixedMiss,restoredFalse,reversals,withRequest});
 result[k]={fixedMiss,restoredFalse,reversals,withRequest,cases};
}
save('diagnostics',result);
