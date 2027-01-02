// Use one reading per source for all three phases. Keep scores local and read-only.
import {outcomes as earlier} from '../adaptive119/score.mjs';
import {errors as previous} from '../adaptive119/model.mjs';
import from119 from '../adaptive119/results.json' with {type:'json'};
import {errors} from './model.mjs';
import book from './results.json' with {type:'json'};
export async function outcomes(h,client,readHolders,readProviders){
 const {state,t,seen,rows}=await earlier(h,{
  agent:client.agent,meta:client.meta,errors:async(i,y)=>previous(from119.forecasts[i],y)
 },readHolders,readProviders);
 const scored=await Promise.all(rows.map(async ([i,y,b,base,trend,,,a,hit119,hit118])=>{
  const f=book.forecasts[i],local=errors(f,y),remote=await client.errors(i,y);
  if(f[3]!==t||f[1]!==h||local[1]!==a||local[2]!==b||local[5]!==base||local[6]!==trend||
    JSON.stringify(local)!==JSON.stringify(remote))throw Error('Inconsistent comparisons');
  return [i,y,...local,hit118,hit119];
 }));
 return {state,t,seen,rows:scored};
}
