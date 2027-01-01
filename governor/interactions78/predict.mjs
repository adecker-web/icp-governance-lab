import assert from 'node:assert/strict';
import {derive} from './packets.mjs';
import {methods,fit,forecast} from './model.mjs';
import {forecast as transfer} from '../transitions77/model.mjs';
import old from '../transitions77/model.json' with {type:'json'};
import {live} from './api.mjs';
import {save,hash} from './io.mjs';
import requests from './requests.json' with {type:'json'};
import prestate from './prestate.json' with {type:'json'};
import context from './context.json' with {type:'json'};
import direct from './direct.json' with {type:'json'};
import encoded from './encoded.json' with {type:'json'};
import training from './training.json' with {type:'json'};
import counts from './model.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};

export function cases(){
 assert.deepEqual(counts,fit(training.data));
 return derive({requests,context,direct,prestate,encoded});
}
export const digest=value=>value==null?null:hash(JSON.stringify(value));
export function predict(all=cases()){
 const rows=all.filter(q=>q.id>141000).map(q=>{
  if(q.exclude)return {id:q.id,exclude:q.exclude};
  const out={id:q.id,isolated:digest(q.target),sequence:digest(q.ordered),x:q.x,
   risk:[...forecast(counts,q.x),transfer(old,q.old)[0],0,q.same?0:10000]};
  if(q.pending.length||q.shared.length||q.tie||q.skip)Object.assign(out,{pending:q.pending,shared:q.shared,tie:q.tie,skip:q.skip,paths:q.summary});
  return JSON.parse(JSON.stringify(out));
 });
 return {lab:opening.id,methods,rows};
}
if(import.meta.main){
 const all=cases(),p=predict(all),lab=await live(opening.id);
 const bundles=all.filter(q=>q.bundle).map(q=>q.bundle),xs=p.rows.filter(q=>q.x).map(q=>q.x);
 const work=[];
 for(let i=0;i<bundles.length;i+=32)work.push(()=>lab.explore(bundles.slice(i,i+32)));
 for(let i=0;i<xs.length;i+=64)work.push(()=>lab.forecast(xs.slice(i,i+64)));
 for(let i=0;i<work.length;i+=5)await Promise.all(work.slice(i,i+5).map(call=>call()));
 console.log(bundles.length,'live bundles,',xs.length,'live test probability vectors');
 save('predictions',p);
}
