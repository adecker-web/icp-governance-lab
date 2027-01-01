import assert from 'node:assert/strict';
import {cells,project,methods,keys,valid,states,rateKeys,read,raw} from './model.mjs';
import {save} from './io.mjs';
import notes from './notes.json' with {type:'json'};
import training from './training.json' with {type:'json'};
const matrix=(n,k)=>Array.from({length:n},()=>Array(k).fill(0));
export function fit(data=training){
 const documents=project(notes),rates=[],heads=[],bounds=[];
 const m={documents,rates,heads,bounds};
 for(const [g,labels] of states.entries()){
  const [fit,update,cal]=data.map(a=>a.filter(r=>r[2][0]===g));
  const k=labels.length;
  for(const [,,x,y] of [...fit,...update,...cal])assert.ok(valid(x)&&Number.isInteger(y)&&y>=0&&y<k);
  const counts=matrix(75,k);rates.push(counts);
  for(const [,,x,y] of fit)for(const key of rateKeys(x))counts[key][y]++;
  function learn(kind){
   const weights=matrix(cells,k);
   function pass(rows,feedback){
    for(const [,,x,y] of rows){
     const ids=keys(x,documents,kind),p=read(weights,ids,counts[0]);
     const factor=feedback&&p.indexOf(Math.max(...p))!==y?2:1;
     const step=p.map((v,j)=>Math.trunc(factor*((y===j?10000:0)-v)/(feedback?2600:1300)));
     for(const i of ids)for(let j=0;j<k;j++)weights[i][j]+=step[j];
    }
   }
   pass(fit,false);pass(fit,false);
   if(kind!==2)pass(update,true);
   return weights;
  }
  heads.push([0,1,2,3].map(learn));
  const scores=cal.map(([,,x,y])=>({y,p:raw(m,x)}));
  bounds.push(methods.map((_,j)=>labels.map((_,h)=>{
   const a=scores.filter(r=>r.y===h).map(r=>10000-r.p[j][h]).sort((a,b)=>a-b);
   return a[Math.ceil(.9*(a.length+1))-1]??10000;
  })));
 }
 return m;
}
if(import.meta.main){
 const m=fit();save('model',m);console.log('Parameters',cells,'thresholds',m.bounds.map(a=>a[0]));
}
