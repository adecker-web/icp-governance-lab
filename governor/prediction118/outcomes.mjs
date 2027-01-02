// Only public aggregate data. Wait two full UTC days after the target midnight.
import {Actor} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {assess,cutoff,horizons,day,plan} from './model.mjs';
import book from './results.json' with {type:'json'};
const check=(b,s)=>{if(!b)throw Error(s)};
const base='https://ic-api.internetcomputer.org/api/v3/governance-metrics/governance_';
export const fields=['total_locked_e8s','dissolved_neurons_e8s','total_staked_e8s','total_maturity_e8s_equivalent','total_staked_maturity_e8s_equivalent'];
// Preserve decimal strings until the final rounding to hundredths, including exponential notation.
function decimal(value){
 check(typeof value==='string'&&value.length<=48,'Invalid balance format');
 const m=/^(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d{1,2}))?$/.exec(value);
 check(m,'Invalid amount');
 const f=m[2]??'',exp=Number(m[3]??0)-f.length;
 return [BigInt(m[1]+f)*10n**BigInt(Math.max(0,exp)),10n**BigInt(Math.max(0,-exp))];
}
export function balances(values){
 check(values.length===5,'Incomplete series');
 const raw=values.map(decimal),q=raw.reduce((v,[,d])=>v*d,1n),v=raw.map(([n,d])=>n*(q/d));
 const diff=v[0]+v[1]-v[2];
 check(diff<=100n*q&&diff>=-100n*q,'Inconsistent principal');
 const cc=v.map(n=>Number((n+500000n*q)/(1000000n*q)));
 check(cc.every(Number.isSafeInteger)&&cc[0]>0&&cc[2]>0,'Invalid series');
 return [cc[0],cc[1],cc[3],cc[4]];
}
export async function holderDay(t,read=globalThis.fetch){
 const data=await Promise.all(fields.map(async f=>{
  const url=base+f+'?start='+t+'&end='+(t+day-1);
  const response=await read(url,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(25000)});
  check(response.ok,'Archive unavailable');
  const series=(await response.json())['governance_'+f];
  check(Array.isArray(series)&&series.length===1&&Object.keys(series[0].metric).length===0,'Ambiguous observation');
  const rows=series[0].values;
  check(Array.isArray(rows)&&rows.length===1&&rows[0].length===2&&rows[0][0]===t,'Missing target date');
  return rows[0][1];
 }));
 return balances(data);
}
const {Nat32:U,Nat64:N,Record:R,Opt:O,Func:F,Service:S,Vec:V,Tuple:T,Principal:P,Variant:W}=I;
const req=R({day:R({day:O(U),month:O(U),year:O(U)}),algorithm_version:O(R({version:U}))});
const item=R({total_base_rewards_xdr_permyriad:O(N),total_adjusted_rewards_xdr_permyriad:O(N)});
const service=S({get_node_providers_rewards_calculation:F([req],[W({Ok:R({provider_results:V(T(P,item))}),Err:I.Text})],['query'])});
export async function providerDay(t,agent){
 const api=Actor.createActor(()=>service,{agent,canisterId:'sgymv-uiaaa-aaaaa-aaaia-cai'});
 const [year,month,date]=new Date(t*1000).toISOString().slice(0,10).split('-').map(Number);
 const {Ok}=await api.get_node_providers_rewards_calculation({day:{year:[year],month:[month],day:[date]},algorithm_version:[{version:2}]});
 check(Ok?.provider_results?.length,'Service day unavailable');
 const seen=new Set();let count=0,total=0n;
 for(const [id,row] of Ok.provider_results){
  const key=id.toText(),[value]=row.total_base_rewards_xdr_permyriad,[adjusted]=row.total_adjusted_rewards_xdr_permyriad;
  check(!seen.has(key)&&typeof value==='bigint'&&typeof adjusted==='bigint'&&adjusted<=value,'Invalid provider record');
  seen.add(key);
  if(value>0n)count++;total+=value;
 }
 check(count>0&&Number.isSafeInteger(Number(total)),'Invalid service totals');
 return [count,Number(total)];
}
export const readyAt=h=>cutoff+day*(h+plan.scoreDelay);
export async function outcomes(h,client,readHolders=holderDay,readProviders=providerDay){
 check(horizons.includes(h)&&Number.isSafeInteger(client.meta.seen),'Invalid deadline');
 const t=cutoff+h*day,seen=client.meta.seen;
 if(seen<readyAt(h))return {state:'pending',t,seen,rows:[]};
 const sources=await Promise.allSettled([readHolders(t),readProviders(t,client.agent)]);
 const rows=[];
 for(const [s,res] of sources.entries()){
  if(res.status==='rejected')continue;
  check(res.value.length===(s===0?4:2),'Incomplete result');
  for(const [j,y] of res.value.entries()){
   const i=(s*4+j)*3+horizons.indexOf(h),f=book.forecasts[i];
   check(f[3]===t,'Forecast date mismatch');
   const score=assess(f.slice(5,10),y);
   check(JSON.stringify(score)===JSON.stringify(await client.errors(i,y)),'Lab result disagrees');
   rows.push([i,y,...score]);
  }
 }
 return {state:rows.length===6?'complete':rows.length?'partial':'unavailable',t,seen,rows};
}
