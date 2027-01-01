// Descriptive attribution in the registered order. No tuning or selection.
import assert from 'node:assert/strict';
import {forecast,query} from './model.mjs';
import {save} from './io.mjs';
import model from './model.json' with {type:'json'};
import input from './input.json' with {type:'json'};
import report from './report.json' with {type:'json'};
import truth from './independent.json' with {type:'json'};
const stages=['prior','age','family','peers','repeat','request'];
const output={stages};
for(const [k,g] of Object.entries(report.groups)){
 const totals={daily:Array(6).fill(0),delay:Array(6).fill(0)};
 const groups=Array.from({length:3},()=>({n:0,positive:0,prior:0,intent:0}));
 for(const r of input[k]){
  const label=truth.labels.find(x=>x.id===r.id);
  r.days.forEach((_,d)=>{
   const x=query(r,d),v=forecast(model,x);
   for(const [task,offset,actual] of [['daily',1,label.y[d]],['delay',4,label.active]]){
    if(!v[offset])continue;
    const [p,family,full]=v[offset];
    const loss=a=>(a-actual*10000)**2;
    const probs=x[2]<2?[p,...v[offset+2].map(n=>Math.floor((p+2*n)/3))]:Array(6).fill(p);
    assert.equal(probs[2],family);assert.equal(probs[5],full);
    probs.forEach((a,i)=>totals[task][i]+=loss(a));
    if(task==='daily'&&x[2]<2){
     const group=groups[x[5]];group.n++;group.positive+=actual;group.prior+=loss(p);group.intent+=loss(full);
    }
   }
  });
 }
 for(const [t,values] of Object.entries(totals)){
  const ref=g[t].results;
  assert.equal(values[0],ref[t==='daily'?'guarded91':'restart89'].loss);
  assert.equal(values[2],ref.family.loss);assert.equal(values[5],ref.intent.loss);
  console.log(k,t,values.map(x=>(x/g[t].n/1e8).toFixed(6)).join(' '));
 }
 console.log(k,'direct request counts and arrival days',groups.map(x=>[x.n,x.positive]));
 output[k]={totals,groups};
}
save('diagnostics',output);
