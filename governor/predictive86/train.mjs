import assert from 'node:assert/strict';
import {train,experts,clock,steps,readout,conformal,names,valid} from './model.mjs';
import data from './training.json' with {type:'json'};
import titles from './titles.json' with {type:'json'};
import {save} from './io.mjs';

// Forward selection. At each step choose the lowest summed squared error
// on the tuning interval for the any-change and four-state objectives.
export function learn(counts,group,text){
 const rows=data.tune.filter(row=>clock(row)===group).map(row=>{
  const x=row.slice(0,-1);assert.ok(valid(x));
  return {e:experts(counts,x),y:row.at(-1),sum:[0,0,0,0]};
 });
 assert.ok(rows.length);
 const w=Array(names.length).fill(0);
 for(let t=1;t<=steps;t++){
  const loss=[];
  for(let j=0;j<names.length-Number(!text);j++){
   let score=0;
   for(const {e,y,sum} of rows)for(let k=0;k<4;k++){
    const diff=sum[k]+e[j][k]-Number(y===k)*10000*t;
    score+=(k===0?3:1)*diff*diff;
   }
   assert.ok(Number.isSafeInteger(score));loss.push(score);
  }
  const best=loss.indexOf(Math.min(...loss));
  w[best]++;
  for(const {sum,e} of rows)for(let k=0;k<4;k++)sum[k]+=e[best][k];
 }
 return w;
}
export function fit(){
 const counts=train(data.fit,titles.features);
 const weights=[0,1].map(g=>[learn(counts,g,true),learn(counts,g,false)]);
 const heads=[true,false].map(on=>readout(data.fit,titles.features,on));
 const model={counts,weights,heads};
 model.thresholds=[0,1].map(g=>conformal(model,data.calibrate,g));
 return model;
}
if(import.meta.main){
 const m=fit();save('model',m);console.log(m.weights.map(a=>a.map(w=>w.map((n,i)=>n?names[i]+' '+n:'').filter(Boolean))));
 console.log('Calibration thresholds',m.thresholds);
}
