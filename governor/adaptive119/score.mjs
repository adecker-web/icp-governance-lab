import {outcomes as original} from '../prediction118/outcomes.mjs';
import {errors} from './model.mjs';
import book from './results.json' with {type:'json'};
import {assess} from '../prediction118/model.mjs';
import prior from '../prediction118/results.json' with {type:'json'};
// One observation per target feeds both models. The archive and NRC readers remain unchanged.
export async function outcomes(h,client,readHolders,readProviders){
 const {state,t,seen,rows}=await original(h,{agent:client.agent,meta:client.meta,
  errors:async(i,y)=>assess(prior.forecasts[i].slice(5,10),y)},readHolders,readProviders);
 const scores=await Promise.all(rows.map(async ([i,y,previous,base,trend,covered])=>{
  const f=book.forecasts[i],local=errors(f,y),remote=await client.errors(i,y);
  if(f[3]!==t||local[5]!==previous||local[1]!==base||local[2]!==trend||
    JSON.stringify(local)!==JSON.stringify(remote))throw Error('Inconsistent comparisons');
  return [i,y,...local,covered];
 }));
 return {state,t,seen,rows:scores};
}
