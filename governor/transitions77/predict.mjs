import assert from 'node:assert/strict';
import {derive} from './prepare.mjs';
import {methods,fit,forecast,simulate} from './model.mjs';
import {live} from './api.mjs';
import {save} from './io.mjs';
import opening from './opening.json' with {type:'json'};
import requests from './requests.json' with {type:'json'};
import prestate from './prestate.json' with {type:'json'};
import direct from './direct.json' with {type:'json'};
import encoded from './encoded.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import model from './model.json' with {type:'json'};

export function predict(){
 assert.deepEqual(model,fit(training.data));
 const all=derive(requests,prestate,direct,encoded);
 const test=all.filter(q=>q.id>145000&&q.vector?.[0]!==3);
 const rows=test.map(q=>{
  if(q.exclude)return {id:q.id,exclude:q.exclude,vector:q.vector};
  const {id,x,target,vector}=q;
  return {id,vector,x,target,risk:[...forecast(model,x),0,q.same?0:10000]};
 });
 return {lab:opening.id,methods,rows};
}
if(import.meta.main){
 const p=predict(),lab=await live(opening.id);
 const all=derive(requests,prestate,direct,encoded);
 const vectors=all.map(r=>r.vector??[]),xs=p.rows.filter(q=>q.x).map(q=>q.x);
 for(let i=0;i<vectors.length;i+=32){
  const batch=vectors.slice(i,i+32),out=await lab.simulate(batch);
  out.forEach((r,j)=>assert.deepEqual(r,simulate(batch[j])));
 }
 for(let i=0;i<xs.length;i+=32)await lab.forecast(xs.slice(i,i+32));
 console.log(vectors.length,'live transitions and routes,',xs.length,'live later forecasts');
 save('predictions',p);
}
