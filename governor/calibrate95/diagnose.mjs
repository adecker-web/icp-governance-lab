// Descriptive checks after scoring. These do not change a prediction or promotion criterion.
import assert from 'node:assert/strict';
import {save} from './io.mjs';
import data from './input.json' with {type:'json'};
import truth from '../adoption93/independent.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import report from './report.json' with {type:'json'};

export function diagnose(k){
 const g=report.groups[k];
 const cases=data[k].filter(r=>r.d>=0).map(({id,x})=>{
  const {delay,answer}=fixed.rows.find(v=>v.id===id);
  const {active}=truth.labels.find(v=>v.id===id);
  const [,weight,blend,prob,hold,diag]=answer[0];
  const delta=delay.map(p=>(p-10000*active)**2);
  return {id,active,delay,weight,correction:prob-blend,hold,diag,priorFlags:x[5],
   gain:delta[2]-delta[4],correctionGain:delta[3]-delta[4]};
 });
 const yes=cases.filter(r=>r.active),no=cases.filter(r=>!r.active);
 const total=cases.reduce((a,r)=>a+r.gain,0);
 assert.equal(g.delay.results.guarded94.loss-g.delay.results.calibrated.loss,total);
 const reversals=cases.filter(r=>Math.sign(total-r.gain)!==Math.sign(total)).map(r=>r.id);
 const profiles=Object.fromEntries(fixed.methods.map((m,j)=>{
  const mean=a=>a.reduce((s,r)=>s+r.delay[j],0)/a.length/10000;
  const diffs=yes.flatMap(a=>no.map(b=>a.delay[j]-b.delay[j]));
  const wins=diffs.filter(d=>d>0).length,ties=diffs.filter(d=>d===0).length;
  return [m,{active:mean(yes),inactive:mean(no),pairs:diffs.length,wins,ties,auc:(wins+0.5*ties)/diffs.length}];
 }));
 const benefit=rows=>rows.filter(r=>r.correctionGain>0).length;
 return {profiles,reversals,correctionHelped:{active:benefit(yes),inactive:benefit(no)},cases};
}
if(import.meta.main){
 const groups={fresh:diagnose('fresh'),replay:diagnose('replay')};
 for(const [k,v] of Object.entries(groups))console.log(k,v.profiles.blend,v.profiles.calibrated,v.reversals,v.correctionHelped);
 save('diagnostics',{postHoc:true,groups});
}
