// Anonymous, read-only projection of the Node Rewards Canister (NRC).
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const {Nat32:U,Nat64:N,Record:R,Opt:O,Func:F,Service:S,Vec:V,Tuple:T,Principal:P,Variant:W}=I;
const row=R({total_adjusted_rewards_xdr_permyriad:O(N),total_base_rewards_xdr_permyriad:O(N)});
const req=R({day:R({day:O(U),month:O(U),year:O(U)}),algorithm_version:O(R({version:U}))});
const service=S({get_node_providers_rewards_calculation:F([req],[W({Ok:R({provider_results:V(T(P,row))}),Err:I.Text})],['query'])});
const root='build/116/days/';
export const iso=t=>new Date(t*1000).toISOString().slice(0,10);
export const utc=s=>Date.parse(s+'T00:00:00Z')/1000;
export async function daily(agent,first,last,version=2,reuse=false){
 const actor=Actor.createActor(()=>service,{agent,canisterId:'sgymv-uiaaa-aaaaa-aaaia-cai'});
 mkdirSync(root,{recursive:true});
 async function query(t){
  const date=iso(t),[year,month,day]=date.split('-').map(Number);
  const path=root+date+'-v'+version+'.json';
  if(reuse&&existsSync(path))return JSON.parse(readFileSync(path));
  for(let i=0;i<3;i++){
   try{
    const r=await actor.get_node_providers_rewards_calculation({day:{year:[year],month:[month],day:[day]},algorithm_version:[{version}]});
    if(r.Err)throw Error(date+' '+r.Err);
    const rows=r.Ok.provider_results.map(([id,v])=>[id.toText(),Number(v.total_base_rewards_xdr_permyriad[0]),Number(v.total_adjusted_rewards_xdr_permyriad[0])]);
    assert(rows.length&&new Set(rows.map(x=>x[0])).size===rows.length);
    for(const [,base,adj] of rows)assert([base,adj].every(Number.isSafeInteger)&&adj>=0&&base>=adj,'Invalid daily reward');
    writeFileSync(path,JSON.stringify(rows)+'\n');
    return rows;
   }catch(e){if(i===2)throw e;await new Promise(resolve=>setTimeout(resolve,1200*(i+1)))}
  }
 }
 const days=new Map();
 for(let t=utc(first);t<=utc(last);t+=2*86400){
  const times=[t,t+86400].filter(n=>n<=utc(last));
  const result=await Promise.all(times.map(query));
  times.forEach((tm,i)=>days.set(iso(tm),result[i]));
  if(days.size%20===0)console.log('Daily records through',iso(times.at(-1)));
 }
 return days;
}
if(import.meta.main){
 const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 const days=await daily(agent,'2026-06-14','2026-12-13',2,process.argv.includes('--resume'));
 console.log('NRC days',days.size);
}
